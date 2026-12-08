import { gql } from '@apollo/client';

export const GET_CUSTOM_BUILT_IN_PROVIDERS = gql`
  query GetCustomBuiltInProviders {
    getCustomBuiltInProviders
  }
`;
