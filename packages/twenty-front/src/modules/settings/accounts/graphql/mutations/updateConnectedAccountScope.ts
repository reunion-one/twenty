import { gql } from '@apollo/client';

export const UPDATE_CONNECTED_ACCOUNT_SCOPE = gql`
  mutation UpdateConnectedAccountScope(
    $id: UUID!
    $scope: ConnectedAccountScope!
  ) {
    updateConnectedAccountScope(id: $id, scope: $scope) {
      id
      scope
    }
  }
`;
