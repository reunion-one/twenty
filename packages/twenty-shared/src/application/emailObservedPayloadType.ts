import { type gmail_v1 } from 'googleapis';

import { type ConnectedAccountProvider } from '@/types';

export type EmailObservedProviderResponse = {
  provider: ConnectedAccountProvider.GOOGLE;
  providerPayload: gmail_v1.Schema$Message;
};

export type EmailObservedAttachment = {
  attachmentId: string;
  fileId: string;
  label: string;
  size: number;
  // null for files Twenty sent itself rather than imported from the provider
  remoteOrigin: {
    messageChannelMessageAssociationId: string;
    providerPartId: string;
  } | null;
};

export type EmailObservedPayload = EmailObservedProviderResponse & {
  name: 'email.observed';
  workspaceId: string;
  messageChannelId: string;
  handle: string;
  messageId: string;
  messageChannelMessageAssociationId: string;
  attachments: EmailObservedAttachment[];
};
