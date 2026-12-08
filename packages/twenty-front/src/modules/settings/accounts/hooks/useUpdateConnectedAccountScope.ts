import { GET_MY_CONNECTED_ACCOUNTS } from '@/settings/accounts/graphql/queries/getMyConnectedAccounts';
import { useMutation } from '@apollo/client/react';
import {
  type ConnectedAccountScope,
  UpdateConnectedAccountScopeDocument,
} from '~/generated-metadata/graphql';

export const useUpdateConnectedAccountScope = () => {
  const [mutate, { loading, error }] = useMutation(
    UpdateConnectedAccountScopeDocument,
    {
      refetchQueries: [{ query: GET_MY_CONNECTED_ACCOUNTS }],
      awaitRefetchQueries: true,
    },
  );

  const updateConnectedAccountScope = (
    id: string,
    scope: ConnectedAccountScope,
  ) => mutate({ variables: { id, scope } });

  return { updateConnectedAccountScope, loading, error };
};
