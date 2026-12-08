import { Module } from '@nestjs/common';

import { TwentyConfigModule } from 'src/engine/core-modules/twenty-config/twenty-config.module';
import { AiModelsModule } from 'src/engine/metadata-modules/ai/ai-models/ai-models.module';
import { CustomBuiltInProviderResolver } from 'src/engine/metadata-modules/ai/custom-built-in-providers/custom-built-in-provider.resolver';
import { CustomBuiltInProviderService } from 'src/engine/metadata-modules/ai/custom-built-in-providers/services/custom-built-in-provider.service';

@Module({
  imports: [AiModelsModule, TwentyConfigModule],
  providers: [CustomBuiltInProviderResolver, CustomBuiltInProviderService],
})
export class CustomBuiltInProvidersModule {}
