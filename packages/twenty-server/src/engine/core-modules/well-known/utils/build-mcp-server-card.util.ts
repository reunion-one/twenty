import { SUPPORTED_PROTOCOL_VERSIONS } from '@modelcontextprotocol/server';

import { MCP_MODERN_PROTOCOL_VERSION } from 'src/engine/api/mcp/constants/mcp-modern-protocol-version.constant';

type BuildMcpServerCardArgs = {
  baseUrl: string;
  version: string;
};

export const buildMcpServerCard = ({
  baseUrl,
  version,
}: BuildMcpServerCardArgs) => ({
  $schema:
    'https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json',
  name: 'in.web3p/crm',
  version,
  title: 'Web3 CRM',
  description:
    'Read and write your Web3 CRM data - companies, people, opportunities, tasks, notes and any custom objects - from AI assistants. Tools are discovered at runtime and scoped to the authenticated workspace.',
  websiteUrl: 'https://web3p.in',
  repository: {
    url: 'https://github.com/twentyhq/twenty',
    source: 'github',
  },
  remotes: [
    {
      type: 'streamable-http',
      url: `${baseUrl}/mcp`,
      supportedProtocolVersions: [
        MCP_MODERN_PROTOCOL_VERSION,
        ...SUPPORTED_PROTOCOL_VERSIONS,
      ],
      headers: [
        {
          name: 'Authorization',
          description:
            "Optional. Bearer <api-key> for static API-key auth. Omit to use OAuth 2.1, auto-discovered from this host's /.well-known/oauth-protected-resource and /.well-known/oauth-authorization-server.",
          isRequired: false,
          isSecret: true,
        },
      ],
    },
  ],
});
