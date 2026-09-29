import { Logger, Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { assertMongoUri, describeValue, hasDatabaseName, hasMongoScheme } from './mongo-uri';
import { startMemoryMongo } from './memory-mongo';

@Module({
  imports: [
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (config: ConfigService) => {
        const logger = new Logger('MongoDB');
        let uri = config.get<string>('MONGODB_URI')?.trim();

        if (!uri) {
          uri = await startMemoryMongo(config.get<string>('MONGO_DB_NAME') ?? 'oaksphere');
        } else if (hasMongoScheme(uri)) {
          if (!hasDatabaseName(uri)) {
            logger.warn(
              'MONGODB_URI names no database, so data will land in MongoDB\u2019s "test" database. ' +
                'Insert the database name before the "?" — e.g. ...mongodb.net/oaksphere?retryWrites=true&w=majority',
            );
          }
          logger.log('Connecting to MongoDB');
        } else if (config.get('NODE_ENV') === 'production') {
          // Production must never quietly serve a throwaway database.
          assertMongoUri(uri);
        } else {
          // A value that is not a connection string (a bare password, say) would otherwise reach
          // mongoose and die there after ten retries. Dev keeps booting — loudly — on the fallback.
          logger.error(
            `MONGODB_URI is ${describeValue(uri)} and is not a connection string, so it cannot be used. ` +
              'Paste the whole string from Atlas (npm run db:set validates it before writing).',
          );
          logger.error('Continuing on an IN-MEMORY database — data is discarded when the API stops.');
          uri = await startMemoryMongo(config.get<string>('MONGO_DB_NAME') ?? 'oaksphere');
        }

        return {
          uri,
          // Atlas M0 allows 100 connections total (spec §9.4) — stay well under it.
          maxPoolSize: Number(config.get('MONGO_MAX_POOL_SIZE') ?? 10),
          minPoolSize: 0,
          serverSelectionTimeoutMS: 15000,
          socketTimeoutMS: 45000,
          autoIndex: config.get('NODE_ENV') !== 'production',
          retryWrites: true,
          connectionFactory: (connection: { on: (event: string, cb: (...args: unknown[]) => void) => void }) => {
            connection.on('connected', () => logger.log('MongoDB connected'));
            connection.on('error', (error) =>
              logger.error(`MongoDB error: ${(error as Error)?.message ?? error}`),
            );
            connection.on('disconnected', () => logger.warn('MongoDB disconnected'));
            return connection;
          },
        };
      },
    }),
  ],
  exports: [MongooseModule],
})
export class DatabaseModule {}
