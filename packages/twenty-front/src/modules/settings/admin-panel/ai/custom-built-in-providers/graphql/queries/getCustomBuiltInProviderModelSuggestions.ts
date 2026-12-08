import { gql } from '@apollo/client';

export const GET_CUSTOM_BUILT_IN_PROVIDER_MODEL_SUGGESTIONS = gql`
  query GetCustomBuiltInProviderModelSuggestions($modelsDevProvider: String!) {
    getCustomBuiltInProviderModelSuggestions(
      modelsDevProvider: $modelsDevProvider
    )
  }
`;
