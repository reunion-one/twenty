import { useQuery } from '@apollo/client/react';

import { GET_CUSTOM_BUILT_IN_PROVIDERS } from '@/settings/admin-panel/ai/custom-built-in-providers/graphql/queries/getCustomBuiltInProviders';
import { type CustomBuiltInProvider } from '@/settings/admin-panel/ai/custom-built-in-providers/types/CustomBuiltInProvider';
import { useApolloAdminClient } from '@/settings/admin-panel/apollo/hooks/useApolloAdminClient';

export const useCustomBuiltInProviders = () => {
  const apolloAdminClient = useApolloAdminClient();
  const { data, ...result } = useQuery<{
    getCustomBuiltInProviders: Record<string, CustomBuiltInProvider>;
  }>(GET_CUSTOM_BUILT_IN_PROVIDERS, { client: apolloAdminClient });

  return {
    customBuiltInProviders: data?.getCustomBuiltInProviders ?? {},
    ...result,
  };
};
