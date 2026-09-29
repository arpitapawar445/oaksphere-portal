import {
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcryptjs';
import type { Role, UserCreateInput, UserUpdateInput } from '@oak/validators';
import { User, UserDocument } from '../../models/user.model';
import { AuthUser, JwtPayload } from '../../common/auth';
import { isDuplicateKeyError } from '../../common/utils';

export const BCRYPT_ROUNDS = 12;
export const BCRYPT_ROUNDS_FAST = 10; // kept for completeness; hashes always use 12

export interface LoginResult {
  accessToken: string;
  expiresIn: string;
  user: AuthUser;
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    @InjectModel(User.name) private readonly users: Model<User>,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  async login(email: string, password: string): Promise<LoginResult> {
    const user = await this.users
      .findOne({ email: email.toLowerCase() })
      .select('+passwordHash')
      .exec();

    // Same message for unknown user and wrong password — no account enumeration.
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
      throw new UnauthorizedException('Invalid email or password');
    }

    await this.users.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } }).exec();

    const authUser: AuthUser = {
      id: user._id.toString(),
      email: user.email,
      role: user.role,
      name: user.name,
    };

    const payload: JwtPayload = {
      sub: authUser.id,
      email: authUser.email,
      role: authUser.role,
      name: authUser.name,
    };

    // Expiry is configured once on JwtModule; reported back for the UI session timer.
    return {
      accessToken: await this.jwt.signAsync(payload),
      expiresIn: this.config.get<string>('JWT_EXPIRES_IN') ?? '8h',
      user: authUser,
    };
  }

  async me(userId: string): Promise<AuthUser> {
    const user = await this.users.findById(userId).lean().exec();
    if (!user || !user.isActive) throw new UnauthorizedException('Account is no longer active');
    return { id: String(user._id), email: user.email, role: user.role, name: user.name };
  }

  async listUsers() {
    return this.users.find().sort({ createdAt: 1 }).lean().exec();
  }

  async createUser(input: UserCreateInput) {
    try {
      const created = await this.users.create({
        email: input.email,
        name: input.name,
        role: input.role,
        isActive: input.isActive,
        passwordHash: await this.hash(input.password),
      });
      const { passwordHash, ...safe } = created.toObject() as unknown as Record<string, unknown> & {
        passwordHash: string;
      };
      void passwordHash;
      return safe;
    } catch (error) {
      if (isDuplicateKeyError(error)) {
        throw new ConflictException('A user with this email already exists');
      }
      throw error;
    }
  }

  async updateUser(id: string, input: UserUpdateInput) {
    const update: Record<string, unknown> = { ...input };
    if (input.password) {
      update.passwordHash = await this.hash(input.password);
      delete update.password;
    }

    const updated = await this.users
      .findByIdAndUpdate(id, { $set: update }, { new: true })
      .lean()
      .exec();

    if (!updated) throw new NotFoundException('User not found');
    const { passwordHash, ...safe } = updated as unknown as Record<string, unknown> & {
      passwordHash: string;
    };
    void passwordHash;
    return safe;
  }

  async deactivate(id: string) {
    const updated = await this.users
      .findByIdAndUpdate(id, { $set: { isActive: false } }, { new: true })
      .lean()
      .exec();
    if (!updated) throw new NotFoundException('User not found');
    return { ok: true, id };
  }

  hash(password: string): Promise<string> {
    return bcrypt.hash(password, BCRYPT_ROUNDS);
  }

  /** Idempotent bootstrap so a fresh Atlas database always has an admin. */
  async ensureSeedAdmin(email: string, password: string, name = 'OAKsphere Admin'): Promise<void> {
    const existing = await this.users.findOne({ email: email.toLowerCase() }).select({ _id: 1 }).lean();
    if (existing) return;

    await this.users.create({
      email: email.toLowerCase(),
      name,
      role: 'admin' as Role,
      isActive: true,
      passwordHash: await this.hash(password),
    });
    this.logger.log(`Seeded admin account ${email}`);
  }
}
