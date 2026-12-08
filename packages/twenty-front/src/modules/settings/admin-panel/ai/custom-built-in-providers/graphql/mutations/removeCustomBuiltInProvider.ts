import { gql } from '@apollo/client';

export const REMOVE_CUSTOM_BUILT_IN_PROVIDER = gql`
  mutation RemoveCustomBuiltInProvider($providerKey: String!) {
    removeCustomBuiltInProvider(providerKey: $providerKey)
  }
`;
