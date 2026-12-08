import { UseFilters, UseGuards } from '@nestjs/common';
import { Args, Mutation, Query } from '@nestjs/graphql';
import GraphQLJSON from 'graphql-type-json';

import { AdminResolver } from 'src/engine/api/graphql/graphql-config/decorators/admin-resolver.decorator';
import { AuthGraphqlApiExceptionFilter } from 'src/engine/core-modules/auth/filters/auth-graphql-api-exception.filter';
import { PreventNestToAutoLogGraphqlErrorsFilter } from 'src/engine/core-modules/graphql/filters/prevent-nest-to-auto-log-graphql-errors.filter';
import { ConfigVariableGraphqlApiExceptionFilter } from 'src/engine/core-modules/twenty-config/filters/config-variable-graphql-api-exception.filter';
import { AccessPolicyGuard } from 'src/engine/guards/access-policy.guard';
import { AdminPanelGuard } from 'src/engine/guards/admin-panel-guard';
import { ModelsDevCatalogService } from 'src/engine/metadata-modules/ai/ai-models/services/models-dev-catalog.service';
import { SaveCustomBuiltInProviderInput } from 'src/engine/metadata-modules/ai/custom-built-in-providers/dtos/save-custom-built-in-provider.input';
import { CustomBuiltInProviderService } from 'src/engine/metadata-modules/ai/custom-built-in-providers/services/custom-built-in-provider.service';
import { type CustomBuiltInProviders } from 'src/engine/metadata-modules/ai/custom-built-in-providers/types/custom-built-in-provider.type';

@AdminResolver()
@UseFilters(
  AuthGraphqlApiExceptionFilter,
  PreventNestToAutoLogGraphqlErrorsFilter,
  ConfigVariableGraphqlApiExceptionFilter,
)
@UseGuards(
  AccessPolicyGuard({
    authPrincipals: {
      userSession: {
        standard: true,
        impersonated: true,
        playground: true,
        workspaceAgnostic: false,
      },
      apiKey: false,
      oauthClient: false,
      application: false,
    },
    requiredPermissionFlags: [],
  }),
)
export class CustomBuiltInProviderResolver {
  constructor(
    private readonly customBuiltInProviderService: CustomBuiltInProviderService,
    private readonly modelsDevCatalogService: ModelsDevCatalogService,
  ) {}

  @UseGuards(AdminPanelGuard)
  @Query(() => GraphQLJSON)
  getCustomBuiltInProviders(): CustomBuiltInProviders {
    return this.customBuiltInProviderService.list();
  }

  @UseGuards(AdminPanelGuard)
  @Query(() => [String])
  async getCustomBuiltInProviderModelsDevProviders(): Promise<string[]> {
    return (await this.modelsDevCatalogService.getProviderSuggestions()).map(
      (provider) => provider.id,
    );
  }

  @UseGuards(AdminPanelGuard)
  @Query(() => [String])
  async getCustomBuiltInProviderModelSuggestions(
    @Args('modelsDevProvider', { type: () => String })
    modelsDevProvider: string,
  ): Promise<string[]> {
    return (
      await this.modelsDevCatalogService.getModelSuggestions(modelsDevProvider)
    ).map((model) => model.modelId);
  }

  @UseGuards(AdminPanelGuard)
  @Mutation(() => Boolean)
  saveCustomBuiltInProvider(
    @Args('input') input: SaveCustomBuiltInProviderInput,
  ): Promise<boolean> {
    return this.customBuiltInProviderService.save(input);
  }

  @UseGuards(AdminPanelGuard)
  @Mutation(() => Boolean)
  removeCustomBuiltInProvider(
    @Args('providerKey', { type: () => String }) providerKey: string,
  ): Promise<boolean> {
    return this.customBuiltInProviderService.remove(providerKey);
  }
}
