import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Notification, NotificationChannel } from '../../models/notification.model';
import { DEFAULT_PUBLIC_SETTINGS } from '../../models/setting.model';

export interface NotificationJob {
  channel: NotificationChannel;
  to: string;
  template: string;
  subject?: string;
  body: string;
  refType?: string;
  refId?: string | null;
}

interface Transporter {
  sendMail(options: Record<string, unknown>): Promise<unknown>;
}

/**
 * Every submission fires "save to Mongo → notify admin → acknowledge the sender"
 * (spec §6). Delivery is best-effort: nothing here may break a form submit.
 */
@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);
  private transporter: Transporter | null = null;
  private transportReady = false;

  constructor(
    private readonly config: ConfigService,
    @InjectModel(Notification.name) private readonly notifications: Model<Notification>,
  ) {}

  get adminEmail(): string {
    return (
      this.config.get<string>('NOTIFY_ADMIN_EMAIL') ||
      this.config.get<string>('SMTP_USER') ||
      DEFAULT_PUBLIC_SETTINGS.email
    );
  }

  /**
   * Fire-and-forget entry point. Controllers call this without `await` so a mail
   * outage can never turn a successful save into a 500.
   */
  queue(records: Omit<NotificationJob, 'channel'>[]): void {
    for (const record of records) {
      void this.dispatch({ ...record, channel: 'email' }).catch((error) =>
        this.logger.error(`Notification failed: ${(error as Error).message}`),
      );
    }
    if (this.config.get<string>('WHATSAPP_TOKEN') && this.config.get<string>('WHATSAPP_PHONE_ID')) {
      void this.sendWhatsAppNotification(records).catch((error) =>
        this.logger.error(`WhatsApp notification failed: ${(error as Error).message}`),
      );
    }
  }

  /** Admin alert for any new form submission. */
  async notifyAdmin(job: {
    refType: string;
    refId: string;
    heading: string;
    lines: string[];
    replyTo?: string;
  }): Promise<void> {
    const body = [
      job.heading,
      '',
      ...job.lines.filter(Boolean),
      '',
      `Record: ${job.refType}/${job.refId}`,
      `Open the admin panel to action this within 1 business hour.`,
    ].join('\n');

    await this.dispatch({
      channel: 'email',
      to: this.adminEmail,
      template: `admin-${job.refType}`,
      subject: `[New ${job.refType.replace(/-/g, ' ')}] ${job.heading}`,
      body,
      refType: job.refType,
      refId: job.refId,
    });
  }

  /** Auto-reply so the sender knows a human will respond in 1 business hour. */
  async acknowledge(job: {
    to: string;
    name: string;
    kind: 'employer' | 'candidate' | 'general';
    refType: string;
    refId: string;
  }): Promise<void> {
    const templates = {
      employer:
        'Thanks for sharing your hiring requirement. A recruiter will call you within 1 business hour ' +
        'and you will receive the first shortlist within 48 hours.',
      candidate:
        'Thanks for sharing your profile. Our talent team will review it and reach out on WhatsApp ' +
        'with roles that match your experience. You will never be charged any fee.',
      general:
        'Thanks for reaching out. Our team will get back to you within 1 business hour during working days.',
    } as const;

    const body = [
      `Hi ${job.name.split(' ')[0]},`,
      '',
      templates[job.kind],
      '',
      `Reference: ${job.refId}`,
      '',
      `Need something urgent? Call ${DEFAULT_PUBLIC_SETTINGS.sitePhone} or reply on WhatsApp ${DEFAULT_PUBLIC_SETTINGS.whatsapp}.`,
      '',
      '— Team OAKsphere',
      DEFAULT_PUBLIC_SETTINGS.taglines.motto,
    ].join('\n');

    await this.dispatch({
      channel: 'email',
      to: job.to,
      template: `ack-${job.kind}`,
      subject: `We received your details — OAKsphere (${job.refId})`,
      body,
      refType: job.refType,
      refId: job.refId,
    });
  }

  private async dispatch(job: NotificationJob): Promise<void> {
    const record = await this.notifications.create({
      channel: job.channel,
      to: job.to,
      template: job.template,
      subject: job.subject ?? '',
      refType: job.refType ?? '',
      refId: job.refId ?? null,
      status: 'queued',
      preview: job.body.slice(0, 500),
    });

    try {
      const delivered =
        job.channel === 'whatsapp' ? await this.deliverWhatsApp(job) : await this.deliverEmail(job);

      // "skipped" is a real state: no SMTP/WhatsApp credentials configured yet.
      await this.notifications
        .updateOne({ _id: record._id }, { $set: { status: delivered ? 'sent' : 'skipped' } })
        .exec();
    } catch (error) {
      const message = (error as Error).message ?? 'unknown error';
      this.logger.warn(`Notification ${job.template} → ${job.to} failed: ${message}`);
      await this.notifications
        .updateOne({ _id: record._id }, { $set: { status: 'failed', error: message.slice(0, 500) } })
        .exec();
    }
  }

  /** Returns false when delivery is not configured, so the log stays truthful. */
  private async deliverEmail(job: NotificationJob): Promise<boolean> {
    const transporter = await this.getTransporter();
    if (!transporter) {
      // No SMTP configured (typical for local dev): log and move on.
      this.logger.log(`[email skipped — no SMTP_HOST] ${job.subject} → ${job.to}`);
      return false;
    }

    await transporter.sendMail({
      from: this.config.get<string>('SMTP_FROM') ?? this.config.get<string>('SMTP_USER'),
      to: job.to,
      subject: job.subject ?? 'OAKsphere notification',
      text: job.body,
      html: this.toHtml(job.body),
    });
    return true;
  }

  private async getTransporter(): Promise<Transporter | null> {
    if (this.transportReady) return this.transporter;
    this.transportReady = true;

    const host = this.config.get<string>('SMTP_HOST');
    if (!host) return null;

    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const nodemailer = require('nodemailer') as {
        createTransport: (options: Record<string, unknown>) => Transporter;
      };
      this.transporter = nodemailer.createTransport({
        host,
        port: Number(this.config.get('SMTP_PORT') ?? 587),
        secure: Number(this.config.get('SMTP_PORT') ?? 587) === 465,
        auth: this.config.get('SMTP_USER')
          ? { user: this.config.get('SMTP_USER'), pass: this.config.get('SMTP_PASS') }
          : undefined,
      });
    } catch (error) {
      this.logger.error(`SMTP transport unavailable: ${(error as Error).message}`);
    }
    return this.transporter;
  }

  /** WhatsApp Cloud API — only when a token is provided, otherwise wa.me links are used. */
  private async deliverWhatsApp(job: NotificationJob): Promise<boolean> {
    const token = this.config.get<string>('WHATSAPP_TOKEN');
    const phoneId = this.config.get<string>('WHATSAPP_PHONE_ID');
    if (!token || !phoneId) {
      this.logger.log('[whatsapp skipped — no Cloud API token] falling back to wa.me links');
      return false;
    }

    const response = await fetch(`https://graph.facebook.com/v20.0/${phoneId}/messages`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: job.to.replace(/\D/g, ''),
        type: 'text',
        text: { body: job.body },
      }),
    });

    if (!response.ok) {
      throw new Error(`WhatsApp API responded ${response.status}`);
    }
    return true;
  }

  private async sendWhatsAppNotification(
    records: Omit<NotificationJob, 'channel'>[],
  ): Promise<void> {
    for (const record of records) {
      await this.dispatch({ ...record, channel: 'whatsapp', to: record.to.replace(/\D/g, '') });
    }
  }

  private toHtml(body: string): string {
    const escaped = body
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return `<div style="font-family:Inter,Arial,sans-serif;font-size:15px;line-height:1.6;color:#0d2030;white-space:pre-wrap">${escaped}</div>`;
  }
}
