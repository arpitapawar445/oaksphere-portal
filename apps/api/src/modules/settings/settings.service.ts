import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DEFAULT_PUBLIC_SETTINGS, PublicSettings, Setting } from '../../models/setting.model';

type SettingsPatch = Partial<Record<keyof PublicSettings, unknown>>;

@Injectable()
export class SettingsService {
  constructor(@InjectModel(Setting.name) private readonly settings: Model<Setting>) {}

  /** The UI must never hardcode phone/WhatsApp/stats — it reads them here. */
  async getPublic(): Promise<PublicSettings> {
    const document = await this.settings.findOne({ key: 'site' }).lean().exec();
    return this.merge(DEFAULT_PUBLIC_SETTINGS, document);
  }

  async getDocument() {
    const existing = await this.settings.findOne({ key: 'site' }).lean().exec();
    if (existing) return existing;
    const created = await this.settings.create({ key: 'site', ...DEFAULT_PUBLIC_SETTINGS });
    return created.toObject();
  }

  async update(patch: SettingsPatch) {
    const current = await this.getPublic();
    const next = this.merge(current, patch as Record<string, unknown>);

    await this.settings
      .updateOne({ key: 'site' }, { $set: { ...patch, key: 'site' } }, { upsert: true })
      .exec();

    return next;
  }

  /** Shallow merge for scalars, one-level merge for the nested objects. */
  private merge(
    defaults: PublicSettings,
    override?: Record<string, unknown> | null,
  ): PublicSettings {
    const source = override ?? {};
    const mergeObject = (key: 'socials' | 'stats' | 'taglines' | 'caseStudy') => {
      const incoming = source[key];
      return {
        ...defaults[key],
        ...(incoming && typeof incoming === 'object' ? (incoming as Record<string, string>) : {}),
      };
    };

    return {
      sitePhone: (source.sitePhone as string) || defaults.sitePhone,
      whatsapp: (source.whatsapp as string) || defaults.whatsapp,
      email: (source.email as string) || defaults.email,
      coverage: (source.coverage as string) || defaults.coverage,
      addressLine: (source.addressLine as string) ?? defaults.addressLine,
      socials: mergeObject('socials'),
      stats: mergeObject('stats'),
      taglines: mergeObject('taglines'),
      caseStudy: mergeObject('caseStudy'),
    };
  }
}
