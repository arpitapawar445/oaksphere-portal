import { Global, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ALL_MODELS } from './index';

/**
 * Compiles each model exactly once (Mongoose throws on duplicate compilation) and
 * re-exports them so every feature module can `@InjectModel(...)` freely.
 */
@Global()
@Module({
  imports: [MongooseModule.forFeature(ALL_MODELS)],
  exports: [MongooseModule],
})
export class ModelsModule {}
