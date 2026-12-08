import { gql } from '@apollo/client';

export const SAVE_CUSTOM_BUILT_IN_PROVIDER = gql`
  mutation SaveCustomBuiltInProvider($input: SaveCustomBuiltInProviderInput!) {
    saveCustomBuiltInProvider(input: $input)
  }
`;
