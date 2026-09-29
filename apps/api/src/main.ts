import 'reflect-metadata';
import { Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { NestExpressApplication } from '@nestjs/platform-express';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { json, urlencoded } from 'express';
import helmet from 'helmet';
import { AppModule } from './app.module';
import { UploadsService } from './modules/uploads/uploads.service';
import { runSeed } from './seed/seeder';

const API_PREFIX = 'api/v1';

async function bootstrap(): Promise<void> {
  const logger = new Logger('Bootstrap');
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);

  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(json({ limit: '1mb' }));
  app.use(urlencoded({ extended: true, limit: '1mb' }));
  app.disable('x-powered-by');

  const frontendUrls = (config.get<string>('FRONTEND_URL') ?? 'http://localhost:3000')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.enableCors({
    origin: (origin, callback) => {
      // Allow same-origin/server-to-server calls and any configured frontend origin.
      if (!origin || frontendUrls.includes(origin) || /^http:\/\/localhost:\d+$/.test(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`Origin ${origin} is not allowed by CORS`));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
  });

  // Health probes must stay outside the versioned prefix for Render/Vercel checks.
  app.setGlobalPrefix(API_PREFIX, { exclude: ['healthz'] });

  // Dev-only: serve locally stored resumes when Cloudinary is not configured.
  const uploads = app.get(UploadsService);
  if (!config.get<string>('CLOUDINARY_URL')) {
    app.useStaticAssets(uploads.getLocalDirectory(), { prefix: `${uploads.getLocalUrlPrefix()}/` });
    logger.warn(`Resumes are served from local disk (${uploads.getLocalDirectory()}). Configure CLOUDINARY_URL before deploying.`);
  }

  const swaggerConfig = new DocumentBuilder()
    .setTitle('OAKsphere Recruitment API')
    .setDescription(
      'Recruitment portal API — leads, employer enquiries, candidate profiles, applications, ' +
        'jobs, CMS content, settings and the admin pipeline.',
    )
    .setVersion('1.0.0')
    .addBearerAuth()
    .addServer(`/${API_PREFIX}`)
    .build();

  SwaggerModule.setup('api/docs', app, SwaggerModule.createDocument(app, swaggerConfig), {
    swaggerOptions: { persistAuthorization: true },
  });

  // Free-tier convenience: a fresh Atlas database can bootstrap itself on first boot.
  if (config.get('SEED_ON_BOOT') === 'true') {
    const summary = await runSeed({
      quiet: true,
      connection: app.get<Connection>(getConnectionToken()),
    });
    logger.log(`Seeded on boot: ${summary.map((row) => `${row.collection}=${row.count}`).join(', ')}`);
  }

  const port = Number(config.get('PORT') ?? 4000);
  await app.listen(port, '0.0.0.0');

  logger.log(`API ready on http://localhost:${port}/${API_PREFIX}`);
  logger.log(`Swagger docs on http://localhost:${port}/api/docs`);
}

void bootstrap();
