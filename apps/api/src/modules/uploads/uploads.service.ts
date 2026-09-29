import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createReadStream } from 'fs';
import { mkdir, writeFile } from 'fs/promises';
import { extname, join, resolve } from 'path';
import { randomUUID } from 'crypto';
import { Readable } from 'stream';
import { slugify } from '../../common/utils';

export interface StoredFile {
  url: string;
  key: string;
  provider: 'cloudinary' | 'local';
  originalName: string;
  mime: string;
  size: number;
  uploadedAt: Date;
}

/**
 * Resume storage. Cloudinary when `CLOUDINARY_URL` is configured (spec §9.1),
 * otherwise local disk — dev only, because free-tier hosts wipe the filesystem.
 */
@Injectable()
export class UploadsService {
  private readonly logger = new Logger(UploadsService.name);
  private readonly localDir: string;
  private readonly backendUrl: string;
  private readonly cloudinaryUrl?: string;

  constructor(private readonly config: ConfigService) {
    this.localDir = resolve(
      this.config.get<string>('UPLOAD_DIR') ?? join(process.cwd(), 'uploads'),
    );
    this.backendUrl = (this.config.get<string>('BACKEND_URL') ?? 'http://localhost:4000').replace(
      /\/$/,
      '',
    );
    this.cloudinaryUrl = this.config.get<string>('CLOUDINARY_URL')?.trim() || undefined;
    if (!this.cloudinaryUrl && this.config.get('NODE_ENV') === 'production') {
      this.logger.warn(
        'CLOUDINARY_URL is not set — uploads will be written to ephemeral disk and lost on restart.',
      );
    }
  }

  getLocalDirectory(): string {
    return this.localDir;
  }

  /** Public URL prefix served statically by main.ts in dev. */
  getLocalUrlPrefix(): string {
    return '/uploads';
  }

  async storeResume(file: Express.Multer.File): Promise<StoredFile> {
    const safeName = this.safeOriginalName(file.originalname);
    if (this.cloudinaryUrl) {
      try {
        return await this.storeOnCloudinary(file, safeName);
      } catch (error) {
        this.logger.error(
          `Cloudinary upload failed, falling back to local disk: ${(error as Error).message}`,
        );
      }
    }
    return this.storeOnDisk(file, safeName);
  }

  private async storeOnDisk(file: Express.Multer.File, safeName: string): Promise<StoredFile> {
    const folder = join(this.localDir, 'resumes');
    await mkdir(folder, { recursive: true });

    const key = `resumes/${Date.now()}-${randomUUID().slice(0, 8)}-${safeName}`;
    const target = join(this.localDir, key);
    await writeFile(target, file.buffer);

    return {
      url: `${this.backendUrl}${this.getLocalUrlPrefix()}/${key}`,
      key,
      provider: 'local',
      originalName: file.originalname,
      mime: file.mimetype,
      size: file.size,
      uploadedAt: new Date(),
    };
  }

  private async storeOnCloudinary(file: Express.Multer.File, safeName: string): Promise<StoredFile> {
    // Imported lazily so the API boots even when the SDK is not installed.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const { v2: cloudinary } = require('cloudinary') as {
      v2: {
        config: (options: Record<string, unknown>) => void;
        uploader: {
          upload_stream: (
            options: Record<string, unknown>,
            callback: (error: Error | null, result?: CloudinaryResult) => void,
          ) => NodeJS.WritableStream;
        };
      };
    };

    cloudinary.config({ cloudinary_url: this.cloudinaryUrl, secure: true });

    const result = await new Promise<CloudinaryResult>((resolveUpload, rejectUpload) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: this.config.get<string>('CLOUDINARY_FOLDER') ?? 'oaksphere/resumes',
          resource_type: 'raw',
          public_id: `${Date.now()}-${randomUUID().slice(0, 8)}-${safeName}`,
          use_filename: false,
          unique_filename: false,
        },
        (error, uploaded) => {
          if (error || !uploaded) rejectUpload(error ?? new Error('Empty Cloudinary response'));
          else resolveUpload(uploaded);
        },
      );
      Readable.from(file.buffer).pipe(stream);
    });

    return {
      url: result.secure_url,
      key: result.public_id,
      provider: 'cloudinary',
      originalName: file.originalname,
      mime: file.mimetype,
      size: file.size,
      uploadedAt: new Date(),
    };
  }

  /**
   * Streams a locally stored resume for admin download.
   * Cloudinary files are fetched by redirecting the browser instead.
   */
  readLocalFile(key: string): { stream: Readable; filename: string } {
    const normalisedKey = key.replace(/^\/?uploads\//, '');
    const absolute = resolve(join(this.localDir, normalisedKey));
    if (!absolute.startsWith(this.localDir)) {
      throw new NotFoundException('Resume not found');
    }
    return { stream: createReadStream(absolute), filename: absolute.split(/[\\/]/).pop() ?? 'resume' };
  }

  private safeOriginalName(originalName: string): string {
    const extension = extname(originalName).toLowerCase();
    const base = slugify(originalName.replace(extension, ''), 60) || 'resume';
    return `${base}${extension}`;
  }
}

interface CloudinaryResult {
  secure_url: string;
  public_id: string;
}
