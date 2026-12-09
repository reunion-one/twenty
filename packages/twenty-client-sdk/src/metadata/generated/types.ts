export default {
    "scalars": [
        1,
        2,
        4,
        9,
        10,
        13,
        15,
        17,
        20,
        31,
        33,
        34,
        41,
        48,
        50,
        57,
        65,
        66,
        67,
        68,
        79,
        87,
        97,
        103,
        116,
        120,
        121,
        123,
        128,
        133,
        136,
        141,
        149,
        150,
        151,
        152,
        154,
        156,
        163,
        165,
        179,
        184,
        187,
        189,
        236,
        237,
        264,
        268,
        269,
        273,
        285,
        291,
        296,
        300,
        303,
        311,
        328,
        330,
        336,
        338,
        351,
        358,
        359,
        360,
        372,
        374,
        392,
        393,
        394,
        395,
        396,
        397,
        399,
        400,
        401,
        404,
        405,
        407,
        410,
        415,
        419,
        428,
        435,
        437,
        440,
        444,
        445,
        450,
        454,
        478,
        480,
        481,
        489,
        500,
        501,
        510,
        515,
        539,
        553,
        554,
        556,
        558,
        584,
        586,
        588,
        656,
        678,
        685,
        687,
        691,
        702,
        716,
        717,
        719,
        720,
        721,
        723,
        724,
        727,
        728,
        729,
        734,
        736,
        739,
        745,
        746,
        747,
        750,
        751
    ],
    "types": {
        "AccessGroupPropagationProgress": {
            "isInProgress": [
                1
            ],
            "remainingRecordCount": [
                2
            ],
            "totalRecordCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "Boolean": {},
        "Int": {},
        "ActivateWorkspaceInput": {
            "displayName": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "String": {},
        "AddAgentChatThreadParticipantsInput": {
            "threadId": [
                584
            ],
            "workspaceMemberIds": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "AddQuerySubscriptionInput": {
            "eventStreamId": [
                4
            ],
            "operationSignature": [
                358
            ],
            "queryId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "Agent": {
            "applicationId": [
                584
            ],
            "avatarColor": [
                4
            ],
            "avatarShape": [
                4
            ],
            "createdAt": [
                237
            ],
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isCustom": [
                1
            ],
            "isPrivate": [
                1
            ],
            "isSystem": [
                1
            ],
            "label": [
                4
            ],
            "modelConfiguration": [
                358
            ],
            "modelId": [
                4
            ],
            "name": [
                4
            ],
            "prompt": [
                4
            ],
            "responseFormat": [
                358
            ],
            "roleId": [
                584
            ],
            "triggers": [
                358
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "AgentChatChannel": {
            "applicationId": [
                584
            ],
            "color": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isAccessible": [
                1
            ],
            "isCustom": [
                1
            ],
            "name": [
                4
            ],
            "position": [
                9
            ],
            "roleIds": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "Float": {},
        "AgentChatChannelAssignmentFilter": {},
        "AgentChatChannelRole": {
            "canAccessAllAgentChatChannels": [
                1
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "label": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AgentChatChannelSummary": {
            "assignedCount": [
                2
            ],
            "assignedToMeCount": [
                2
            ],
            "channelId": [
                584
            ],
            "doneCount": [
                2
            ],
            "hasUnreadAssignedToMe": [
                1
            ],
            "hasUnreadOpen": [
                1
            ],
            "mentionedCount": [
                2
            ],
            "needsInputCount": [
                2
            ],
            "openCount": [
                2
            ],
            "snoozedCount": [
                2
            ],
            "unassignedCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "AgentChatChannelThreadFilter": {},
        "AgentChatChannelThreadIds": {
            "endCursor": [
                4
            ],
            "hasNextPage": [
                1
            ],
            "threadIds": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "AgentChatChannelThreadStatus": {},
        "AgentChatEvent": {
            "event": [
                358
            ],
            "threadId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AgentChatInboxAction": {},
        "AgentChatOpenThreadsSummary": {
            "assignedThreadCount": [
                2
            ],
            "assignedToMeThreadCount": [
                2
            ],
            "hasUnreadAssignedThread": [
                1
            ],
            "hasUnreadMentionThread": [
                1
            ],
            "hasUnreadOpenThread": [
                1
            ],
            "mentionThreadCount": [
                2
            ],
            "needsInputThreadCount": [
                2
            ],
            "openThreadCount": [
                2
            ],
            "unassignedThreadCount": [
                2
            ],
            "unreadOpenThreadCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "AgentChatThread": {
            "contextWindowTokens": [
                2
            ],
            "conversationSize": [
                2
            ],
            "createdAt": [
                237
            ],
            "deletedAt": [
                237
            ],
            "id": [
                20
            ],
            "isAssistantParticipant": [
                1
            ],
            "title": [
                4
            ],
            "totalCacheReadTokens": [
                2
            ],
            "totalInputCredits": [
                9
            ],
            "totalInputTokens": [
                2
            ],
            "totalOutputCredits": [
                9
            ],
            "totalOutputTokens": [
                2
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "ID": {},
        "AgentChatThreadParticipant": {
            "archivedAt": [
                237
            ],
            "id": [
                584
            ],
            "isSubscribed": [
                1
            ],
            "lastMentionedAt": [
                237
            ],
            "lastReadAt": [
                237
            ],
            "mentionsResolvedAt": [
                237
            ],
            "snoozedUntil": [
                237
            ],
            "threadId": [
                584
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "AgentDailyRunCount": {
            "completedRunCount": [
                2
            ],
            "credits": [
                9
            ],
            "day": [
                4
            ],
            "failedRunCount": [
                2
            ],
            "otherRunCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "AgentIdInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "AgentMessage": {
            "agentId": [
                584
            ],
            "createdAt": [
                237
            ],
            "id": [
                584
            ],
            "isBuiltInAssistant": [
                1
            ],
            "parts": [
                25
            ],
            "processedAt": [
                237
            ],
            "reactions": [
                26
            ],
            "role": [
                4
            ],
            "senderApplicationId": [
                584
            ],
            "senderWorkspaceMemberId": [
                584
            ],
            "status": [
                4
            ],
            "threadId": [
                584
            ],
            "turnId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "AgentMessagePart": {
            "createdAt": [
                237
            ],
            "errorMessage": [
                4
            ],
            "fileFilename": [
                4
            ],
            "fileId": [
                584
            ],
            "fileMediaType": [
                4
            ],
            "fileUrl": [
                4
            ],
            "id": [
                584
            ],
            "messageId": [
                584
            ],
            "orderIndex": [
                2
            ],
            "providerExecuted": [
                1
            ],
            "providerMetadata": [
                358
            ],
            "reasoningContent": [
                4
            ],
            "sourceDocumentFilename": [
                4
            ],
            "sourceDocumentMediaType": [
                4
            ],
            "sourceDocumentSourceId": [
                4
            ],
            "sourceDocumentTitle": [
                4
            ],
            "sourceUrlSourceId": [
                4
            ],
            "sourceUrlTitle": [
                4
            ],
            "sourceUrlUrl": [
                4
            ],
            "state": [
                4
            ],
            "textContent": [
                4
            ],
            "toolCallId": [
                4
            ],
            "toolInput": [
                358
            ],
            "toolName": [
                4
            ],
            "toolOutput": [
                358
            ],
            "type": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AgentMessageReactionSummary": {
            "agentIds": [
                584
            ],
            "emoji": [
                4
            ],
            "hasAssistantReacted": [
                1
            ],
            "workspaceMemberIds": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "AgentRecentRun": {
            "createdAt": [
                237
            ],
            "id": [
                584
            ],
            "status": [
                31
            ],
            "__typename": [
                4
            ]
        },
        "AgentRun": {
            "canReadThread": [
                1
            ],
            "createdAt": [
                237
            ],
            "creatorName": [
                4
            ],
            "creatorSource": [
                4
            ],
            "credits": [
                9
            ],
            "endedAt": [
                237
            ],
            "errorMessage": [
                4
            ],
            "id": [
                584
            ],
            "input": [
                4
            ],
            "inputTokens": [
                2
            ],
            "modelId": [
                4
            ],
            "outputTokens": [
                2
            ],
            "reply": [
                4
            ],
            "startedAt": [
                237
            ],
            "status": [
                31
            ],
            "threadId": [
                584
            ],
            "threadTitle": [
                4
            ],
            "toolNames": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AgentRunInsights": {
            "agentId": [
                584
            ],
            "averageDurationInMs": [
                9
            ],
            "credits": [
                9
            ],
            "dailyRunCounts": [
                22
            ],
            "runCount": [
                2
            ],
            "tokenCount": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "AgentRunSummary": {
            "agentId": [
                584
            ],
            "recentRuns": [
                27
            ],
            "runCountLast14Days": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "AgentTurnStatus": {},
        "AggregateChartConfiguration": {
            "aggregateFieldMetadataId": [
                584
            ],
            "aggregateOperation": [
                33
            ],
            "configurationType": [
                727
            ],
            "description": [
                4
            ],
            "displayDataLabel": [
                1
            ],
            "filter": [
                358
            ],
            "firstDayOfTheWeek": [
                2
            ],
            "label": [
                4
            ],
            "numberFormat": [
                165
            ],
            "prefix": [
                4
            ],
            "ratioAggregateConfig": [
                473
            ],
            "suffix": [
                4
            ],
            "timezone": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AggregateOperations": {},
        "AiChatAssistantMode": {},
        "AiChatAssistantProfile": {
            "avatarColor": [
                4
            ],
            "avatarFace": [
                4
            ],
            "avatarShape": [
                4
            ],
            "displayName": [
                4
            ],
            "isAvatarAnimated": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "AiChatAssistantProfileInput": {
            "avatarColor": [
                4
            ],
            "avatarFace": [
                4
            ],
            "avatarShape": [
                4
            ],
            "displayName": [
                4
            ],
            "isAvatarAnimated": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "AiChatUsage": {
            "consumedValue": [
                123
            ],
            "kind": [
                4
            ],
            "limitValue": [
                123
            ],
            "periodEnd": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "AiChatUserCreditsUsage": {
            "consumedValue": [
                123
            ],
            "limitValue": [
                123
            ],
            "periodEnd": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "AiDataPolicy": {
            "isProductImprovementDataSharingEnabled": [
                1
            ],
            "isZeroDataRetentionRequired": [
                1
            ],
            "requiredDataResidencyRegion": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AiDataPolicyInput": {
            "isProductImprovementDataSharingEnabled": [
                1
            ],
            "isZeroDataRetentionRequired": [
                1
            ],
            "requiredDataResidencyRegion": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AiModelTier": {},
        "AiRunUsage": {
            "inputTokens": [
                2
            ],
            "outputTokens": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "AiSystemPromptOverrideSection": {
            "defaultTemplate": [
                4
            ],
            "isDefaultChanged": [
                1
            ],
            "overrideContent": [
                4
            ],
            "sectionKey": [
                4
            ],
            "title": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AiSystemPromptPreview": {
            "estimatedTokenCount": [
                2
            ],
            "sections": [
                45
            ],
            "__typename": [
                4
            ]
        },
        "AiSystemPromptSection": {
            "content": [
                4
            ],
            "estimatedTokenCount": [
                2
            ],
            "title": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AiToolAvailability": {
            "isAgentEnabled": [
                1
            ],
            "isMcpEnabled": [
                1
            ],
            "toolIdentifier": [
                4
            ],
            "toolName": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AiToolAvailabilityLimits": {
            "neverAvailableOverMcp": [
                4
            ],
            "neverAvailableToAgents": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AllMetadataName": {},
        "Analytics": {
            "success": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "AnalyticsType": {},
        "ApiConfig": {
            "mutationMaximumAffectedRecords": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "ApiKey": {
            "createdAt": [
                237
            ],
            "expiresAt": [
                237
            ],
            "id": [
                584
            ],
            "name": [
                4
            ],
            "revokedAt": [
                237
            ],
            "role": [
                495
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "ApiKeyForRole": {
            "expiresAt": [
                237
            ],
            "id": [
                584
            ],
            "name": [
                4
            ],
            "revokedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "ApiKeyToken": {
            "token": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AppConnection": {
            "accessToken": [
                4
            ],
            "authFailedAt": [
                4
            ],
            "authFailedReason": [
                4
            ],
            "externalAccountId": [
                4
            ],
            "handle": [
                4
            ],
            "id": [
                20
            ],
            "name": [
                4
            ],
            "providerName": [
                4
            ],
            "providerType": [
                4
            ],
            "scope": [
                184
            ],
            "scopes": [
                4
            ],
            "userWorkspaceId": [
                4
            ],
            "visibility": [
                4
            ],
            "workspaceMemberId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AppKeyValue": {
            "key": [
                4
            ],
            "scope": [
                57
            ],
            "value": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "AppKeyValueScope": {},
        "AppMessageAttachmentInput": {
            "fileId": [
                584
            ],
            "label": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AppMessageFolderInput": {
            "externalId": [
                4
            ],
            "isSynced": [
                1
            ],
            "name": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AppMessageInput": {
            "attachments": [
                58
            ],
            "externalId": [
                4
            ],
            "folderExternalIds": [
                4
            ],
            "participants": [
                61
            ],
            "receivedAt": [
                237
            ],
            "subject": [
                4
            ],
            "text": [
                4
            ],
            "threadExternalId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AppMessageParticipantInput": {
            "displayName": [
                4
            ],
            "handle": [
                4
            ],
            "personId": [
                584
            ],
            "role": [
                401
            ],
            "workspaceMemberId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "Application": {
            "agents": [
                7
            ],
            "applicationRegistration": [
                99
            ],
            "applicationRegistrationId": [
                584
            ],
            "applicationVariables": [
                102
            ],
            "autoUpgrade": [
                1
            ],
            "availablePackages": [
                358
            ],
            "canBeUninstalled": [
                1
            ],
            "commandMenuItems": [
                178
            ],
            "content": [
                74
            ],
            "createdAt": [
                237
            ],
            "defaultLogicFunctionRole": [
                495
            ],
            "defaultRoleId": [
                4
            ],
            "description": [
                4
            ],
            "frontComponents": [
                318
            ],
            "functionsBaseUrl": [
                4
            ],
            "grantRoleId": [
                584
            ],
            "grantedIframeMediaPermissions": [
                340
            ],
            "healthCheckLogicFunctionId": [
                584
            ],
            "id": [
                584
            ],
            "isUninstallBlockedByOtherWorkspaceInstallations": [
                1
            ],
            "logicFunctions": [
                371
            ],
            "logoFileId": [
                584
            ],
            "logoUrl": [
                4
            ],
            "name": [
                4
            ],
            "objects": [
                421
            ],
            "packageJsonChecksum": [
                4
            ],
            "packageJsonFileId": [
                584
            ],
            "primaryPublicDomainId": [
                584
            ],
            "requestedIframeMediaPermissions": [
                340
            ],
            "requestedRoleId": [
                584
            ],
            "runHealthCheckOnUserPreferences": [
                1
            ],
            "settingsCustomTabFrontComponentId": [
                584
            ],
            "settingsMenuItems": [
                538
            ],
            "universalIdentifier": [
                4
            ],
            "version": [
                4
            ],
            "yarnLockChecksum": [
                4
            ],
            "yarnLockFileId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationAuthorization": {
            "applicationId": [
                584
            ],
            "applicationLogoUrl": [
                4
            ],
            "applicationName": [
                4
            ],
            "applicationUniversalIdentifier": [
                4
            ],
            "createdAt": [
                237
            ],
            "id": [
                584
            ],
            "lastAuthorizedAt": [
                237
            ],
            "lastUsedAt": [
                237
            ],
            "marketplaceAppUniversalIdentifier": [
                4
            ],
            "scopes": [
                4
            ],
            "userId": [
                584
            ],
            "workspaceId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationBillingPrice": {
            "amountCents": [
                2
            ],
            "billingPeriod": [
                66
            ],
            "currency": [
                65
            ],
            "label": [
                4
            ],
            "per": [
                68
            ],
            "type": [
                67
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationBillingPriceCurrency": {},
        "ApplicationBillingPricePeriod": {},
        "ApplicationBillingPriceType": {},
        "ApplicationBillingPriceUnit": {},
        "ApplicationCapabilityGrant": {
            "grantedCapabilities": [
                4
            ],
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationConnectedAccountDTO": {
            "applicationId": [
                584
            ],
            "archivedAt": [
                237
            ],
            "authFailedAt": [
                237
            ],
            "authFailedReason": [
                4
            ],
            "connectionParameters": [
                469
            ],
            "connectionProviderId": [
                584
            ],
            "createdAt": [
                237
            ],
            "handle": [
                4
            ],
            "handleAliases": [
                4
            ],
            "id": [
                584
            ],
            "isOwnedByCurrentUser": [
                1
            ],
            "lastCredentialsRefreshedAt": [
                237
            ],
            "lastSignedInAt": [
                237
            ],
            "name": [
                4
            ],
            "provider": [
                4
            ],
            "scope": [
                184
            ],
            "scopes": [
                4
            ],
            "updatedAt": [
                237
            ],
            "userWorkspaceId": [
                584
            ],
            "visibility": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationConnectedMemberCount": {
            "applicationId": [
                584
            ],
            "connectedMemberCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationConnectionProvider": {
            "applicationId": [
                4
            ],
            "displayName": [
                4
            ],
            "hasConnectionCheck": [
                1
            ],
            "id": [
                584
            ],
            "logoUrl": [
                4
            ],
            "name": [
                4
            ],
            "oauth": [
                73
            ],
            "scope": [
                189
            ],
            "type": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationConnectionProviderOAuthConfig": {
            "isClientCredentialsConfigured": [
                1
            ],
            "scopes": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationContent": {
            "agents": [
                75
            ],
            "commandMenuItems": [
                75
            ],
            "connectionProviders": [
                75
            ],
            "fields": [
                75
            ],
            "frontComponents": [
                75
            ],
            "indexes": [
                75
            ],
            "logicFunctions": [
                75
            ],
            "mcpServers": [
                75
            ],
            "navigationMenuItems": [
                75
            ],
            "objects": [
                75
            ],
            "pageLayoutTabs": [
                75
            ],
            "pageLayouts": [
                75
            ],
            "permissionFlags": [
                75
            ],
            "publicAssets": [
                75
            ],
            "roles": [
                75
            ],
            "skills": [
                75
            ],
            "translations": [
                75
            ],
            "viewFields": [
                75
            ],
            "views": [
                75
            ],
            "workflows": [
                75
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationContentItem": {
            "color": [
                4
            ],
            "count": [
                2
            ],
            "description": [
                4
            ],
            "fieldUniversalIdentifier": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                4
            ],
            "label": [
                4
            ],
            "objectUniversalIdentifier": [
                4
            ],
            "parentLabel": [
                4
            ],
            "parentUniversalIdentifier": [
                4
            ],
            "position": [
                9
            ],
            "tag": [
                4
            ],
            "timeoutSeconds": [
                2
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationExport": {
            "application": [
                77
            ],
            "coverage": [
                78
            ],
            "files": [
                80
            ],
            "manifest": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationExportApplication": {
            "displayName": [
                4
            ],
            "sourceType": [
                97
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationExportCoverageEntry": {
            "metadataName": [
                4
            ],
            "reason": [
                4
            ],
            "status": [
                79
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationExportCoverageStatus": {},
        "ApplicationExportFile": {
            "content": [
                4
            ],
            "encoding": [
                4
            ],
            "folder": [
                4
            ],
            "path": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationFileCompletionError": {
            "fileId": [
                584
            ],
            "message": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationFileUploadError": {
            "fileFolder": [
                311
            ],
            "filePath": [
                4
            ],
            "message": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationFileUploadRequestInput": {
            "fileFolder": [
                311
            ],
            "filePath": [
                4
            ],
            "size": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationFileUploadTarget": {
            "contentType": [
                4
            ],
            "expiresAt": [
                237
            ],
            "fileFolder": [
                311
            ],
            "fileId": [
                584
            ],
            "filePath": [
                4
            ],
            "uploadUrl": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationHealthCheckAction": {
            "label": [
                4
            ],
            "location": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationHealthCheckResult": {
            "action": [
                85
            ],
            "description": [
                4
            ],
            "status": [
                87
            ],
            "title": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationHealthStatus": {},
        "ApplicationMonitoring": {
            "activity": [
                89
            ],
            "bucketSizeInSeconds": [
                2
            ],
            "creditUsage": [
                90
            ],
            "creditsUsed": [
                9
            ],
            "failedRunCount": [
                2
            ],
            "functions": [
                91
            ],
            "issues": [
                92
            ],
            "lifecycle": [
                93
            ],
            "lifecycleFailureCount": [
                2
            ],
            "lookbackInHours": [
                2
            ],
            "periodEnd": [
                237
            ],
            "periodStart": [
                237
            ],
            "rateLimitEventCount": [
                2
            ],
            "runCount": [
                2
            ],
            "versions": [
                94
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationMonitoringActivityBucket": {
            "bucketStart": [
                237
            ],
            "errorCount": [
                2
            ],
            "rateLimitedJobCount": [
                2
            ],
            "rateLimitedRequestCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationMonitoringCreditBucket": {
            "bucketStart": [
                237
            ],
            "creditsUsed": [
                9
            ],
            "operationLabel": [
                4
            ],
            "operationType": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationMonitoringFunction": {
            "failedRunCount": [
                2
            ],
            "logicFunctionName": [
                4
            ],
            "p95DurationMs": [
                9
            ],
            "runCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationMonitoringIssue": {
            "affectedInstallCount": [
                2
            ],
            "errorCode": [
                4
            ],
            "eventCount": [
                2
            ],
            "lastSeenAt": [
                237
            ],
            "level": [
                4
            ],
            "logicFunctionName": [
                4
            ],
            "source": [
                4
            ],
            "versions": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationMonitoringLifecycleBucket": {
            "bucketStart": [
                237
            ],
            "failedCount": [
                2
            ],
            "installCount": [
                2
            ],
            "uninstallCount": [
                2
            ],
            "upgradeCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationMonitoringVersion": {
            "activeInstallCount": [
                2
            ],
            "failedRunCount": [
                2
            ],
            "runCount": [
                2
            ],
            "version": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationPreferences": {
            "applicationId": [
                584
            ],
            "connectionProviders": [
                72
            ],
            "settingsMenuItems": [
                538
            ],
            "variables": [
                690
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationRegistration": {
            "createdAt": [
                237
            ],
            "galleryImagesUrls": [
                4
            ],
            "id": [
                584
            ],
            "isConfigured": [
                1
            ],
            "isListed": [
                1
            ],
            "isPreInstalled": [
                1
            ],
            "latestAvailableVersion": [
                4
            ],
            "logoUrl": [
                4
            ],
            "name": [
                4
            ],
            "oAuthClientId": [
                4
            ],
            "oAuthRedirectUris": [
                4
            ],
            "oAuthScopes": [
                4
            ],
            "ownerWorkspaceId": [
                584
            ],
            "sourcePackage": [
                4
            ],
            "sourceType": [
                97
            ],
            "universalIdentifier": [
                4
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationRegistrationSourceType": {},
        "ApplicationRegistrationStats": {
            "activeInstalls": [
                2
            ],
            "autoUpdateEnabled": [
                2
            ],
            "creditsUsedBreakdown": [
                234
            ],
            "mostInstalledVersion": [
                4
            ],
            "suspendedInstalls": [
                2
            ],
            "totalCreditsUsed": [
                9
            ],
            "versionDistribution": [
                700
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationRegistrationSummary": {
            "id": [
                584
            ],
            "latestAvailableVersion": [
                4
            ],
            "logoUrl": [
                4
            ],
            "sourceType": [
                97
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationRegistrationVariable": {
            "createdAt": [
                237
            ],
            "description": [
                4
            ],
            "id": [
                584
            ],
            "isDeprecated": [
                1
            ],
            "isFilled": [
                1
            ],
            "isRequired": [
                1
            ],
            "isSecret": [
                1
            ],
            "key": [
                4
            ],
            "options": [
                358
            ],
            "type": [
                4
            ],
            "updatedAt": [
                237
            ],
            "value": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationTokenPair": {
            "applicationAccessToken": [
                108
            ],
            "applicationRefreshToken": [
                108
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationVariable": {
            "description": [
                4
            ],
            "id": [
                584
            ],
            "isDeprecated": [
                1
            ],
            "isRequired": [
                1
            ],
            "isSecret": [
                1
            ],
            "key": [
                4
            ],
            "label": [
                4
            ],
            "options": [
                358
            ],
            "scope": [
                103
            ],
            "type": [
                4
            ],
            "value": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ApplicationVariableScope": {},
        "ApprovedAccessDomain": {
            "createdAt": [
                237
            ],
            "domain": [
                4
            ],
            "id": [
                584
            ],
            "isValidated": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "ArchiveInboxThreadInput": {
            "threadId": [
                584
            ],
            "workspaceMemberIds": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "AuthBypassProviders": {
            "google": [
                1
            ],
            "microsoft": [
                1
            ],
            "password": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "AuthProviders": {
            "google": [
                1
            ],
            "magicLink": [
                1
            ],
            "microsoft": [
                1
            ],
            "password": [
                1
            ],
            "sso": [
                514
            ],
            "__typename": [
                4
            ]
        },
        "AuthToken": {
            "expiresAt": [
                237
            ],
            "token": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AuthTokenPair": {
            "accessOrWorkspaceAgnosticToken": [
                108
            ],
            "refreshToken": [
                108
            ],
            "__typename": [
                4
            ]
        },
        "AuthTokens": {
            "tokens": [
                109
            ],
            "__typename": [
                4
            ]
        },
        "AuthorizeApp": {
            "redirectUrl": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AutocompleteResult": {
            "placeId": [
                4
            ],
            "text": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "AvailableWorkspace": {
            "displayName": [
                4
            ],
            "id": [
                584
            ],
            "inviteHash": [
                4
            ],
            "loginToken": [
                4
            ],
            "logo": [
                4
            ],
            "personalInviteToken": [
                4
            ],
            "sso": [
                513
            ],
            "workspaceUrls": [
                752
            ],
            "__typename": [
                4
            ]
        },
        "AvailableWorkspaces": {
            "availableWorkspacesForSignIn": [
                113
            ],
            "availableWorkspacesForSignUp": [
                113
            ],
            "__typename": [
                4
            ]
        },
        "AvailableWorkspacesAndAccessTokens": {
            "availableWorkspaces": [
                114
            ],
            "tokens": [
                109
            ],
            "__typename": [
                4
            ]
        },
        "AxisNameDisplay": {},
        "BarChartConfiguration": {
            "aggregateFieldMetadataId": [
                584
            ],
            "aggregateOperation": [
                33
            ],
            "axisNameDisplay": [
                116
            ],
            "color": [
                4
            ],
            "configurationType": [
                727
            ],
            "description": [
                4
            ],
            "displayDataLabel": [
                1
            ],
            "displayLegend": [
                1
            ],
            "filter": [
                358
            ],
            "firstDayOfTheWeek": [
                2
            ],
            "groupMode": [
                120
            ],
            "isCumulative": [
                1
            ],
            "layout": [
                121
            ],
            "numberFormat": [
                165
            ],
            "omitNullValues": [
                1
            ],
            "primaryAxisDateGranularity": [
                435
            ],
            "primaryAxisGroupByFieldMetadataId": [
                584
            ],
            "primaryAxisGroupBySubFieldName": [
                4
            ],
            "primaryAxisManualSortOrder": [
                4
            ],
            "primaryAxisOrderBy": [
                336
            ],
            "rangeMax": [
                9
            ],
            "rangeMin": [
                9
            ],
            "secondaryAxisGroupByDateGranularity": [
                435
            ],
            "secondaryAxisGroupByFieldMetadataId": [
                584
            ],
            "secondaryAxisGroupBySubFieldName": [
                4
            ],
            "secondaryAxisManualSortOrder": [
                4
            ],
            "secondaryAxisOrderBy": [
                336
            ],
            "splitMultiValueFields": [
                1
            ],
            "timezone": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "BarChartData": {
            "data": [
                358
            ],
            "formattedToRawLookup": [
                358
            ],
            "groupMode": [
                120
            ],
            "hasTooManyGroups": [
                1
            ],
            "indexBy": [
                4
            ],
            "keys": [
                4
            ],
            "layout": [
                121
            ],
            "series": [
                122
            ],
            "showDataLabels": [
                1
            ],
            "showLegend": [
                1
            ],
            "xAxisLabel": [
                4
            ],
            "yAxisLabel": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "BarChartDataInput": {
            "configuration": [
                358
            ],
            "objectMetadataId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "BarChartGroupMode": {},
        "BarChartLayout": {},
        "BarChartSeries": {
            "key": [
                4
            ],
            "label": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "BigInt": {},
        "Billing": {
            "billingUrl": [
                4
            ],
            "isBillingEnabled": [
                1
            ],
            "stripePublishableKey": [
                4
            ],
            "trialPeriods": [
                145
            ],
            "__typename": [
                4
            ]
        },
        "BillingCustomer": {
            "hasPaymentMethod": [
                1
            ],
            "id": [
                584
            ],
            "stripeCustomerEmail": [
                4
            ],
            "userCreditsFallback": [
                691
            ],
            "__typename": [
                4
            ]
        },
        "BillingEndTrialPeriod": {
            "billingPortalUrl": [
                4
            ],
            "billingSubscriptions": [
                140
            ],
            "currentBillingSubscription": [
                140
            ],
            "hasPaymentMethod": [
                1
            ],
            "status": [
                554
            ],
            "__typename": [
                4
            ]
        },
        "BillingEntitlement": {
            "key": [
                128
            ],
            "value": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "BillingEntitlementKey": {},
        "BillingLicensedProduct": {
            "description": [
                4
            ],
            "images": [
                4
            ],
            "metadata": [
                137
            ],
            "name": [
                4
            ],
            "prices": [
                134
            ],
            "__typename": [
                4
            ]
        },
        "BillingPartnerCode": {
            "isEditable": [
                1
            ],
            "partnerCode": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "BillingPaymentIntent": {
            "clientSecret": [
                4
            ],
            "paymentIntentType": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "BillingPlan": {
            "baseProducts": [
                129
            ],
            "downgradePlanKeys": [
                133
            ],
            "isCheckoutDefault": [
                1
            ],
            "isSellable": [
                1
            ],
            "planKey": [
                133
            ],
            "resourceCreditProducts": [
                129
            ],
            "upgradePlanKeys": [
                133
            ],
            "__typename": [
                4
            ]
        },
        "BillingPlanKey": {},
        "BillingPriceLicensed": {
            "creditAmount": [
                9
            ],
            "isSellable": [
                1
            ],
            "recurringInterval": [
                553
            ],
            "stripePriceId": [
                4
            ],
            "unitAmount": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "BillingProduct": {
            "description": [
                4
            ],
            "images": [
                4
            ],
            "metadata": [
                137
            ],
            "name": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "BillingProductKey": {},
        "BillingProductMetadata": {
            "isLegacy": [
                4
            ],
            "planKey": [
                133
            ],
            "productKey": [
                136
            ],
            "__typename": [
                4
            ]
        },
        "BillingResourceCreditUsage": {
            "periodEnd": [
                237
            ],
            "periodStart": [
                237
            ],
            "productKey": [
                136
            ],
            "unitPriceCents": [
                9
            ],
            "userCreditsUsed": [
                9
            ],
            "workspaceCreditsExtraGranted": [
                9
            ],
            "workspaceCreditsGranted": [
                9
            ],
            "workspaceCreditsGrantedForSeats": [
                9
            ],
            "workspaceCreditsSeats": [
                2
            ],
            "workspaceCreditsTotalGranted": [
                9
            ],
            "workspaceCreditsUsed": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "BillingSession": {
            "url": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "BillingSubscription": {
            "billingSubscriptionItems": [
                142
            ],
            "cancelAt": [
                237
            ],
            "collectionMethod": [
                141
            ],
            "currentPeriodEnd": [
                237
            ],
            "hasUserCredits": [
                1
            ],
            "id": [
                584
            ],
            "interval": [
                553
            ],
            "metadata": [
                358
            ],
            "phases": [
                143
            ],
            "status": [
                554
            ],
            "__typename": [
                4
            ]
        },
        "BillingSubscriptionCollectionMethod": {},
        "BillingSubscriptionItem": {
            "applicationLogoUrl": [
                4
            ],
            "applicationName": [
                4
            ],
            "applicationPricePer": [
                68
            ],
            "billingProduct": [
                135
            ],
            "creditAmount": [
                9
            ],
            "hasReachedCurrentPeriodCap": [
                1
            ],
            "id": [
                584
            ],
            "quantity": [
                9
            ],
            "stripePriceId": [
                4
            ],
            "unitAmount": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "BillingSubscriptionSchedulePhase": {
            "end_date": [
                9
            ],
            "items": [
                144
            ],
            "start_date": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "BillingSubscriptionSchedulePhaseItem": {
            "price": [
                4
            ],
            "quantity": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "BillingTrialPeriod": {
            "duration": [
                9
            ],
            "isCreditCardRequired": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "BillingUpdate": {
            "billingSubscriptions": [
                140
            ],
            "currentBillingSubscription": [
                140
            ],
            "__typename": [
                4
            ]
        },
        "BooleanFieldComparison": {
            "is": [
                1
            ],
            "isNot": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "CalendarChannel": {
            "connectedAccount": [
                183
            ],
            "connectedAccountId": [
                584
            ],
            "contactAutoCreationPolicy": [
                149
            ],
            "createdAt": [
                237
            ],
            "excludePrivateEvents": [
                1
            ],
            "handle": [
                4
            ],
            "id": [
                584
            ],
            "isContactAutoCreationEnabled": [
                1
            ],
            "isSyncEnabled": [
                1
            ],
            "syncStage": [
                150
            ],
            "syncStageStartedAt": [
                237
            ],
            "syncStatus": [
                151
            ],
            "syncedAt": [
                237
            ],
            "throttleFailureCount": [
                9
            ],
            "updatedAt": [
                237
            ],
            "visibility": [
                152
            ],
            "__typename": [
                4
            ]
        },
        "CalendarChannelContactAutoCreationPolicy": {},
        "CalendarChannelSyncStage": {},
        "CalendarChannelSyncStatus": {},
        "CalendarChannelVisibility": {},
        "CalendarConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "CalendarEventRecurrenceFrequency": {},
        "CalendarEventRecurrenceInput": {
            "daysOfWeek": [
                156
            ],
            "endDate": [
                4
            ],
            "endOccurrenceCount": [
                2
            ],
            "frequency": [
                154
            ],
            "interval": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "CalendarEventRecurrenceWeekday": {},
        "CallRecordingSummaryConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "CallRecordingTranscriptConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "CampaignAudiencePreviewDTO": {
            "duplicateEmails": [
                2
            ],
            "globallyUnsubscribed": [
                2
            ],
            "hardSuppressed": [
                2
            ],
            "sendable": [
                2
            ],
            "topicUnsubscribed": [
                2
            ],
            "totalMembers": [
                2
            ],
            "trackingRefused": [
                2
            ],
            "withoutEmail": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "CancelMessageCampaignInput": {
            "campaignId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CancelMessageCampaignOutputDTO": {
            "campaignId": [
                4
            ],
            "canceledMessageCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "Captcha": {
            "provider": [
                163
            ],
            "siteKey": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CaptchaDriverType": {},
        "ChannelSyncSuccess": {
            "success": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "ChartNumberFormat": {},
        "ChatConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "ChatStreamCatchupChunks": {
            "chunks": [
                358
            ],
            "error": [
                168
            ],
            "maxSeq": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "ChatStreamError": {
            "code": [
                4
            ],
            "message": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ChatThreadsConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "CheckUserExist": {
            "availableWorkspacesCount": [
                9
            ],
            "exists": [
                1
            ],
            "isEmailVerified": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "ClaimableApplicationRegistration": {
            "author": [
                4
            ],
            "description": [
                4
            ],
            "id": [
                4
            ],
            "isOwned": [
                1
            ],
            "logoUrl": [
                4
            ],
            "name": [
                4
            ],
            "sourcePackage": [
                4
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ClientAiEvaluationModelConfig": {
            "description": [
                4
            ],
            "inputCostPerMillionTokens": [
                9
            ],
            "isAvailable": [
                1
            ],
            "isDeprecated": [
                1
            ],
            "label": [
                4
            ],
            "maxCriteriaPerQuestion": [
                9
            ],
            "maxScoreLevels": [
                9
            ],
            "medianLatencyMs": [
                9
            ],
            "modelId": [
                4
            ],
            "outputCostPerMillionTokens": [
                9
            ],
            "providerLabel": [
                4
            ],
            "supportedQuestionTypes": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ClientAiModelConfig": {
            "contextWindowTokens": [
                9
            ],
            "costPerTask": [
                9
            ],
            "dataResidency": [
                4
            ],
            "effort": [
                4
            ],
            "efforts": [
                4
            ],
            "inputCostPerMillionTokens": [
                9
            ],
            "intelligenceIndex": [
                9
            ],
            "isBenchmarkInherited": [
                1
            ],
            "isDeprecated": [
                1
            ],
            "label": [
                4
            ],
            "maxOutputTokens": [
                9
            ],
            "modelFamily": [
                415
            ],
            "modelFamilyLabel": [
                4
            ],
            "modelId": [
                4
            ],
            "nativeCapabilities": [
                417
            ],
            "outputCostPerMillionTokens": [
                9
            ],
            "outputTokensPerSecond": [
                9
            ],
            "providerLabel": [
                4
            ],
            "providerName": [
                4
            ],
            "sdkPackage": [
                4
            ],
            "zeroDataRetention": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "ClientAiModelTierConfig": {
            "isZeroDataRetentionRequired": [
                1
            ],
            "modelId": [
                4
            ],
            "requiredDataResidencyRegion": [
                4
            ],
            "tier": [
                41
            ],
            "__typename": [
                4
            ]
        },
        "ClientConfig": {
            "aiEvaluationModels": [
                172
            ],
            "aiModelTiers": [
                174
            ],
            "aiModels": [
                173
            ],
            "allowRequestsToTwentyIcons": [
                1
            ],
            "analyticsEnabled": [
                1
            ],
            "api": [
                51
            ],
            "appVersion": [
                4
            ],
            "authProviders": [
                107
            ],
            "billing": [
                124
            ],
            "calendarBookingPageId": [
                4
            ],
            "canManageFeatureFlags": [
                1
            ],
            "captcha": [
                162
            ],
            "defaultSubdomain": [
                4
            ],
            "enterpriseInstanceType": [
                4
            ],
            "frontDomain": [
                4
            ],
            "isAttachmentPreviewEnabled": [
                1
            ],
            "isClickHouseConfigured": [
                1
            ],
            "isCloudflareIntegrationEnabled": [
                1
            ],
            "isCompanyEnrichmentEnabled": [
                1
            ],
            "isConfigVariablesInDbEnabled": [
                1
            ],
            "isCookieSessionEnabled": [
                1
            ],
            "isEmailVerificationRequired": [
                1
            ],
            "isEmailingDomainInDemoMode": [
                1
            ],
            "isGoogleCalendarEnabled": [
                1
            ],
            "isGoogleMessagingEnabled": [
                1
            ],
            "isImapSmtpCaldavEnabled": [
                1
            ],
            "isMicrosoftCalendarEnabled": [
                1
            ],
            "isMicrosoftMessagingEnabled": [
                1
            ],
            "isMultiWorkspaceEnabled": [
                1
            ],
            "isOnboardingAiChatEnabled": [
                1
            ],
            "isWorkspaceSchemaDDLLocked": [
                1
            ],
            "maintenance": [
                176
            ],
            "publicFeatureFlags": [
                467
            ],
            "publicFunctionDomain": [
                4
            ],
            "sentry": [
                534
            ],
            "serverUrl": [
                4
            ],
            "signInPrefilled": [
                1
            ],
            "support": [
                555
            ],
            "webPushVapidPublicKey": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ClientConfigMaintenanceMode": {
            "endAt": [
                237
            ],
            "link": [
                4
            ],
            "startAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "CollectionHash": {
            "collectionName": [
                48
            ],
            "hash": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CommandMenuItem": {
            "applicationId": [
                584
            ],
            "availabilityCoreObjectName": [
                4
            ],
            "availabilityObjectMetadataId": [
                584
            ],
            "availabilityType": [
                179
            ],
            "conditionalAvailabilityExpression": [
                4
            ],
            "conditionalPinnedExpression": [
                4
            ],
            "coreWorkflowVersionId": [
                584
            ],
            "createdAt": [
                237
            ],
            "engineComponentKey": [
                273
            ],
            "frontComponent": [
                318
            ],
            "frontComponentId": [
                584
            ],
            "hotKeys": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isPinned": [
                1
            ],
            "label": [
                4
            ],
            "navigationTargetObjectMetadataId": [
                584
            ],
            "pageLayoutId": [
                584
            ],
            "payload": [
                180
            ],
            "position": [
                9
            ],
            "shortLabel": [
                4
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "workflowVersionId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CommandMenuItemAvailabilityType": {},
        "CommandMenuItemPayload": {
            "on_ObjectMetadataCommandMenuItemPayload": [
                427
            ],
            "on_PathCommandMenuItemPayload": [
                452
            ],
            "__typename": [
                4
            ]
        },
        "CompleteApplicationFileUploadsResult": {
            "errors": [
                81
            ],
            "files": [
                309
            ],
            "__typename": [
                4
            ]
        },
        "ConnectApplicationWithApiKeyInput": {
            "apiKey": [
                4
            ],
            "applicationId": [
                584
            ],
            "providerName": [
                4
            ],
            "reconnectingConnectedAccountId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ConnectedAccountPublicDTO": {
            "applicationId": [
                584
            ],
            "archivedAt": [
                237
            ],
            "authFailedAt": [
                237
            ],
            "authFailedReason": [
                4
            ],
            "connectionParameters": [
                469
            ],
            "connectionProviderId": [
                584
            ],
            "createdAt": [
                237
            ],
            "handle": [
                4
            ],
            "handleAliases": [
                4
            ],
            "id": [
                584
            ],
            "lastCredentialsRefreshedAt": [
                237
            ],
            "lastSignedInAt": [
                237
            ],
            "name": [
                4
            ],
            "provider": [
                4
            ],
            "scope": [
                184
            ],
            "scopes": [
                4
            ],
            "updatedAt": [
                237
            ],
            "userWorkspaceId": [
                584
            ],
            "visibility": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ConnectedAccountScope": {},
        "ConnectedImapSmtpCaldavAccount": {
            "connectionParameters": [
                343
            ],
            "handle": [
                4
            ],
            "id": [
                584
            ],
            "provider": [
                4
            ],
            "userWorkspaceId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ConnectionCheckResult": {
            "connectedAccountId": [
                584
            ],
            "result": [
                86
            ],
            "__typename": [
                4
            ]
        },
        "ConnectionCursor": {},
        "ConnectionParametersInput": {
            "connectionSecurity": [
                264
            ],
            "host": [
                4
            ],
            "password": [
                4
            ],
            "port": [
                9
            ],
            "username": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ConnectionProviderScope": {},
        "CreateAgentChatChannelInput": {
            "color": [
                4
            ],
            "icon": [
                4
            ],
            "name": [
                4
            ],
            "roleIds": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateAgentInput": {
            "avatarColor": [
                4
            ],
            "avatarShape": [
                4
            ],
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "isPrivate": [
                1
            ],
            "label": [
                4
            ],
            "modelConfiguration": [
                358
            ],
            "modelId": [
                4
            ],
            "name": [
                4
            ],
            "prompt": [
                4
            ],
            "responseFormat": [
                358
            ],
            "roleId": [
                584
            ],
            "triggers": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "CreateApiKeyInput": {
            "expiresAt": [
                4
            ],
            "name": [
                4
            ],
            "revokedAt": [
                4
            ],
            "roleId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateAppMessageChannelInput": {
            "connectedAccountId": [
                584
            ],
            "displayName": [
                4
            ],
            "handle": [
                4
            ],
            "messagingProviderUniversalIdentifier": [
                584
            ],
            "participantHandleFieldUniversalIdentifier": [
                584
            ],
            "visibility": [
                397
            ],
            "__typename": [
                4
            ]
        },
        "CreateApplicationFileUploadsResult": {
            "errors": [
                82
            ],
            "targets": [
                84
            ],
            "__typename": [
                4
            ]
        },
        "CreateApplicationRegistration": {
            "applicationRegistration": [
                96
            ],
            "clientSecret": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreateApplicationRegistrationInput": {
            "name": [
                4
            ],
            "oAuthRedirectUris": [
                4
            ],
            "oAuthScopes": [
                4
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreateApprovedAccessDomainInput": {
            "domain": [
                4
            ],
            "email": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreateCalendarEventInput": {
            "addConferencing": [
                1
            ],
            "attendees": [
                4
            ],
            "connectedAccountId": [
                4
            ],
            "description": [
                4
            ],
            "endsAt": [
                4
            ],
            "isFullDay": [
                1
            ],
            "location": [
                4
            ],
            "recurrence": [
                155
            ],
            "sendInvitations": [
                1
            ],
            "startsAt": [
                4
            ],
            "timeZone": [
                4
            ],
            "title": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreateCalendarEventOutput": {
            "calendarEventId": [
                4
            ],
            "conferenceLink": [
                4
            ],
            "error": [
                4
            ],
            "iCalUid": [
                4
            ],
            "success": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "CreateCommandMenuItemInput": {
            "availabilityCoreObjectName": [
                4
            ],
            "availabilityObjectMetadataId": [
                584
            ],
            "availabilityType": [
                179
            ],
            "conditionalAvailabilityExpression": [
                4
            ],
            "conditionalPinnedExpression": [
                4
            ],
            "coreWorkflowVersionId": [
                584
            ],
            "engineComponentKey": [
                273
            ],
            "frontComponentId": [
                584
            ],
            "hotKeys": [
                4
            ],
            "icon": [
                4
            ],
            "isPinned": [
                1
            ],
            "label": [
                4
            ],
            "navigationTargetObjectMetadataId": [
                584
            ],
            "pageLayoutId": [
                584
            ],
            "payload": [
                358
            ],
            "position": [
                9
            ],
            "shortLabel": [
                4
            ],
            "workflowVersionId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateEmailGroupChannelInput": {
            "displayName": [
                4
            ],
            "handle": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreateEmailGroupChannelOutput": {
            "forwardingAddress": [
                4
            ],
            "messageChannel": [
                391
            ],
            "__typename": [
                4
            ]
        },
        "CreateEmailingDomainInput": {
            "domain": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreateFieldInput": {
            "defaultValue": [
                358
            ],
            "description": [
                4
            ],
            "formula": [
                358
            ],
            "icon": [
                4
            ],
            "isActive": [
                1
            ],
            "isAuditLogged": [
                1
            ],
            "isLabelSyncedWithName": [
                1
            ],
            "isNullable": [
                1
            ],
            "isRemoteCreation": [
                1
            ],
            "isSearchable": [
                1
            ],
            "isSystem": [
                1
            ],
            "isUIEditable": [
                1
            ],
            "isUIReadOnly": [
                1
            ],
            "isUnique": [
                1
            ],
            "label": [
                4
            ],
            "morphRelationsCreationPayload": [
                358
            ],
            "name": [
                4
            ],
            "objectMetadataId": [
                584
            ],
            "options": [
                358
            ],
            "relationCreationPayload": [
                358
            ],
            "settings": [
                358
            ],
            "type": [
                303
            ],
            "__typename": [
                4
            ]
        },
        "CreateFrontComponentInput": {
            "builtComponentChecksum": [
                4
            ],
            "builtComponentPath": [
                4
            ],
            "componentName": [
                4
            ],
            "description": [
                4
            ],
            "id": [
                584
            ],
            "name": [
                4
            ],
            "sourceComponentPath": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreateIndexFieldInput": {
            "fieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreateIndexInput": {
            "fields": [
                206
            ],
            "indexType": [
                351
            ],
            "objectMetadataId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateLogicFunctionFromSourceInput": {
            "cronTriggerSettings": [
                358
            ],
            "databaseEventTriggerSettings": [
                358
            ],
            "description": [
                4
            ],
            "httpRouteTriggerSettings": [
                358
            ],
            "id": [
                584
            ],
            "name": [
                4
            ],
            "serverRouteTriggerSettings": [
                358
            ],
            "source": [
                358
            ],
            "timeoutSeconds": [
                9
            ],
            "toolTriggerSettings": [
                358
            ],
            "universalIdentifier": [
                584
            ],
            "workflowActionTriggerSettings": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "CreateMcpServerInput": {
            "connectionProviderId": [
                584
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "label": [
                4
            ],
            "name": [
                4
            ],
            "signInScope": [
                189
            ],
            "url": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreateMessageSuppressionInput": {
            "emailAddress": [
                4
            ],
            "unsubscribeTopicId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateNavigationMenuItemInput": {
            "agentChatChannelId": [
                584
            ],
            "agentId": [
                584
            ],
            "builtInSectionKey": [
                4
            ],
            "color": [
                4
            ],
            "folderId": [
                584
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "link": [
                4
            ],
            "name": [
                4
            ],
            "nativePageKey": [
                4
            ],
            "pageLayoutId": [
                584
            ],
            "parentId": [
                584
            ],
            "position": [
                9
            ],
            "targetObjectMetadataId": [
                584
            ],
            "targetRecordId": [
                584
            ],
            "type": [
                419
            ],
            "userWorkspaceId": [
                584
            ],
            "viewId": [
                584
            ],
            "visibleItemLimit": [
                2
            ],
            "workflowId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateObjectInput": {
            "color": [
                4
            ],
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "isLabelSyncedWithName": [
                1
            ],
            "isRemote": [
                1
            ],
            "labelPlural": [
                4
            ],
            "labelSingular": [
                4
            ],
            "namePlural": [
                4
            ],
            "nameSingular": [
                4
            ],
            "primaryKeyColumnType": [
                4
            ],
            "primaryKeyFieldMetadataSettings": [
                358
            ],
            "shortcut": [
                4
            ],
            "skipNameField": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "CreateOneFieldMetadataInput": {
            "field": [
                204
            ],
            "__typename": [
                4
            ]
        },
        "CreateOneIndexInput": {
            "index": [
                207
            ],
            "__typename": [
                4
            ]
        },
        "CreateOneObjectInput": {
            "object": [
                212
            ],
            "__typename": [
                4
            ]
        },
        "CreatePageLayoutInput": {
            "name": [
                4
            ],
            "objectMetadataId": [
                584
            ],
            "type": [
                445
            ],
            "__typename": [
                4
            ]
        },
        "CreatePageLayoutTabInput": {
            "layoutMode": [
                444
            ],
            "pageLayoutId": [
                584
            ],
            "position": [
                9
            ],
            "title": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreatePageLayoutWidgetInput": {
            "conditionalAvailability": [
                358
            ],
            "configuration": [
                358
            ],
            "objectMetadataId": [
                584
            ],
            "pageLayoutTabId": [
                584
            ],
            "position": [
                358
            ],
            "title": [
                4
            ],
            "type": [
                728
            ],
            "__typename": [
                4
            ]
        },
        "CreateRecordExportInput": {
            "fieldMetadataIds": [
                584
            ],
            "filter": [
                358
            ],
            "objectMetadataId": [
                584
            ],
            "orderBy": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "CreateRelatedRecordPathInput": {
            "firstFieldMetadataId": [
                584
            ],
            "isInherent": [
                1
            ],
            "objectMetadataId": [
                584
            ],
            "secondFieldMetadataId": [
                584
            ],
            "thirdFieldMetadataId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateRoleInput": {
            "canAccessAllAgentChatChannels": [
                1
            ],
            "canAccessAllTools": [
                1
            ],
            "canBeAssignedToAgents": [
                1
            ],
            "canBeAssignedToApiKeys": [
                1
            ],
            "canBeAssignedToUsers": [
                1
            ],
            "canDestroyAllObjectRecords": [
                1
            ],
            "canReadAllObjectRecords": [
                1
            ],
            "canSoftDeleteAllObjectRecords": [
                1
            ],
            "canUpdateAllObjectRecords": [
                1
            ],
            "canUpdateAllSettings": [
                1
            ],
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                4
            ],
            "label": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreateSkillInput": {
            "content": [
                4
            ],
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "label": [
                4
            ],
            "name": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreateUnsubscribeTopicInput": {
            "description": [
                4
            ],
            "name": [
                4
            ],
            "visibility": [
                588
            ],
            "__typename": [
                4
            ]
        },
        "CreateUsageLimitInput": {
            "burstValue": [
                123
            ],
            "limitKind": [
                4
            ],
            "limitValue": [
                123
            ],
            "operationType": [
                678
            ],
            "periodCount": [
                2
            ],
            "periodUnit": [
                4
            ],
            "resourceType": [
                685
            ],
            "spenderId": [
                4
            ],
            "spenderType": [
                4
            ],
            "unit": [
                687
            ],
            "__typename": [
                4
            ]
        },
        "CreateValidationRuleInput": {
            "description": [
                4
            ],
            "errorFieldMetadataId": [
                584
            ],
            "expression": [
                4
            ],
            "icon": [
                4
            ],
            "isActive": [
                1
            ],
            "message": [
                4
            ],
            "name": [
                4
            ],
            "objectMetadataId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateViewFieldGroupInput": {
            "id": [
                584
            ],
            "isVisible": [
                1
            ],
            "name": [
                4
            ],
            "position": [
                9
            ],
            "viewId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateViewFieldInput": {
            "aggregateOperation": [
                33
            ],
            "fieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "isCanonical": [
                1
            ],
            "isVisible": [
                1
            ],
            "label": [
                4
            ],
            "position": [
                9
            ],
            "relationScope": [
                711
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "size": [
                9
            ],
            "viewFieldGroupId": [
                584
            ],
            "viewId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateViewFilterGroupInput": {
            "id": [
                584
            ],
            "logicalOperator": [
                716
            ],
            "parentViewFilterGroupId": [
                584
            ],
            "positionInViewFilterGroup": [
                9
            ],
            "viewId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateViewFilterInput": {
            "fieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "operand": [
                717
            ],
            "positionInViewFilterGroup": [
                9
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "value": [
                358
            ],
            "viewFilterGroupId": [
                584
            ],
            "viewId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateViewGroupInput": {
            "fieldValue": [
                4
            ],
            "id": [
                584
            ],
            "isVisible": [
                1
            ],
            "position": [
                9
            ],
            "viewId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateViewInput": {
            "anyFieldFilterValue": [
                4
            ],
            "calendarEndFieldMetadataId": [
                584
            ],
            "calendarFieldMetadataId": [
                584
            ],
            "calendarLayout": [
                702
            ],
            "groupLoadLimit": [
                2
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isCompact": [
                1
            ],
            "isPrivate": [
                1
            ],
            "kanbanAggregateOperation": [
                33
            ],
            "kanbanAggregateOperationFieldMetadataId": [
                584
            ],
            "kanbanColumnWidth": [
                2
            ],
            "key": [
                719
            ],
            "listPinnedFieldMetadataId": [
                584
            ],
            "mainGroupByFieldMetadataId": [
                584
            ],
            "name": [
                4
            ],
            "objectMetadataId": [
                584
            ],
            "openRecordIn": [
                720
            ],
            "position": [
                9
            ],
            "presetFilter": [
                721
            ],
            "shouldDisplayGroupsAsTabs": [
                1
            ],
            "shouldHideEmptyGroups": [
                1
            ],
            "type": [
                724
            ],
            "__typename": [
                4
            ]
        },
        "CreateViewSortInput": {
            "direction": [
                723
            ],
            "fieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "viewId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "CreateWebhookInput": {
            "description": [
                4
            ],
            "id": [
                584
            ],
            "operations": [
                4
            ],
            "roleId": [
                584
            ],
            "secret": [
                4
            ],
            "targetUrl": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "CreditUsedItem": {
            "creditsUsed": [
                9
            ],
            "icon": [
                4
            ],
            "label": [
                4
            ],
            "operation": [
                678
            ],
            "resource": [
                685
            ],
            "__typename": [
                4
            ]
        },
        "CursorPaging": {
            "after": [
                187
            ],
            "before": [
                187
            ],
            "first": [
                2
            ],
            "last": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "DatabaseEventAction": {},
        "DateTime": {},
        "DeleteApprovedAccessDomainInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DeleteOneFieldInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DeleteOneIndexInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DeleteOneObjectInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DeleteSso": {
            "identityProviderId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DeleteSsoInput": {
            "identityProviderId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DeleteTwoFactorAuthenticationMethod": {
            "success": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "DeleteViewFieldGroupInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DeleteViewFieldInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DeleteViewFilterInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DeleteViewGroupInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DeleteViewSortInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DeletedWorkspaceMember": {
            "avatarUrl": [
                4
            ],
            "id": [
                584
            ],
            "name": [
                321
            ],
            "userEmail": [
                4
            ],
            "userWorkspaceId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DestroyViewFieldGroupInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DestroyViewFieldInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DestroyViewFilterInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DestroyViewGroupInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DestroyViewSortInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "DevelopmentApplication": {
            "id": [
                4
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "DomainRecord": {
            "key": [
                4
            ],
            "status": [
                4
            ],
            "type": [
                4
            ],
            "validationType": [
                4
            ],
            "value": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "DomainValidRecords": {
            "domain": [
                4
            ],
            "id": [
                584
            ],
            "isCustomDomainEnabled": [
                1
            ],
            "records": [
                257
            ],
            "__typename": [
                4
            ]
        },
        "DuplicatedDashboard": {
            "createdAt": [
                4
            ],
            "id": [
                584
            ],
            "pageLayoutId": [
                584
            ],
            "position": [
                9
            ],
            "title": [
                4
            ],
            "updatedAt": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "DuplicatedMessageList": {
            "createdAt": [
                4
            ],
            "description": [
                4
            ],
            "id": [
                584
            ],
            "memberCount": [
                9
            ],
            "name": [
                4
            ],
            "position": [
                9
            ],
            "updatedAt": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "EditSso": {
            "id": [
                584
            ],
            "issuer": [
                4
            ],
            "name": [
                4
            ],
            "status": [
                515
            ],
            "type": [
                338
            ],
            "__typename": [
                4
            ]
        },
        "EditSsoInput": {
            "id": [
                584
            ],
            "status": [
                515
            ],
            "__typename": [
                4
            ]
        },
        "EmailAccountConnectionParameters": {
            "CALDAV": [
                188
            ],
            "IMAP": [
                188
            ],
            "SMTP": [
                188
            ],
            "name": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "EmailConnectionSecurity": {},
        "EmailPasswordResetLink": {
            "success": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "EmailThreadConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "EmailingDomain": {
            "createdAt": [
                237
            ],
            "domain": [
                4
            ],
            "id": [
                584
            ],
            "status": [
                268
            ],
            "tenantStatus": [
                269
            ],
            "unsubscribeHostnameStatus": [
                586
            ],
            "updatedAt": [
                237
            ],
            "verificationRecords": [
                697
            ],
            "verifiedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "EmailingDomainStatus": {},
        "EmailingDomainTenantStatus": {},
        "EmailsConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "EmitAppEventInput": {
            "event": [
                4
            ],
            "eventUniversalIdentifier": [
                4
            ],
            "id": [
                4
            ],
            "properties": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "EmitAppEventOutput": {
            "id": [
                4
            ],
            "occurredAt": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "EngineComponentKey": {},
        "EnqueueJobInput": {
            "delayMs": [
                2
            ],
            "jobId": [
                4
            ],
            "logicFunctionUniversalIdentifier": [
                4
            ],
            "payload": [
                358
            ],
            "retryLimit": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "EnqueueJobItemInput": {
            "jobId": [
                4
            ],
            "payload": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "EnqueueJobResult": {
            "enqueued": [
                1
            ],
            "jobId": [
                4
            ],
            "logicFunctionUniversalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "EnqueueJobsInput": {
            "delayMs": [
                2
            ],
            "jobs": [
                275
            ],
            "limiter": [
                278
            ],
            "logicFunctionUniversalIdentifier": [
                4
            ],
            "payloads": [
                358
            ],
            "retryLimit": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "EnqueueJobsLimiterInput": {
            "durationMs": [
                2
            ],
            "max": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "EnqueueJobsResult": {
            "availableBytes": [
                9
            ],
            "enqueued": [
                1
            ],
            "enqueuedJobsCount": [
                2
            ],
            "jobIds": [
                4
            ],
            "jobs": [
                280
            ],
            "logicFunctionUniversalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "EnqueuedJob": {
            "jobId": [
                4
            ],
            "scheduledAt": [
                9
            ],
            "sizeBytes": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "EnterpriseLicenseInfoDTO": {
            "expiresAt": [
                237
            ],
            "isValid": [
                1
            ],
            "licensee": [
                4
            ],
            "subscriptionId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "EnterpriseSubscriptionStatusDTO": {
            "cancelAt": [
                237
            ],
            "currentPeriodEnd": [
                237
            ],
            "expiresAt": [
                237
            ],
            "isCancellationScheduled": [
                1
            ],
            "licensee": [
                4
            ],
            "status": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "EventLogDateRangeInput": {
            "end": [
                237
            ],
            "start": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "EventLogFieldFilterInput": {
            "field": [
                4
            ],
            "operand": [
                285
            ],
            "values": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "EventLogFilterOperand": {},
        "EventLogFiltersInput": {
            "dateRange": [
                283
            ],
            "eventType": [
                4
            ],
            "fieldFilters": [
                284
            ],
            "objectMetadataId": [
                4
            ],
            "recordId": [
                4
            ],
            "userWorkspaceId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "EventLogPageInfo": {
            "endCursor": [
                4
            ],
            "hasNextPage": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "EventLogQueryInput": {
            "after": [
                4
            ],
            "filters": [
                286
            ],
            "first": [
                2
            ],
            "table": [
                291
            ],
            "__typename": [
                4
            ]
        },
        "EventLogQueryResult": {
            "pageInfo": [
                287
            ],
            "records": [
                290
            ],
            "totalCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "EventLogRecord": {
            "event": [
                4
            ],
            "isCustom": [
                1
            ],
            "objectMetadataId": [
                4
            ],
            "properties": [
                358
            ],
            "recordId": [
                4
            ],
            "timestamp": [
                237
            ],
            "userId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "EventLogTable": {},
        "EventMetadata": {
            "applicationId": [
                584
            ],
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "label": [
                4
            ],
            "name": [
                4
            ],
            "schema": [
                358
            ],
            "universalIdentifier": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "EventSubscription": {
            "eventStreamId": [
                4
            ],
            "metadataEvents": [
                406
            ],
            "objectRecordEventsWithQueryIds": [
                434
            ],
            "queueJobEvents": [
                361
            ],
            "__typename": [
                4
            ]
        },
        "ExecuteOneLogicFunctionInput": {
            "id": [
                584
            ],
            "payload": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "FeatureFlag": {
            "key": [
                296
            ],
            "value": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "FeatureFlagKey": {},
        "Field": {
            "applicationId": [
                584
            ],
            "createdAt": [
                237
            ],
            "defaultValue": [
                358
            ],
            "description": [
                4
            ],
            "disabledFieldPermissionActions": [
                4
            ],
            "formula": [
                358
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isAuditLogged": [
                1
            ],
            "isLabelSyncedWithName": [
                1
            ],
            "isNullable": [
                1
            ],
            "isSearchable": [
                1
            ],
            "isSystem": [
                1
            ],
            "isSystemSideEffect": [
                1
            ],
            "isUIEditable": [
                1
            ],
            "isUIReadOnly": [
                1
            ],
            "isUnique": [
                1
            ],
            "label": [
                4
            ],
            "morphId": [
                584
            ],
            "morphRelations": [
                488
            ],
            "name": [
                4
            ],
            "object": [
                421
            ],
            "objectMetadataId": [
                584
            ],
            "options": [
                358
            ],
            "relation": [
                488
            ],
            "settings": [
                358
            ],
            "type": [
                303
            ],
            "universalIdentifier": [
                4
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "FieldConfiguration": {
            "cardViewIds": [
                4
            ],
            "configurationType": [
                727
            ],
            "fieldDisplayMode": [
                300
            ],
            "fieldMetadataId": [
                4
            ],
            "isLabelWidthAutoFit": [
                1
            ],
            "isUIEditable": [
                1
            ],
            "nestedRelationFieldMetadataId": [
                4
            ],
            "newFieldDefaultVisibility": [
                1
            ],
            "shouldAllowUserToSeeHiddenFields": [
                1
            ],
            "viewId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "FieldConnection": {
            "edges": [
                301
            ],
            "pageInfo": [
                441
            ],
            "__typename": [
                4
            ]
        },
        "FieldDisplayMode": {},
        "FieldEdge": {
            "cursor": [
                187
            ],
            "node": [
                297
            ],
            "__typename": [
                4
            ]
        },
        "FieldFilter": {
            "and": [
                302
            ],
            "id": [
                585
            ],
            "isActive": [
                147
            ],
            "isSystem": [
                147
            ],
            "isUIEditable": [
                147
            ],
            "isUIReadOnly": [
                147
            ],
            "objectMetadataId": [
                585
            ],
            "or": [
                302
            ],
            "__typename": [
                4
            ]
        },
        "FieldMetadataType": {},
        "FieldPermission": {
            "canReadFieldValue": [
                1
            ],
            "canUpdateFieldValue": [
                1
            ],
            "fieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "objectMetadataId": [
                584
            ],
            "roleId": [
                584
            ],
            "rowLevelPermissionPredicateGroupId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "FieldPermissionInput": {
            "canReadFieldValue": [
                1
            ],
            "canUpdateFieldValue": [
                1
            ],
            "fieldMetadataId": [
                584
            ],
            "objectMetadataId": [
                584
            ],
            "rowLevelPermissionPredicateGroupId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "FieldRichTextConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "FieldsConfiguration": {
            "configurationType": [
                727
            ],
            "isLabelWidthAutoFit": [
                1
            ],
            "newFieldDefaultVisibility": [
                1
            ],
            "shouldAllowUserToSeeHiddenFields": [
                1
            ],
            "viewId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "FieldsGroupFromRelationConfiguration": {
            "configurationType": [
                727
            ],
            "isLabelWidthAutoFit": [
                1
            ],
            "isReadOnly": [
                1
            ],
            "nestedRelationFieldMetadataId": [
                4
            ],
            "newFieldDefaultVisibility": [
                1
            ],
            "relationFieldMetadataId": [
                4
            ],
            "shouldAllowUserToSeeHiddenFields": [
                1
            ],
            "viewId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "File": {
            "createdAt": [
                237
            ],
            "id": [
                584
            ],
            "path": [
                4
            ],
            "size": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "FileAttachmentInput": {
            "filename": [
                4
            ],
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "FileFolder": {},
        "FileUploadTarget": {
            "contentType": [
                4
            ],
            "expiresAt": [
                237
            ],
            "fileId": [
                584
            ],
            "uploadUrl": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "FileWithSignedUrl": {
            "createdAt": [
                237
            ],
            "id": [
                584
            ],
            "path": [
                4
            ],
            "size": [
                9
            ],
            "url": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "FilesConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "FindAvailableSSOIDP": {
            "id": [
                584
            ],
            "issuer": [
                4
            ],
            "name": [
                4
            ],
            "status": [
                515
            ],
            "type": [
                338
            ],
            "workspace": [
                749
            ],
            "__typename": [
                4
            ]
        },
        "FindMessageSuppressionsInput": {
            "limit": [
                2
            ],
            "offset": [
                2
            ],
            "reason": [
                404
            ],
            "searchTerm": [
                4
            ],
            "unsubscribeTopicId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "FormFieldConfiguration": {
            "configurationType": [
                727
            ],
            "fieldMetadataId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "FrontComponent": {
            "applicationFunctionsBaseUrl": [
                4
            ],
            "applicationGrantedCapabilities": [
                4
            ],
            "applicationGrantedIframeMediaPermissions": [
                340
            ],
            "applicationId": [
                584
            ],
            "applicationName": [
                4
            ],
            "applicationTokenPair": [
                101
            ],
            "applicationVariables": [
                358
            ],
            "builtComponentChecksum": [
                4
            ],
            "builtComponentPath": [
                4
            ],
            "componentName": [
                4
            ],
            "createdAt": [
                237
            ],
            "description": [
                4
            ],
            "frontComponentSharedDependenciesChecksum": [
                4
            ],
            "id": [
                584
            ],
            "isHeadless": [
                1
            ],
            "name": [
                4
            ],
            "sourceComponentPath": [
                4
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "usesSdkClient": [
                1
            ],
            "widgetAvailability": [
                320
            ],
            "__typename": [
                4
            ]
        },
        "FrontComponentConfiguration": {
            "configurationType": [
                727
            ],
            "frontComponentId": [
                584
            ],
            "headerCommandMenuItemUniversalIdentifiers": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "FrontComponentWidgetAvailability": {
            "objectMetadataId": [
                584
            ],
            "pageLayoutType": [
                445
            ],
            "__typename": [
                4
            ]
        },
        "FullName": {
            "firstName": [
                4
            ],
            "lastName": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "GenerateInput": {
            "input": [
                509
            ],
            "instructions": [
                4
            ],
            "modelId": [
                4
            ],
            "responseFormat": [
                358
            ],
            "runId": [
                584
            ],
            "scope": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "GenerateResult": {
            "error": [
                4
            ],
            "object": [
                358
            ],
            "runId": [
                584
            ],
            "success": [
                1
            ],
            "text": [
                4
            ],
            "usage": [
                42
            ],
            "__typename": [
                4
            ]
        },
        "GetApiKeyInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "GetAuthorizationUrlForSSO": {
            "authorizationURL": [
                4
            ],
            "id": [
                584
            ],
            "type": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "GetAuthorizationUrlForSSOInput": {
            "identityProviderId": [
                584
            ],
            "workspaceInviteHash": [
                4
            ],
            "workspacePersonalInviteToken": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "GettingStartedProgress": {
            "completedStepActionKeys": [
                328
            ],
            "isHidden": [
                1
            ],
            "selectedStepActionKey": [
                328
            ],
            "snoozedUntil": [
                4
            ],
            "steps": [
                329
            ],
            "__typename": [
                4
            ]
        },
        "GettingStartedStepActionKey": {},
        "GettingStartedStepDefinition": {
            "actionKey": [
                328
            ],
            "description": [
                4
            ],
            "doneChatThreadId": [
                4
            ],
            "doneDescription": [
                4
            ],
            "doneTitle": [
                4
            ],
            "doneWorkflowId": [
                4
            ],
            "icon": [
                4
            ],
            "iconColor": [
                4
            ],
            "kind": [
                330
            ],
            "prompt": [
                4
            ],
            "promptLabel": [
                4
            ],
            "title": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "GettingStartedStepKind": {},
        "GettingStartedWorkflow": {
            "versionId": [
                4
            ],
            "workflowId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "GettingStartedWorkflowPreview": {
            "actions": [
                333
            ],
            "stepActionKey": [
                328
            ],
            "trigger": [
                334
            ],
            "__typename": [
                4
            ]
        },
        "GettingStartedWorkflowPreviewAction": {
            "title": [
                4
            ],
            "type": [
                729
            ],
            "__typename": [
                4
            ]
        },
        "GettingStartedWorkflowPreviewTrigger": {
            "databaseEventAction": [
                4
            ],
            "title": [
                4
            ],
            "type": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "GrantApplicationCapabilitiesInput": {
            "applicationId": [
                584
            ],
            "capabilities": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "GraphOrderBy": {},
        "GridPosition": {
            "column": [
                9
            ],
            "columnSpan": [
                9
            ],
            "row": [
                9
            ],
            "rowSpan": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "IdentityProviderType": {},
        "IframeConfiguration": {
            "configurationType": [
                727
            ],
            "url": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "IframeMediaPermission": {
            "camera": [
                1
            ],
            "microphone": [
                1
            ],
            "origin": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "IframeMediaPermissionInput": {
            "camera": [
                1
            ],
            "microphone": [
                1
            ],
            "origin": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ImapSmtpCaldavConnectionSuccess": {
            "connectedAccountId": [
                4
            ],
            "success": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "ImapSmtpCaldavPublicConnectionParameters": {
            "CALDAV": [
                344
            ],
            "IMAP": [
                344
            ],
            "SMTP": [
                344
            ],
            "name": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ImapSmtpCaldavPublicConnectionParams": {
            "connectionSecurity": [
                264
            ],
            "host": [
                4
            ],
            "port": [
                9
            ],
            "username": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "Impersonate": {
            "loginToken": [
                108
            ],
            "workspace": [
                753
            ],
            "__typename": [
                4
            ]
        },
        "InboxThreadRecordInput": {
            "objectNameSingular": [
                4
            ],
            "recordId": [
                584
            ],
            "threadId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "Index": {
            "applicationId": [
                584
            ],
            "createdAt": [
                237
            ],
            "id": [
                584
            ],
            "indexFieldMetadataList": [
                349
            ],
            "indexType": [
                351
            ],
            "indexWhereClause": [
                4
            ],
            "isCustom": [
                1
            ],
            "isSystemSideEffect": [
                1
            ],
            "isUnique": [
                1
            ],
            "name": [
                4
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "IndexEdge": {
            "cursor": [
                187
            ],
            "node": [
                347
            ],
            "__typename": [
                4
            ]
        },
        "IndexField": {
            "createdAt": [
                237
            ],
            "fieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "order": [
                9
            ],
            "subFieldName": [
                4
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "IndexFilter": {
            "and": [
                350
            ],
            "id": [
                585
            ],
            "isCustom": [
                147
            ],
            "or": [
                350
            ],
            "__typename": [
                4
            ]
        },
        "IndexType": {},
        "IngestAppMessagesInput": {
            "messageChannelId": [
                584
            ],
            "messages": [
                60
            ],
            "__typename": [
                4
            ]
        },
        "IngestAppMessagesOutput": {
            "messages": [
                354
            ],
            "__typename": [
                4
            ]
        },
        "IngestedAppMessage": {
            "externalId": [
                4
            ],
            "hasAttachments": [
                1
            ],
            "messageId": [
                584
            ],
            "messageThreadId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "InitiateTwoFactorAuthenticationProvisioning": {
            "uri": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "InvalidatePassword": {
            "success": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "InviteSuggestion": {
            "displayName": [
                4
            ],
            "email": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "JSON": {},
        "JSONObject": {},
        "JobState": {},
        "JobStatus": {
            "attemptsMade": [
                2
            ],
            "enqueuedAt": [
                9
            ],
            "failedReason": [
                4
            ],
            "finishedAt": [
                9
            ],
            "jobId": [
                4
            ],
            "progress": [
                2
            ],
            "scheduledAt": [
                9
            ],
            "startedAt": [
                9
            ],
            "state": [
                360
            ],
            "__typename": [
                4
            ]
        },
        "LineChartConfiguration": {
            "aggregateFieldMetadataId": [
                584
            ],
            "aggregateOperation": [
                33
            ],
            "axisNameDisplay": [
                116
            ],
            "color": [
                4
            ],
            "configurationType": [
                727
            ],
            "description": [
                4
            ],
            "displayDataLabel": [
                1
            ],
            "displayLegend": [
                1
            ],
            "filter": [
                358
            ],
            "firstDayOfTheWeek": [
                2
            ],
            "isCumulative": [
                1
            ],
            "isStacked": [
                1
            ],
            "numberFormat": [
                165
            ],
            "omitNullValues": [
                1
            ],
            "primaryAxisDateGranularity": [
                435
            ],
            "primaryAxisGroupByFieldMetadataId": [
                584
            ],
            "primaryAxisGroupBySubFieldName": [
                4
            ],
            "primaryAxisManualSortOrder": [
                4
            ],
            "primaryAxisOrderBy": [
                336
            ],
            "rangeMax": [
                9
            ],
            "rangeMin": [
                9
            ],
            "secondaryAxisGroupByDateGranularity": [
                435
            ],
            "secondaryAxisGroupByFieldMetadataId": [
                584
            ],
            "secondaryAxisGroupBySubFieldName": [
                4
            ],
            "secondaryAxisManualSortOrder": [
                4
            ],
            "secondaryAxisOrderBy": [
                336
            ],
            "splitMultiValueFields": [
                1
            ],
            "timezone": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "LineChartData": {
            "formattedToRawLookup": [
                358
            ],
            "hasTooManyGroups": [
                1
            ],
            "series": [
                366
            ],
            "showDataLabels": [
                1
            ],
            "showLegend": [
                1
            ],
            "xAxisLabel": [
                4
            ],
            "yAxisLabel": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "LineChartDataInput": {
            "configuration": [
                358
            ],
            "objectMetadataId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "LineChartDataPoint": {
            "x": [
                4
            ],
            "y": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "LineChartSeries": {
            "data": [
                365
            ],
            "key": [
                4
            ],
            "label": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ListAppConnectionsInput": {
            "providerName": [
                4
            ],
            "scope": [
                184
            ],
            "userWorkspaceId": [
                4
            ],
            "visibility": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ListAppMessageChannelsInput": {
            "connectedAccountId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ListAppMessageFoldersInput": {
            "messageChannelId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "Location": {
            "lat": [
                9
            ],
            "lng": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "LogicFunction": {
            "applicationId": [
                584
            ],
            "canRunOnDemand": [
                1
            ],
            "createdAt": [
                237
            ],
            "cronTriggerSettings": [
                358
            ],
            "databaseEventTriggerSettings": [
                358
            ],
            "description": [
                4
            ],
            "executionMode": [
                372
            ],
            "handlerName": [
                4
            ],
            "httpRouteTriggerSettings": [
                358
            ],
            "id": [
                584
            ],
            "name": [
                4
            ],
            "runtime": [
                4
            ],
            "sourceHandlerPath": [
                4
            ],
            "timeoutSeconds": [
                9
            ],
            "toolTriggerSettings": [
                358
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "workflowActionTriggerSettings": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "LogicFunctionExecutionMode": {},
        "LogicFunctionExecutionResult": {
            "data": [
                358
            ],
            "duration": [
                9
            ],
            "error": [
                358
            ],
            "logs": [
                4
            ],
            "status": [
                374
            ],
            "__typename": [
                4
            ]
        },
        "LogicFunctionExecutionStatus": {},
        "LogicFunctionIdInput": {
            "id": [
                20
            ],
            "__typename": [
                4
            ]
        },
        "LogicFunctionLogs": {
            "logs": [
                4
            ],
            "name": [
                4
            ],
            "universalIdentifier": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "LogicFunctionLogsInput": {
            "applicationId": [
                584
            ],
            "applicationUniversalIdentifier": [
                584
            ],
            "id": [
                584
            ],
            "name": [
                4
            ],
            "universalIdentifier": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "LoginToken": {
            "loginToken": [
                108
            ],
            "__typename": [
                4
            ]
        },
        "MarkAppChannelThreadAsReadInput": {
            "messageChannelId": [
                584
            ],
            "messageThreadId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "MarketplaceApp": {
            "author": [
                4
            ],
            "category": [
                4
            ],
            "connectUrl": [
                4
            ],
            "description": [
                4
            ],
            "hasMcpServers": [
                1
            ],
            "id": [
                4
            ],
            "isListed": [
                1
            ],
            "logoUrl": [
                4
            ],
            "name": [
                4
            ],
            "sourcePackage": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "MarketplaceAppDetail": {
            "aboutDescription": [
                4
            ],
            "author": [
                4
            ],
            "billingPrices": [
                64
            ],
            "billsCredits": [
                1
            ],
            "category": [
                4
            ],
            "connectUrl": [
                4
            ],
            "content": [
                74
            ],
            "defaultRoleUniversalIdentifier": [
                4
            ],
            "description": [
                4
            ],
            "emailSupport": [
                4
            ],
            "galleryImages": [
                4
            ],
            "id": [
                4
            ],
            "installCount": [
                2
            ],
            "isListed": [
                1
            ],
            "issueReportUrl": [
                4
            ],
            "latestAvailableVersion": [
                4
            ],
            "logoUrl": [
                4
            ],
            "manifest": [
                358
            ],
            "name": [
                4
            ],
            "objects": [
                382
            ],
            "pricingDescription": [
                4
            ],
            "requestedCapabilities": [
                4
            ],
            "requestedIframeMediaPermissions": [
                340
            ],
            "roles": [
                383
            ],
            "screenshots": [
                4
            ],
            "sourcePackage": [
                4
            ],
            "sourceType": [
                97
            ],
            "termsUrl": [
                4
            ],
            "universalIdentifier": [
                4
            ],
            "websiteUrl": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "MarketplaceAppObject": {
            "labelPlural": [
                4
            ],
            "labelSingular": [
                4
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "MarketplaceAppRole": {
            "canAccessAllTools": [
                1
            ],
            "canDestroyAllObjectRecords": [
                1
            ],
            "canReadAllObjectRecords": [
                1
            ],
            "canSoftDeleteAllObjectRecords": [
                1
            ],
            "canUpdateAllObjectRecords": [
                1
            ],
            "canUpdateAllSettings": [
                1
            ],
            "description": [
                4
            ],
            "fieldPermissions": [
                384
            ],
            "icon": [
                4
            ],
            "label": [
                4
            ],
            "objectPermissions": [
                385
            ],
            "permissionFlagUniversalIdentifiers": [
                4
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "MarketplaceAppRoleFieldPermission": {
            "canReadFieldValue": [
                1
            ],
            "canUpdateFieldValue": [
                1
            ],
            "fieldUniversalIdentifier": [
                4
            ],
            "objectUniversalIdentifier": [
                4
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "MarketplaceAppRoleObjectPermission": {
            "canDestroyObjectRecords": [
                1
            ],
            "canReadObjectRecords": [
                1
            ],
            "canSoftDeleteObjectRecords": [
                1
            ],
            "canUpdateObjectRecords": [
                1
            ],
            "objectUniversalIdentifier": [
                4
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "McpServer": {
            "applicationId": [
                584
            ],
            "connectionProviderId": [
                584
            ],
            "createdAt": [
                237
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "label": [
                4
            ],
            "name": [
                4
            ],
            "signInScope": [
                189
            ],
            "tools": [
                387
            ],
            "toolsSyncError": [
                4
            ],
            "toolsSyncedAt": [
                237
            ],
            "updatedAt": [
                237
            ],
            "url": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "McpServerTool": {
            "annotations": [
                358
            ],
            "description": [
                4
            ],
            "inputSchema": [
                358
            ],
            "name": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "MessageCampaignBodyConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "MessageCampaignDetailsConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "MessageCampaignSendBlockerDTO": {
            "code": [
                4
            ],
            "message": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "MessageChannel": {
            "canStartConversation": [
                1
            ],
            "connectedAccount": [
                183
            ],
            "connectedAccountId": [
                584
            ],
            "contactAutoCreationPolicy": [
                392
            ],
            "createdAt": [
                237
            ],
            "displayName": [
                4
            ],
            "excludeGroupEmails": [
                1
            ],
            "excludeNonProfessionalEmails": [
                1
            ],
            "handle": [
                4
            ],
            "id": [
                584
            ],
            "importProgress": [
                2
            ],
            "isContactAutoCreationEnabled": [
                1
            ],
            "isSyncEnabled": [
                1
            ],
            "messageFolderImportPolicy": [
                399
            ],
            "messagingProviderUniversalIdentifier": [
                584
            ],
            "participantHandleFieldUniversalIdentifier": [
                584
            ],
            "pendingGroupEmailsAction": [
                393
            ],
            "syncStage": [
                394
            ],
            "syncStageStartedAt": [
                237
            ],
            "syncStatus": [
                395
            ],
            "syncedAt": [
                237
            ],
            "throttleFailureCount": [
                9
            ],
            "throttleRetryAfter": [
                237
            ],
            "type": [
                396
            ],
            "updatedAt": [
                237
            ],
            "visibility": [
                397
            ],
            "__typename": [
                4
            ]
        },
        "MessageChannelContactAutoCreationPolicy": {},
        "MessageChannelPendingGroupEmailsAction": {},
        "MessageChannelSyncStage": {},
        "MessageChannelSyncStatus": {},
        "MessageChannelType": {},
        "MessageChannelVisibility": {},
        "MessageFolder": {
            "createdAt": [
                237
            ],
            "externalId": [
                4
            ],
            "id": [
                584
            ],
            "isSentFolder": [
                1
            ],
            "isSynced": [
                1
            ],
            "messageChannelId": [
                584
            ],
            "name": [
                4
            ],
            "parentFolderId": [
                4
            ],
            "pendingSyncAction": [
                400
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "MessageFolderImportPolicy": {},
        "MessageFolderPendingSyncAction": {},
        "MessageParticipantRole": {},
        "MessageSuppression": {
            "createdAt": [
                237
            ],
            "emailAddress": [
                4
            ],
            "id": [
                584
            ],
            "reason": [
                404
            ],
            "source": [
                405
            ],
            "unsubscribeTopicId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "MessageSuppressionList": {
            "records": [
                402
            ],
            "totalCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "MessageSuppressionReason": {},
        "MessageSuppressionSource": {},
        "MetadataEvent": {
            "metadataName": [
                4
            ],
            "properties": [
                433
            ],
            "recordId": [
                4
            ],
            "type": [
                407
            ],
            "updatedCollectionHash": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "MetadataEventAction": {},
        "MetadataTranslation": {
            "canonicalValue": [
                4
            ],
            "locale": [
                4
            ],
            "metadataName": [
                4
            ],
            "objectMetadataId": [
                584
            ],
            "property": [
                4
            ],
            "provenance": [
                410
            ],
            "recordId": [
                584
            ],
            "sourceValue": [
                4
            ],
            "value": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "MetadataTranslationOverrideInput": {
            "locale": [
                4
            ],
            "property": [
                4
            ],
            "value": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "MetadataTranslationProvenance": {},
        "MetadataTranslationsInput": {
            "fieldMetadataId": [
                584
            ],
            "locale": [
                4
            ],
            "objectMetadataId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "MinimalMetadata": {
            "collectionHashes": [
                177
            ],
            "objectMetadataItems": [
                413
            ],
            "views": [
                414
            ],
            "__typename": [
                4
            ]
        },
        "MinimalObjectMetadata": {
            "color": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isRemote": [
                1
            ],
            "isSystem": [
                1
            ],
            "labelPlural": [
                4
            ],
            "labelSingular": [
                4
            ],
            "namePlural": [
                4
            ],
            "nameSingular": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "MinimalView": {
            "id": [
                584
            ],
            "key": [
                719
            ],
            "objectMetadataId": [
                584
            ],
            "type": [
                724
            ],
            "__typename": [
                4
            ]
        },
        "ModelFamily": {},
        "Mutation": {
            "activateSkill": [
                545,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "activateWorkspace": [
                733,
                {
                    "data": [
                        3,
                        "ActivateWorkspaceInput!"
                    ]
                }
            ],
            "addAgentChatMessageReaction": [
                26,
                {
                    "emoji": [
                        4,
                        "String!"
                    ],
                    "messageId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "addAgentChatThreadParticipants": [
                584,
                {
                    "input": [
                        5,
                        "AddAgentChatThreadParticipantsInput!"
                    ]
                }
            ],
            "addQueryToEventStream": [
                1,
                {
                    "input": [
                        6,
                        "AddQuerySubscriptionInput!"
                    ]
                }
            ],
            "approveApplicationIframeMediaPermissions": [
                62,
                {
                    "applicationId": [
                        584,
                        "UUID!"
                    ],
                    "approvedIframeMediaPermissions": [
                        341,
                        "[IframeMediaPermissionInput!]!"
                    ]
                }
            ],
            "archiveInboxThread": [
                1,
                {
                    "input": [
                        105,
                        "ArchiveInboxThreadInput!"
                    ]
                }
            ],
            "assignAgentChatThread": [
                1,
                {
                    "assigneeWorkspaceMemberId": [
                        584
                    ],
                    "threadId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "assignRoleToAgent": [
                1,
                {
                    "agentId": [
                        584,
                        "UUID!"
                    ],
                    "roleId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "assignRoleToApiKey": [
                1,
                {
                    "apiKeyId": [
                        584,
                        "UUID!"
                    ],
                    "roleId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "attachRecordToInboxThread": [
                1,
                {
                    "input": [
                        346,
                        "InboxThreadRecordInput!"
                    ]
                }
            ],
            "authorizeApp": [
                111,
                {
                    "clientId": [
                        4,
                        "String!"
                    ],
                    "codeChallenge": [
                        4
                    ],
                    "issuer": [
                        4
                    ],
                    "redirectUrl": [
                        4,
                        "String!"
                    ],
                    "resource": [
                        4
                    ],
                    "scope": [
                        4
                    ],
                    "state": [
                        4
                    ]
                }
            ],
            "cancelMessageCampaign": [
                161,
                {
                    "input": [
                        160,
                        "CancelMessageCampaignInput!"
                    ]
                }
            ],
            "cancelSwitchBillingInterval": [
                146
            ],
            "cancelSwitchBillingPlan": [
                146
            ],
            "cancelSwitchResourceCreditPrice": [
                146
            ],
            "checkCustomDomainValidRecords": [
                258
            ],
            "checkPublicDomainValidRecords": [
                258,
                {
                    "domain": [
                        4,
                        "String!"
                    ]
                }
            ],
            "checkoutSession": [
                139,
                {
                    "plan": [
                        133,
                        "BillingPlanKey!"
                    ],
                    "recurringInterval": [
                        553,
                        "SubscriptionInterval!"
                    ],
                    "requirePaymentMethod": [
                        1,
                        "Boolean!"
                    ],
                    "successUrlPath": [
                        4
                    ]
                }
            ],
            "claimApplicationRegistrationOwnership": [
                96,
                {
                    "applicationRegistrationId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "completeAppTarballUpload": [
                96,
                {
                    "fileId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "completeApplicationFileUploads": [
                181,
                {
                    "applicationUniversalIdentifier": [
                        4,
                        "String!"
                    ],
                    "fileIds": [
                        584,
                        "[UUID!]!"
                    ]
                }
            ],
            "completeFileUpload": [
                313,
                {
                    "fileId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "completeNewWorkspaceLogoUpload": [
                313,
                {
                    "fileId": [
                        4,
                        "String!"
                    ],
                    "workspaceId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "completeWorkspaceLogoUpload": [
                313,
                {
                    "fileId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "completeWorkspaceMemberProfilePictureUpload": [
                313,
                {
                    "fileId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "connectApplicationWithApiKey": [
                584,
                {
                    "input": [
                        182,
                        "ConnectApplicationWithApiKeyInput!"
                    ]
                }
            ],
            "createAgentChatChannel": [
                8,
                {
                    "input": [
                        190,
                        "CreateAgentChatChannelInput!"
                    ]
                }
            ],
            "createApiKey": [
                52,
                {
                    "input": [
                        192,
                        "CreateApiKeyInput!"
                    ]
                }
            ],
            "createAppMessageChannel": [
                391,
                {
                    "input": [
                        193,
                        "CreateAppMessageChannelInput!"
                    ]
                }
            ],
            "createApplicationFileUploads": [
                194,
                {
                    "applicationUniversalIdentifier": [
                        4,
                        "String!"
                    ],
                    "files": [
                        83,
                        "[ApplicationFileUploadRequestInput!]!"
                    ]
                }
            ],
            "createApplicationRegistration": [
                195,
                {
                    "input": [
                        196,
                        "CreateApplicationRegistrationInput!"
                    ]
                }
            ],
            "createApprovedAccessDomain": [
                104,
                {
                    "input": [
                        197,
                        "CreateApprovedAccessDomainInput!"
                    ]
                }
            ],
            "createBillingPaymentMethodSetupIntent": [
                131
            ],
            "createCalendarEvent": [
                199,
                {
                    "input": [
                        198,
                        "CreateCalendarEventInput!"
                    ]
                }
            ],
            "createChatThread": [
                19,
                {
                    "channelId": [
                        584
                    ]
                }
            ],
            "createCommandMenuItem": [
                178,
                {
                    "input": [
                        200,
                        "CreateCommandMenuItemInput!"
                    ]
                }
            ],
            "createDevelopmentApplication": [
                256,
                {
                    "name": [
                        4,
                        "String!"
                    ],
                    "universalIdentifier": [
                        4,
                        "String!"
                    ]
                }
            ],
            "createEmailGroupChannel": [
                202,
                {
                    "input": [
                        201,
                        "CreateEmailGroupChannelInput!"
                    ]
                }
            ],
            "createEmailingDomain": [
                267,
                {
                    "input": [
                        203,
                        "CreateEmailingDomainInput!"
                    ]
                }
            ],
            "createFileUpload": [
                312,
                {
                    "fieldMetadataId": [
                        4
                    ],
                    "fieldMetadataUniversalIdentifier": [
                        4
                    ],
                    "fileFolder": [
                        311,
                        "FileFolder!"
                    ],
                    "filename": [
                        4,
                        "String!"
                    ],
                    "size": [
                        9,
                        "Float!"
                    ]
                }
            ],
            "createFrontComponent": [
                318,
                {
                    "input": [
                        205,
                        "CreateFrontComponentInput!"
                    ]
                }
            ],
            "createManyNavigationMenuItems": [
                418,
                {
                    "inputs": [
                        211,
                        "[CreateNavigationMenuItemInput!]!"
                    ]
                }
            ],
            "createManyViewFieldGroups": [
                705,
                {
                    "inputs": [
                        226,
                        "[CreateViewFieldGroupInput!]!"
                    ]
                }
            ],
            "createManyViewFields": [
                704,
                {
                    "inputs": [
                        227,
                        "[CreateViewFieldInput!]!"
                    ]
                }
            ],
            "createManyViewGroups": [
                718,
                {
                    "inputs": [
                        230,
                        "[CreateViewGroupInput!]!"
                    ]
                }
            ],
            "createMcpServer": [
                386,
                {
                    "input": [
                        209,
                        "CreateMcpServerInput!"
                    ]
                }
            ],
            "createMessageSuppression": [
                402,
                {
                    "input": [
                        210,
                        "CreateMessageSuppressionInput!"
                    ]
                }
            ],
            "createNavigationMenuItem": [
                418,
                {
                    "input": [
                        211,
                        "CreateNavigationMenuItemInput!"
                    ]
                }
            ],
            "createNewWorkspaceLogoUpload": [
                312,
                {
                    "filename": [
                        4,
                        "String!"
                    ],
                    "size": [
                        9,
                        "Float!"
                    ],
                    "workspaceId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "createOIDCIdentityProvider": [
                542,
                {
                    "input": [
                        540,
                        "SetupOIDCSsoInput!"
                    ]
                }
            ],
            "createObjectEvent": [
                49,
                {
                    "event": [
                        4,
                        "String!"
                    ],
                    "objectMetadataId": [
                        584,
                        "UUID!"
                    ],
                    "properties": [
                        358
                    ],
                    "recordId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "createOneAgent": [
                7,
                {
                    "input": [
                        191,
                        "CreateAgentInput!"
                    ]
                }
            ],
            "createOneField": [
                297,
                {
                    "input": [
                        213,
                        "CreateOneFieldMetadataInput!"
                    ]
                }
            ],
            "createOneIndex": [
                347,
                {
                    "input": [
                        214,
                        "CreateOneIndexInput!"
                    ]
                }
            ],
            "createOneLogicFunction": [
                371,
                {
                    "input": [
                        208,
                        "CreateLogicFunctionFromSourceInput!"
                    ]
                }
            ],
            "createOneObject": [
                421,
                {
                    "input": [
                        215,
                        "CreateOneObjectInput!"
                    ]
                }
            ],
            "createOneRole": [
                495,
                {
                    "createRoleInput": [
                        221,
                        "CreateRoleInput!"
                    ]
                }
            ],
            "createPageLayout": [
                442,
                {
                    "input": [
                        216,
                        "CreatePageLayoutInput!"
                    ]
                }
            ],
            "createPageLayoutTab": [
                443,
                {
                    "input": [
                        217,
                        "CreatePageLayoutTabInput!"
                    ]
                }
            ],
            "createPageLayoutWidget": [
                446,
                {
                    "input": [
                        218,
                        "CreatePageLayoutWidgetInput!"
                    ]
                }
            ],
            "createPublicDomain": [
                466,
                {
                    "applicationId": [
                        4,
                        "String!"
                    ],
                    "domain": [
                        4,
                        "String!"
                    ]
                }
            ],
            "createRelatedRecordPath": [
                487,
                {
                    "input": [
                        220,
                        "CreateRelatedRecordPathInput!"
                    ]
                }
            ],
            "createSAMLIdentityProvider": [
                542,
                {
                    "input": [
                        541,
                        "SetupSAMLSsoInput!"
                    ]
                }
            ],
            "createSkill": [
                545,
                {
                    "input": [
                        222,
                        "CreateSkillInput!"
                    ]
                }
            ],
            "createSubscriptionPaymentIntent": [
                131,
                {
                    "idempotencyKey": [
                        4,
                        "String!"
                    ],
                    "plan": [
                        133,
                        "BillingPlanKey!"
                    ],
                    "recurringInterval": [
                        553,
                        "SubscriptionInterval!"
                    ],
                    "requirePaymentMethod": [
                        1,
                        "Boolean!"
                    ],
                    "successUrlPath": [
                        4
                    ]
                }
            ],
            "createUnsubscribeTopic": [
                587,
                {
                    "input": [
                        223,
                        "CreateUnsubscribeTopicInput!"
                    ]
                }
            ],
            "createUsageLimit": [
                676,
                {
                    "input": [
                        224,
                        "CreateUsageLimitInput!"
                    ]
                }
            ],
            "createValidationRule": [
                696,
                {
                    "input": [
                        225,
                        "CreateValidationRuleInput!"
                    ]
                }
            ],
            "createView": [
                701,
                {
                    "input": [
                        231,
                        "CreateViewInput!"
                    ]
                }
            ],
            "createViewField": [
                704,
                {
                    "input": [
                        227,
                        "CreateViewFieldInput!"
                    ]
                }
            ],
            "createViewFieldGroup": [
                705,
                {
                    "input": [
                        226,
                        "CreateViewFieldGroupInput!"
                    ]
                }
            ],
            "createViewFilter": [
                714,
                {
                    "input": [
                        229,
                        "CreateViewFilterInput!"
                    ]
                }
            ],
            "createViewFilterGroup": [
                715,
                {
                    "input": [
                        228,
                        "CreateViewFilterGroupInput!"
                    ]
                }
            ],
            "createViewGroup": [
                718,
                {
                    "input": [
                        230,
                        "CreateViewGroupInput!"
                    ]
                }
            ],
            "createViewSort": [
                722,
                {
                    "input": [
                        232,
                        "CreateViewSortInput!"
                    ]
                }
            ],
            "createWebhook": [
                725,
                {
                    "input": [
                        233,
                        "CreateWebhookInput!"
                    ]
                }
            ],
            "deactivateSkill": [
                545,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteAgentChatChannel": [
                1,
                {
                    "channelId": [
                        584,
                        "UUID!"
                    ],
                    "destinationChannelId": [
                        584
                    ]
                }
            ],
            "deleteAiSystemPromptOverride": [
                1,
                {
                    "sectionKey": [
                        4,
                        "String!"
                    ]
                }
            ],
            "deleteAppKeyValue": [
                1,
                {
                    "key": [
                        4,
                        "String!"
                    ],
                    "scope": [
                        57
                    ]
                }
            ],
            "deleteAppMessageChannel": [
                391,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteApplicationRegistration": [
                1,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "deleteApprovedAccessDomain": [
                1,
                {
                    "input": [
                        238,
                        "DeleteApprovedAccessDomainInput!"
                    ]
                }
            ],
            "deleteCommandMenuItem": [
                178,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteConnectedAccount": [
                183,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteCurrentWorkspace": [
                733
            ],
            "deleteEmailGroupChannel": [
                391,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteEmailingDomain": [
                1,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "deleteFrontComponent": [
                318,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteManyNavigationMenuItems": [
                418,
                {
                    "ids": [
                        584,
                        "[UUID!]!"
                    ]
                }
            ],
            "deleteMcpServer": [
                386,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteMessageSuppression": [
                1,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteNavigationMenuItem": [
                418,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteOneAgent": [
                7,
                {
                    "input": [
                        23,
                        "AgentIdInput!"
                    ]
                }
            ],
            "deleteOneField": [
                297,
                {
                    "input": [
                        239,
                        "DeleteOneFieldInput!"
                    ]
                }
            ],
            "deleteOneIndex": [
                347,
                {
                    "input": [
                        240,
                        "DeleteOneIndexInput!"
                    ]
                }
            ],
            "deleteOneLogicFunction": [
                371,
                {
                    "input": [
                        375,
                        "LogicFunctionIdInput!"
                    ]
                }
            ],
            "deleteOneObject": [
                421,
                {
                    "input": [
                        241,
                        "DeleteOneObjectInput!"
                    ]
                }
            ],
            "deleteOneRole": [
                4,
                {
                    "roleId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deletePublicDomain": [
                1,
                {
                    "domain": [
                        4,
                        "String!"
                    ]
                }
            ],
            "deleteQueuedChatMessage": [
                1,
                {
                    "messageId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteRelatedRecordPath": [
                487,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteSSOIdentityProvider": [
                242,
                {
                    "input": [
                        243,
                        "DeleteSsoInput!"
                    ]
                }
            ],
            "deleteSkill": [
                545,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteTwoFactorAuthenticationMethod": [
                244,
                {
                    "twoFactorAuthenticationMethodId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteUnsubscribeTopic": [
                1,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "deleteUsageLimit": [
                1,
                {
                    "usageLimitId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteUser": [
                689
            ],
            "deleteUserFromWorkspace": [
                693,
                {
                    "workspaceMemberIdToDelete": [
                        4,
                        "String!"
                    ]
                }
            ],
            "deleteValidationRule": [
                696,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteView": [
                1,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "deleteViewField": [
                704,
                {
                    "input": [
                        246,
                        "DeleteViewFieldInput!"
                    ]
                }
            ],
            "deleteViewFieldGroup": [
                705,
                {
                    "input": [
                        245,
                        "DeleteViewFieldGroupInput!"
                    ]
                }
            ],
            "deleteViewFilter": [
                714,
                {
                    "input": [
                        247,
                        "DeleteViewFilterInput!"
                    ]
                }
            ],
            "deleteViewFilterGroup": [
                1,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "deleteViewGroup": [
                718,
                {
                    "input": [
                        248,
                        "DeleteViewGroupInput!"
                    ]
                }
            ],
            "deleteViewSort": [
                1,
                {
                    "input": [
                        249,
                        "DeleteViewSortInput!"
                    ]
                }
            ],
            "deleteWebhook": [
                725,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "deleteWorkspaceInvitation": [
                4,
                {
                    "appTokenId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "destroyPageLayout": [
                1,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "destroyPageLayoutTab": [
                1,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "destroyPageLayoutWidget": [
                1,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "destroyView": [
                1,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "destroyViewField": [
                704,
                {
                    "input": [
                        252,
                        "DestroyViewFieldInput!"
                    ]
                }
            ],
            "destroyViewFieldGroup": [
                705,
                {
                    "input": [
                        251,
                        "DestroyViewFieldGroupInput!"
                    ]
                }
            ],
            "destroyViewFilter": [
                714,
                {
                    "input": [
                        253,
                        "DestroyViewFilterInput!"
                    ]
                }
            ],
            "destroyViewFilterGroup": [
                1,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "destroyViewGroup": [
                718,
                {
                    "input": [
                        254,
                        "DestroyViewGroupInput!"
                    ]
                }
            ],
            "destroyViewSort": [
                1,
                {
                    "input": [
                        255,
                        "DestroyViewSortInput!"
                    ]
                }
            ],
            "detachRecordFromInboxThread": [
                1,
                {
                    "input": [
                        346,
                        "InboxThreadRecordInput!"
                    ]
                }
            ],
            "disconnectConnectedAccount": [
                183,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "duplicateDashboard": [
                259,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "duplicateMessageList": [
                260,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "editSSOIdentityProvider": [
                261,
                {
                    "input": [
                        262,
                        "EditSsoInput!"
                    ]
                }
            ],
            "emailPasswordResetLink": [
                265,
                {
                    "captchaToken": [
                        4
                    ],
                    "email": [
                        4,
                        "String!"
                    ],
                    "workspaceId": [
                        584
                    ]
                }
            ],
            "emitAppEvent": [
                272,
                {
                    "input": [
                        271,
                        "EmitAppEventInput!"
                    ]
                }
            ],
            "endSubscriptionTrialPeriod": [
                126
            ],
            "enqueueJob": [
                276,
                {
                    "input": [
                        274,
                        "EnqueueJobInput!"
                    ]
                }
            ],
            "enqueueJobs": [
                279,
                {
                    "input": [
                        277,
                        "EnqueueJobsInput!"
                    ]
                }
            ],
            "enrichWorkspaceCompany": [
                737
            ],
            "executeOneLogicFunction": [
                373,
                {
                    "input": [
                        294,
                        "ExecuteOneLogicFunctionInput!"
                    ]
                }
            ],
            "generate": [
                323,
                {
                    "input": [
                        322,
                        "GenerateInput!"
                    ]
                }
            ],
            "generateApiKeyToken": [
                54,
                {
                    "apiKeyId": [
                        584,
                        "UUID!"
                    ],
                    "expiresAt": [
                        4,
                        "String!"
                    ]
                }
            ],
            "generateFrontComponentApplicationTokenPair": [
                101,
                {
                    "applicationId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "generatePlaygroundToken": [
                108
            ],
            "generateTransientToken": [
                565
            ],
            "generateTwoFactorAuthenticationBackupCodes": [
                579,
                {
                    "otp": [
                        4
                    ]
                }
            ],
            "generateTwoFactorAuthenticationRecoveryCode": [
                581,
                {
                    "otp": [
                        4
                    ],
                    "userId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "getAuthTokensFromLoginToken": [
                110,
                {
                    "loginToken": [
                        4,
                        "String!"
                    ],
                    "origin": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getAuthTokensFromOTP": [
                110,
                {
                    "captchaToken": [
                        4
                    ],
                    "loginToken": [
                        4,
                        "String!"
                    ],
                    "origin": [
                        4,
                        "String!"
                    ],
                    "otp": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getAuthTokensFromSSOExchangeToken": [
                110,
                {
                    "ssoExchangeToken": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getAuthTokensFromTwoFactorAuthenticationRecoveryCode": [
                582,
                {
                    "captchaToken": [
                        4
                    ],
                    "loginToken": [
                        4,
                        "String!"
                    ],
                    "origin": [
                        4,
                        "String!"
                    ],
                    "recoveryCode": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getAuthorizationUrlForSSO": [
                325,
                {
                    "input": [
                        326,
                        "GetAuthorizationUrlForSSOInput!"
                    ]
                }
            ],
            "getLoginTokenFromCredentials": [
                378,
                {
                    "captchaToken": [
                        4
                    ],
                    "email": [
                        4,
                        "String!"
                    ],
                    "locale": [
                        4
                    ],
                    "origin": [
                        4,
                        "String!"
                    ],
                    "password": [
                        4,
                        "String!"
                    ],
                    "verifyEmailRedirectPath": [
                        4
                    ]
                }
            ],
            "goBackToPreviousOnboardingStep": [
                438
            ],
            "grantApplicationCapabilities": [
                69,
                {
                    "input": [
                        335,
                        "GrantApplicationCapabilitiesInput!"
                    ]
                }
            ],
            "impersonate": [
                345,
                {
                    "userId": [
                        584,
                        "UUID!"
                    ],
                    "workspaceId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "ingestAppMessages": [
                353,
                {
                    "input": [
                        352,
                        "IngestAppMessagesInput!"
                    ]
                }
            ],
            "initiateOTPProvisioning": [
                355,
                {
                    "loginToken": [
                        4,
                        "String!"
                    ],
                    "origin": [
                        4,
                        "String!"
                    ]
                }
            ],
            "initiateOTPProvisioningForAuthenticatedUser": [
                355
            ],
            "installApplication": [
                62,
                {
                    "universalIdentifier": [
                        4,
                        "String!"
                    ],
                    "version": [
                        4
                    ]
                }
            ],
            "installMarketplaceApp": [
                1,
                {
                    "universalIdentifier": [
                        4,
                        "String!"
                    ],
                    "version": [
                        4
                    ]
                }
            ],
            "markAgentChatThreadAsDoneInChannel": [
                1,
                {
                    "threadId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "markAppChannelThreadAsRead": [
                1,
                {
                    "input": [
                        379,
                        "MarkAppChannelThreadAsReadInput!"
                    ]
                }
            ],
            "moveAgentChatThreadToChannel": [
                1,
                {
                    "channelId": [
                        584
                    ],
                    "threadId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "openDirectMessage": [
                584,
                {
                    "workspaceMemberId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "prepareGettingStartedWorkflow": [
                331,
                {
                    "stepActionKey": [
                        328,
                        "GettingStartedStepActionKey!"
                    ]
                }
            ],
            "refreshEnterpriseValidityToken": [
                1
            ],
            "releaseEnterpriseServerBinding": [
                281
            ],
            "removeAgentChatMessageReaction": [
                26,
                {
                    "emoji": [
                        4,
                        "String!"
                    ],
                    "messageId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "removeQueryFromEventStream": [
                1,
                {
                    "input": [
                        490,
                        "RemoveQueryFromEventStreamInput!"
                    ]
                }
            ],
            "removeRecordShare": [
                482,
                {
                    "principal": [
                        479,
                        "RecordSharePrincipalInput!"
                    ],
                    "target": [
                        486,
                        "RecordTargetInput!"
                    ]
                }
            ],
            "removeRoleFromAgent": [
                1,
                {
                    "agentId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "renewApplicationToken": [
                101,
                {
                    "applicationRefreshToken": [
                        4,
                        "String!"
                    ]
                }
            ],
            "renewToken": [
                110,
                {
                    "appToken": [
                        4,
                        "String!"
                    ]
                }
            ],
            "reopenAgentChatThreadInChannel": [
                1,
                {
                    "threadId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "reportAppConnectionAuthFailure": [
                1,
                {
                    "input": [
                        491,
                        "ReportAppConnectionAuthFailureInput!"
                    ]
                }
            ],
            "resendEmailVerificationToken": [
                492,
                {
                    "affiliatePartnerName": [
                        4
                    ],
                    "email": [
                        4,
                        "String!"
                    ],
                    "origin": [
                        4,
                        "String!"
                    ]
                }
            ],
            "resendWorkspaceInvitation": [
                530,
                {
                    "appTokenId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "resetAiChatAssistantProfile": [
                35
            ],
            "resetCommandMenuItem": [
                178,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "resetPageLayoutTabToDefault": [
                443,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "resetPageLayoutToDefault": [
                442,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "resetPageLayoutWidgetToDefault": [
                446,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "resetTimelineActivityType": [
                560,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "retryChatMessage": [
                522,
                {
                    "modelId": [
                        4
                    ],
                    "threadId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "revokeAllOtherUserSessions": [
                2
            ],
            "revokeApiKey": [
                52,
                {
                    "input": [
                        493,
                        "RevokeApiKeyInput!"
                    ]
                }
            ],
            "revokeApplicationAuthorization": [
                1,
                {
                    "applicationAuthorizationId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "revokeTwoFactorAuthenticationRecoveryCode": [
                1,
                {
                    "userId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "revokeUserSession": [
                1,
                {
                    "userSessionId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "revokeWorkspaceApplicationAuthorization": [
                1,
                {
                    "applicationAuthorizationId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "rotateApplicationRegistrationClientSecret": [
                497,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "runAgent": [
                511,
                {
                    "input": [
                        507,
                        "RunAgentInput!"
                    ]
                }
            ],
            "runApplicationHealthCheck": [
                86,
                {
                    "applicationId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "runMyApplicationHealthCheck": [
                86,
                {
                    "applicationId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "saveImapSmtpCaldavAccount": [
                342,
                {
                    "connectionParameters": [
                        263,
                        "EmailAccountConnectionParameters!"
                    ],
                    "handle": [
                        4,
                        "String!"
                    ],
                    "id": [
                        584
                    ]
                }
            ],
            "sendAppChannelMessage": [
                521,
                {
                    "input": [
                        520,
                        "SendAppChannelMessageInput!"
                    ]
                }
            ],
            "sendChatMessage": [
                522,
                {
                    "browsingContext": [
                        358
                    ],
                    "channelId": [
                        584
                    ],
                    "fileAttachments": [
                        310,
                        "[FileAttachmentInput!]"
                    ],
                    "isAssistantMentioned": [
                        1
                    ],
                    "isAssistantParticipant": [
                        1
                    ],
                    "mentionedWorkspaceMemberIds": [
                        584,
                        "[UUID!]"
                    ],
                    "messageId": [
                        584,
                        "UUID!"
                    ],
                    "modelId": [
                        4
                    ],
                    "recipientWorkspaceMemberIds": [
                        584,
                        "[UUID!]"
                    ],
                    "shouldAssistantReply": [
                        1
                    ],
                    "text": [
                        4,
                        "String!"
                    ],
                    "threadId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "sendEmail": [
                525,
                {
                    "input": [
                        524,
                        "SendEmailInput!"
                    ]
                }
            ],
            "sendInboxMessage": [
                529,
                {
                    "input": [
                        528,
                        "SendInboxMessageInput!"
                    ]
                }
            ],
            "sendInvitations": [
                530,
                {
                    "emails": [
                        4,
                        "[String!]!"
                    ],
                    "roleId": [
                        584
                    ]
                }
            ],
            "sendMessageCampaign": [
                532,
                {
                    "input": [
                        531,
                        "SendMessageCampaignInput!"
                    ]
                }
            ],
            "sendMessageCampaignTest": [
                527,
                {
                    "input": [
                        533,
                        "SendMessageCampaignTestInput!"
                    ]
                }
            ],
            "setAiToolAvailabilities": [
                46,
                {
                    "input": [
                        535,
                        "SetAiToolAvailabilitiesInput!"
                    ]
                }
            ],
            "setAiToolAvailability": [
                46,
                {
                    "input": [
                        536,
                        "SetAiToolAvailabilityInput!"
                    ]
                }
            ],
            "setAppKeyValue": [
                56,
                {
                    "input": [
                        537,
                        "SetAppKeyValueInput!"
                    ]
                }
            ],
            "setApplicationPrimaryPublicDomain": [
                466,
                {
                    "applicationId": [
                        4,
                        "String!"
                    ],
                    "publicDomainId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "setBillingPartnerCode": [
                130,
                {
                    "partnerCode": [
                        4,
                        "String!"
                    ]
                }
            ],
            "setEnterpriseKey": [
                281,
                {
                    "enterpriseKey": [
                        4,
                        "String!"
                    ]
                }
            ],
            "setRecordPrivate": [
                482,
                {
                    "isPrivate": [
                        1,
                        "Boolean!"
                    ],
                    "target": [
                        486,
                        "RecordTargetInput!"
                    ]
                }
            ],
            "setRecordShare": [
                482,
                {
                    "accessLevel": [
                        478,
                        "RecordShareAccessLevel!"
                    ],
                    "principal": [
                        479,
                        "RecordSharePrincipalInput!"
                    ],
                    "target": [
                        486,
                        "RecordTargetInput!"
                    ]
                }
            ],
            "setResourceCreditSubscriptionPrice": [
                146,
                {
                    "priceId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "signIn": [
                115,
                {
                    "captchaToken": [
                        4
                    ],
                    "email": [
                        4,
                        "String!"
                    ],
                    "locale": [
                        4
                    ],
                    "password": [
                        4,
                        "String!"
                    ],
                    "verifyEmailRedirectPath": [
                        4
                    ]
                }
            ],
            "signOut": [
                1,
                {
                    "refreshToken": [
                        4
                    ]
                }
            ],
            "signUp": [
                115,
                {
                    "affiliatePartnerName": [
                        4
                    ],
                    "captchaToken": [
                        4
                    ],
                    "email": [
                        4,
                        "String!"
                    ],
                    "locale": [
                        4
                    ],
                    "password": [
                        4,
                        "String!"
                    ],
                    "verifyEmailRedirectPath": [
                        4
                    ]
                }
            ],
            "signUpInNewWorkspace": [
                543,
                {
                    "input": [
                        544
                    ]
                }
            ],
            "signUpInWorkspace": [
                543,
                {
                    "captchaToken": [
                        4
                    ],
                    "email": [
                        4,
                        "String!"
                    ],
                    "locale": [
                        4
                    ],
                    "password": [
                        4,
                        "String!"
                    ],
                    "verifyEmailRedirectPath": [
                        4
                    ],
                    "workspaceId": [
                        584
                    ],
                    "workspaceInviteHash": [
                        4
                    ],
                    "workspacePersonalInviteToken": [
                        4
                    ]
                }
            ],
            "skipSyncEmailOnboardingStep": [
                439,
                {
                    "isAutoSkipped": [
                        1,
                        "Boolean!"
                    ]
                }
            ],
            "snoozeAgentChatThreadInChannel": [
                1,
                {
                    "snoozedUntil": [
                        237,
                        "DateTime!"
                    ],
                    "threadId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "startAppChannelConversation": [
                521,
                {
                    "input": [
                        547,
                        "StartAppChannelConversationInput!"
                    ]
                }
            ],
            "startChannelSync": [
                164,
                {
                    "connectedAccountId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "startWorkspaceSetupChat": [
                548,
                {
                    "companyContext": [
                        358
                    ],
                    "personContext": [
                        358
                    ]
                }
            ],
            "stopAgentChatStream": [
                1,
                {
                    "threadId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "stopGenerate": [
                1,
                {
                    "input": [
                        549,
                        "StopGenerateInput!"
                    ]
                }
            ],
            "stopImpersonation": [
                550
            ],
            "switchBillingPlan": [
                146,
                {
                    "plan": [
                        133
                    ]
                }
            ],
            "switchSubscriptionInterval": [
                146
            ],
            "syncAppMessageFolders": [
                398,
                {
                    "input": [
                        557,
                        "SyncAppMessageFoldersInput!"
                    ]
                }
            ],
            "syncApplication": [
                748,
                {
                    "dryRun": [
                        1
                    ],
                    "inferDeletionFromMissingEntities": [
                        1
                    ],
                    "manifest": [
                        358,
                        "JSON!"
                    ]
                }
            ],
            "syncMarketplaceCatalog": [
                1
            ],
            "syncMcpServerTools": [
                386,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "trackAnalytics": [
                49,
                {
                    "event": [
                        4
                    ],
                    "name": [
                        4
                    ],
                    "properties": [
                        358
                    ],
                    "type": [
                        50,
                        "AnalyticsType!"
                    ]
                }
            ],
            "transferApplicationRegistrationOwnership": [
                96,
                {
                    "applicationRegistrationId": [
                        4,
                        "String!"
                    ],
                    "targetWorkspaceSubdomain": [
                        4,
                        "String!"
                    ]
                }
            ],
            "triggerAddPeopleToMessageListJob": [
                567,
                {
                    "input": [
                        566,
                        "TriggerAddPeopleToMessageListJobInput!"
                    ]
                }
            ],
            "triggerInstallApplication": [
                571,
                {
                    "input": [
                        568,
                        "TriggerInstallApplicationInput!"
                    ]
                }
            ],
            "triggerInstallApplicationJob": [
                570,
                {
                    "input": [
                        569,
                        "TriggerInstallApplicationJobInput!"
                    ]
                }
            ],
            "triggerUninstallApplication": [
                575,
                {
                    "input": [
                        572,
                        "TriggerUninstallApplicationInput!"
                    ]
                }
            ],
            "triggerUninstallApplicationJob": [
                574,
                {
                    "input": [
                        573,
                        "TriggerUninstallApplicationJobInput!"
                    ]
                }
            ],
            "triggerUpgradeApplication": [
                577,
                {
                    "input": [
                        576,
                        "TriggerUpgradeApplicationInput!"
                    ]
                }
            ],
            "uninstallApplication": [
                1,
                {
                    "universalIdentifier": [
                        4,
                        "String!"
                    ]
                }
            ],
            "updateAgentChatChannel": [
                8,
                {
                    "channelId": [
                        584,
                        "UUID!"
                    ],
                    "input": [
                        589,
                        "UpdateAgentChatChannelInput!"
                    ]
                }
            ],
            "updateAgentChatThreadInboxState": [
                21,
                {
                    "action": [
                        17,
                        "AgentChatInboxAction!"
                    ],
                    "snoozedUntil": [
                        237
                    ],
                    "threadIds": [
                        584,
                        "[UUID!]!"
                    ]
                }
            ],
            "updateApiKey": [
                52,
                {
                    "input": [
                        591,
                        "UpdateApiKeyInput!"
                    ]
                }
            ],
            "updateAppMessageChannel": [
                391,
                {
                    "input": [
                        592,
                        "UpdateAppMessageChannelInput!"
                    ]
                }
            ],
            "updateApplication": [
                62,
                {
                    "id": [
                        584,
                        "UUID!"
                    ],
                    "input": [
                        593,
                        "UpdateApplicationInput!"
                    ]
                }
            ],
            "updateApplicationRegistration": [
                96,
                {
                    "input": [
                        594,
                        "UpdateApplicationRegistrationInput!"
                    ]
                }
            ],
            "updateApplicationRegistrationVariable": [
                100,
                {
                    "input": [
                        596,
                        "UpdateApplicationRegistrationVariableInput!"
                    ]
                }
            ],
            "updateCalendarChannel": [
                148,
                {
                    "input": [
                        598,
                        "UpdateCalendarChannelInput!"
                    ]
                }
            ],
            "updateCommandMenuItem": [
                178,
                {
                    "input": [
                        600,
                        "UpdateCommandMenuItemInput!"
                    ]
                }
            ],
            "updateConnectedAccountScope": [
                183,
                {
                    "id": [
                        584,
                        "UUID!"
                    ],
                    "scope": [
                        184,
                        "ConnectedAccountScope!"
                    ]
                }
            ],
            "updateEmailGroupChannel": [
                391,
                {
                    "input": [
                        601,
                        "UpdateEmailGroupChannelInput!"
                    ]
                }
            ],
            "updateFrontComponent": [
                318,
                {
                    "input": [
                        603,
                        "UpdateFrontComponentInput!"
                    ]
                }
            ],
            "updateGettingStarted": [
                327,
                {
                    "input": [
                        605,
                        "UpdateGettingStartedInput!"
                    ]
                }
            ],
            "updateInboxNotificationSettings": [
                693,
                {
                    "input": [
                        606,
                        "UpdateInboxNotificationSettingsInput!"
                    ]
                }
            ],
            "updateLabPublicFeatureFlag": [
                295,
                {
                    "input": [
                        607,
                        "UpdateLabPublicFeatureFlagInput!"
                    ]
                }
            ],
            "updateManyNavigationMenuItems": [
                418,
                {
                    "inputs": [
                        620,
                        "[UpdateOneNavigationMenuItemInput!]!"
                    ]
                }
            ],
            "updateManyObjects": [
                421,
                {
                    "inputs": [
                        621,
                        "[UpdateOneObjectInput!]!"
                    ]
                }
            ],
            "updateManyViewGroups": [
                718,
                {
                    "inputs": [
                        645,
                        "[UpdateViewGroupInput!]!"
                    ]
                }
            ],
            "updateMcpServer": [
                386,
                {
                    "input": [
                        610,
                        "UpdateMcpServerInput!"
                    ]
                }
            ],
            "updateMessageChannel": [
                391,
                {
                    "input": [
                        612,
                        "UpdateMessageChannelInput!"
                    ]
                }
            ],
            "updateMessageFolder": [
                398,
                {
                    "input": [
                        614,
                        "UpdateMessageFolderInput!"
                    ]
                }
            ],
            "updateMessageFolders": [
                398,
                {
                    "input": [
                        616,
                        "UpdateMessageFoldersInput!"
                    ]
                }
            ],
            "updateMyUserApplicationVariable": [
                1,
                {
                    "applicationUniversalIdentifier": [
                        4,
                        "String!"
                    ],
                    "key": [
                        4,
                        "String!"
                    ],
                    "value": [
                        4,
                        "String!"
                    ]
                }
            ],
            "updateNavigationMenuItem": [
                418,
                {
                    "input": [
                        620,
                        "UpdateOneNavigationMenuItemInput!"
                    ]
                }
            ],
            "updateOneAgent": [
                7,
                {
                    "input": [
                        590,
                        "UpdateAgentInput!"
                    ]
                }
            ],
            "updateOneApplicationVariable": [
                1,
                {
                    "applicationId": [
                        584
                    ],
                    "key": [
                        4,
                        "String!"
                    ],
                    "value": [
                        4,
                        "String!"
                    ]
                }
            ],
            "updateOneField": [
                297,
                {
                    "input": [
                        619,
                        "UpdateOneFieldMetadataInput!"
                    ]
                }
            ],
            "updateOneLogicFunction": [
                1,
                {
                    "input": [
                        608,
                        "UpdateLogicFunctionFromSourceInput!"
                    ]
                }
            ],
            "updateOneObject": [
                421,
                {
                    "input": [
                        621,
                        "UpdateOneObjectInput!"
                    ]
                }
            ],
            "updateOneRole": [
                495,
                {
                    "updateRoleInput": [
                        629,
                        "UpdateRoleInput!"
                    ]
                }
            ],
            "updatePageLayout": [
                442,
                {
                    "id": [
                        4,
                        "String!"
                    ],
                    "input": [
                        622,
                        "UpdatePageLayoutInput!"
                    ]
                }
            ],
            "updatePageLayoutTab": [
                443,
                {
                    "id": [
                        4,
                        "String!"
                    ],
                    "input": [
                        623,
                        "UpdatePageLayoutTabInput!"
                    ]
                }
            ],
            "updatePageLayoutWidget": [
                446,
                {
                    "id": [
                        4,
                        "String!"
                    ],
                    "input": [
                        625,
                        "UpdatePageLayoutWidgetInput!"
                    ]
                }
            ],
            "updatePageLayoutWithTabsAndWidgets": [
                442,
                {
                    "id": [
                        4,
                        "String!"
                    ],
                    "input": [
                        627,
                        "UpdatePageLayoutWithTabsInput!"
                    ]
                }
            ],
            "updatePasswordViaResetToken": [
                356,
                {
                    "newPassword": [
                        4,
                        "String!"
                    ],
                    "passwordResetToken": [
                        4,
                        "String!"
                    ]
                }
            ],
            "updateRelatedRecordPath": [
                487,
                {
                    "input": [
                        628,
                        "UpdateRelatedRecordPathInput!"
                    ]
                }
            ],
            "updateSkill": [
                545,
                {
                    "input": [
                        631,
                        "UpdateSkillInput!"
                    ]
                }
            ],
            "updateTabPresence": [
                1,
                {
                    "input": [
                        632,
                        "UpdateTabPresenceInput!"
                    ]
                }
            ],
            "updateTimelineActivityType": [
                560,
                {
                    "input": [
                        633,
                        "UpdateTimelineActivityTypeInput!"
                    ]
                }
            ],
            "updateUnsubscribeTopic": [
                587,
                {
                    "input": [
                        634,
                        "UpdateUnsubscribeTopicInput!"
                    ]
                }
            ],
            "updateUsageLimit": [
                676,
                {
                    "input": [
                        635,
                        "UpdateUsageLimitInput!"
                    ]
                }
            ],
            "updateUserCreditsFallback": [
                125,
                {
                    "userCreditsFallback": [
                        691,
                        "UserCreditsFallback!"
                    ]
                }
            ],
            "updateUserEmail": [
                1,
                {
                    "newEmail": [
                        4,
                        "String!"
                    ],
                    "verifyEmailRedirectPath": [
                        4
                    ]
                }
            ],
            "updateValidationRule": [
                696,
                {
                    "input": [
                        636,
                        "UpdateValidationRuleInput!"
                    ]
                }
            ],
            "updateView": [
                701,
                {
                    "id": [
                        4,
                        "String!"
                    ],
                    "input": [
                        647,
                        "UpdateViewInput!"
                    ]
                }
            ],
            "updateViewField": [
                704,
                {
                    "input": [
                        640,
                        "UpdateViewFieldInput!"
                    ]
                }
            ],
            "updateViewFieldGroup": [
                705,
                {
                    "input": [
                        638,
                        "UpdateViewFieldGroupInput!"
                    ]
                }
            ],
            "updateViewFilter": [
                714,
                {
                    "input": [
                        643,
                        "UpdateViewFilterInput!"
                    ]
                }
            ],
            "updateViewFilterGroup": [
                715,
                {
                    "id": [
                        4,
                        "String!"
                    ],
                    "input": [
                        642,
                        "UpdateViewFilterGroupInput!"
                    ]
                }
            ],
            "updateViewGroup": [
                718,
                {
                    "input": [
                        645,
                        "UpdateViewGroupInput!"
                    ]
                }
            ],
            "updateViewSort": [
                722,
                {
                    "input": [
                        648,
                        "UpdateViewSortInput!"
                    ]
                }
            ],
            "updateWebhook": [
                725,
                {
                    "input": [
                        650,
                        "UpdateWebhookInput!"
                    ]
                }
            ],
            "updateWorkspace": [
                733,
                {
                    "data": [
                        654,
                        "UpdateWorkspaceInput!"
                    ]
                }
            ],
            "updateWorkspaceAllowedEmbeddingOrigins": [
                733,
                {
                    "data": [
                        652,
                        "UpdateWorkspaceAllowedEmbeddingOriginsInput!"
                    ]
                }
            ],
            "updateWorkspaceIframeMediaPermissions": [
                733,
                {
                    "data": [
                        653,
                        "UpdateWorkspaceIframeMediaPermissionsInput!"
                    ]
                }
            ],
            "updateWorkspaceMemberRole": [
                743,
                {
                    "roleId": [
                        584,
                        "UUID!"
                    ],
                    "workspaceMemberId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "updateWorkspaceMemberSettings": [
                1,
                {
                    "input": [
                        655,
                        "UpdateWorkspaceMemberSettingsInput!"
                    ]
                }
            ],
            "uploadAppTarball": [
                96,
                {
                    "file": [
                        656,
                        "Upload!"
                    ],
                    "universalIdentifier": [
                        4
                    ]
                }
            ],
            "uploadApplicationFile": [
                309,
                {
                    "applicationUniversalIdentifier": [
                        4,
                        "String!"
                    ],
                    "file": [
                        656,
                        "Upload!"
                    ],
                    "fileFolder": [
                        311,
                        "FileFolder!"
                    ],
                    "filePath": [
                        4,
                        "String!"
                    ]
                }
            ],
            "uploadFilesFieldFileByUniversalIdentifier": [
                313,
                {
                    "fieldMetadataUniversalIdentifier": [
                        4,
                        "String!"
                    ],
                    "file": [
                        656,
                        "Upload!"
                    ]
                }
            ],
            "uploadNewWorkspaceLogo": [
                313,
                {
                    "file": [
                        656,
                        "Upload!"
                    ],
                    "workspaceId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "uploadWorkspaceLogo": [
                313,
                {
                    "file": [
                        656,
                        "Upload!"
                    ]
                }
            ],
            "uploadWorkspaceMemberProfilePicture": [
                313,
                {
                    "file": [
                        656,
                        "Upload!"
                    ]
                }
            ],
            "upsertAiSystemPromptOverride": [
                1,
                {
                    "input": [
                        657,
                        "UpsertAiSystemPromptOverrideInput!"
                    ]
                }
            ],
            "upsertFieldPermissions": [
                304,
                {
                    "upsertFieldPermissionsInput": [
                        658,
                        "UpsertFieldPermissionsInput!"
                    ]
                }
            ],
            "upsertFieldsWidget": [
                701,
                {
                    "input": [
                        661,
                        "UpsertFieldsWidgetInput!"
                    ]
                }
            ],
            "upsertObjectPermissions": [
                429,
                {
                    "upsertObjectPermissionsInput": [
                        662,
                        "UpsertObjectPermissionsInput!"
                    ]
                }
            ],
            "upsertPermissionFlags": [
                496,
                {
                    "upsertPermissionFlagsInput": [
                        663,
                        "UpsertPermissionFlagsInput!"
                    ]
                }
            ],
            "upsertRowLevelPermissionRules": [
                665,
                {
                    "input": [
                        664,
                        "UpsertRowLevelPermissionRulesInput!"
                    ]
                }
            ],
            "upsertViewWidget": [
                701,
                {
                    "input": [
                        666,
                        "UpsertViewWidgetInput!"
                    ]
                }
            ],
            "upsertWebPushSubscription": [
                1,
                {
                    "input": [
                        672,
                        "UpsertWebPushSubscriptionInput!"
                    ]
                }
            ],
            "validateApprovedAccessDomain": [
                104,
                {
                    "input": [
                        694,
                        "ValidateApprovedAccessDomainInput!"
                    ]
                }
            ],
            "verifyEmailAndGetLoginToken": [
                698,
                {
                    "captchaToken": [
                        4
                    ],
                    "email": [
                        4,
                        "String!"
                    ],
                    "emailVerificationToken": [
                        4,
                        "String!"
                    ],
                    "origin": [
                        4,
                        "String!"
                    ]
                }
            ],
            "verifyEmailAndGetWorkspaceAgnosticToken": [
                115,
                {
                    "captchaToken": [
                        4
                    ],
                    "email": [
                        4,
                        "String!"
                    ],
                    "emailVerificationToken": [
                        4,
                        "String!"
                    ]
                }
            ],
            "verifyEmailingDomain": [
                267,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "verifyTwoFactorAuthenticationMethodForAuthenticatedUser": [
                699,
                {
                    "otp": [
                        4,
                        "String!"
                    ]
                }
            ],
            "__typename": [
                4
            ]
        },
        "NativeModelCapabilities": {
            "twitterSearch": [
                1
            ],
            "webSearch": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "NavigationMenuItem": {
            "agentChatChannelId": [
                584
            ],
            "agentId": [
                584
            ],
            "applicationId": [
                584
            ],
            "builtInSectionKey": [
                4
            ],
            "color": [
                4
            ],
            "createdAt": [
                237
            ],
            "folderId": [
                584
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "link": [
                4
            ],
            "name": [
                4
            ],
            "nativePageKey": [
                4
            ],
            "pageLayoutId": [
                584
            ],
            "parentId": [
                584
            ],
            "position": [
                9
            ],
            "targetObjectMetadataId": [
                584
            ],
            "targetRecordId": [
                584
            ],
            "targetRecordIdentifier": [
                475
            ],
            "type": [
                419
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "userWorkspaceId": [
                584
            ],
            "viewId": [
                584
            ],
            "visibleItemLimit": [
                2
            ],
            "workflowId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "NavigationMenuItemType": {},
        "NotesConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "Object": {
            "applicationId": [
                584
            ],
            "color": [
                4
            ],
            "createdAt": [
                237
            ],
            "description": [
                4
            ],
            "disabledObjectPermissionActions": [
                4
            ],
            "duplicateCriteria": [
                4
            ],
            "fields": [
                424,
                {
                    "filter": [
                        302,
                        "FieldFilter!"
                    ],
                    "paging": [
                        235,
                        "CursorPaging!"
                    ]
                }
            ],
            "fieldsList": [
                297
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "imageIdentifierFieldMetadataId": [
                584
            ],
            "indexMetadataList": [
                347
            ],
            "indexMetadatas": [
                426,
                {
                    "filter": [
                        350,
                        "IndexFilter!"
                    ],
                    "paging": [
                        235,
                        "CursorPaging!"
                    ]
                }
            ],
            "isActive": [
                1
            ],
            "isAuditLogged": [
                1
            ],
            "isLabelSyncedWithName": [
                1
            ],
            "isRemote": [
                1
            ],
            "isSearchable": [
                1
            ],
            "isSystem": [
                1
            ],
            "isUICreatable": [
                1
            ],
            "isUIEditable": [
                1
            ],
            "isUIReadOnly": [
                1
            ],
            "labelIdentifierFieldMetadataId": [
                584
            ],
            "labelPlural": [
                4
            ],
            "labelSingular": [
                4
            ],
            "namePlural": [
                4
            ],
            "nameSingular": [
                4
            ],
            "openRecordIn": [
                428
            ],
            "searchFieldMetadataList": [
                517
            ],
            "shortcut": [
                4
            ],
            "universalIdentifier": [
                4
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "ObjectConnection": {
            "edges": [
                423
            ],
            "pageInfo": [
                441
            ],
            "__typename": [
                4
            ]
        },
        "ObjectEdge": {
            "cursor": [
                187
            ],
            "node": [
                421
            ],
            "__typename": [
                4
            ]
        },
        "ObjectFieldsConnection": {
            "edges": [
                301
            ],
            "pageInfo": [
                441
            ],
            "__typename": [
                4
            ]
        },
        "ObjectFilter": {
            "and": [
                425
            ],
            "id": [
                585
            ],
            "isActive": [
                147
            ],
            "isRemote": [
                147
            ],
            "isSearchable": [
                147
            ],
            "isSystem": [
                147
            ],
            "isUICreatable": [
                147
            ],
            "isUIEditable": [
                147
            ],
            "isUIReadOnly": [
                147
            ],
            "or": [
                425
            ],
            "universalIdentifier": [
                585
            ],
            "__typename": [
                4
            ]
        },
        "ObjectIndexMetadatasConnection": {
            "edges": [
                348
            ],
            "pageInfo": [
                441
            ],
            "__typename": [
                4
            ]
        },
        "ObjectMetadataCommandMenuItemPayload": {
            "objectMetadataItemId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ObjectOpenRecordIn": {},
        "ObjectPermission": {
            "canDestroyObjectRecords": [
                1
            ],
            "canReadObjectRecords": [
                1
            ],
            "canSoftDeleteObjectRecords": [
                1
            ],
            "canUpdateObjectRecords": [
                1
            ],
            "objectMetadataId": [
                584
            ],
            "restrictedFields": [
                358
            ],
            "rowLevelPermissionPredicateGroups": [
                499
            ],
            "rowLevelPermissionPredicates": [
                498
            ],
            "uneditableFields": [
                584
            ],
            "unreadableFields": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ObjectPermissionInput": {
            "canDestroyObjectRecords": [
                1
            ],
            "canReadObjectRecords": [
                1
            ],
            "canSoftDeleteObjectRecords": [
                1
            ],
            "canUpdateObjectRecords": [
                1
            ],
            "objectMetadataId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ObjectRecordCount": {
            "objectNamePlural": [
                4
            ],
            "totalCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "ObjectRecordEvent": {
            "action": [
                236
            ],
            "objectNameSingular": [
                4
            ],
            "properties": [
                433
            ],
            "recordId": [
                4
            ],
            "userId": [
                4
            ],
            "workspaceMemberId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ObjectRecordEventProperties": {
            "after": [
                358
            ],
            "before": [
                358
            ],
            "diff": [
                358
            ],
            "updatedFields": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ObjectRecordEventWithQueryIds": {
            "objectRecordEvent": [
                432
            ],
            "queryIds": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ObjectRecordGroupByDateGranularity": {},
        "ObjectRecordsPermissions": {
            "canCreateAllRecords": [
                1
            ],
            "canDestroyAllRecords": [
                1
            ],
            "canReadAllRecords": [
                1
            ],
            "canReadSomeRecords": [
                1
            ],
            "canSoftDeleteAllRecords": [
                1
            ],
            "canUpdateAllRecords": [
                1
            ],
            "objectMetadataId": [
                584
            ],
            "restrictedFields": [
                358
            ],
            "rowLevelRecordsPermissions": [
                506
            ],
            "uneditableFields": [
                584
            ],
            "unreadableFields": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "OnboardingStatus": {},
        "OnboardingStepNavigation": {
            "onboardingStatus": [
                437
            ],
            "previousOnboardingStatus": [
                437
            ],
            "__typename": [
                4
            ]
        },
        "OnboardingStepSuccess": {
            "success": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "OpenRecordIn": {},
        "PageInfo": {
            "endCursor": [
                187
            ],
            "hasNextPage": [
                1
            ],
            "hasPreviousPage": [
                1
            ],
            "startCursor": [
                187
            ],
            "__typename": [
                4
            ]
        },
        "PageLayout": {
            "applicationId": [
                584
            ],
            "createdAt": [
                237
            ],
            "defaultTabToFocusOnMobileAndSidePanelId": [
                584
            ],
            "deletedAt": [
                237
            ],
            "id": [
                584
            ],
            "isFirstTabPinned": [
                1
            ],
            "isSystemSideEffect": [
                1
            ],
            "name": [
                4
            ],
            "objectMetadataId": [
                584
            ],
            "tabs": [
                443
            ],
            "type": [
                445
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "PageLayoutTab": {
            "applicationId": [
                584
            ],
            "createdAt": [
                237
            ],
            "deletedAt": [
                237
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isOverridden": [
                1
            ],
            "isSystemSideEffect": [
                1
            ],
            "layoutMode": [
                444
            ],
            "pageLayoutId": [
                584
            ],
            "position": [
                9
            ],
            "title": [
                4
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "widgets": [
                446
            ],
            "__typename": [
                4
            ]
        },
        "PageLayoutTabLayoutMode": {},
        "PageLayoutType": {},
        "PageLayoutWidget": {
            "applicationGrantedIframeMediaPermissions": [
                340
            ],
            "applicationId": [
                584
            ],
            "applicationName": [
                4
            ],
            "conditionalAvailability": [
                358
            ],
            "conditionalAvailabilityExpression": [
                4
            ],
            "conditionalDisplay": [
                358
            ],
            "configuration": [
                726
            ],
            "createdAt": [
                237
            ],
            "deletedAt": [
                237
            ],
            "gridPosition": [
                337
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isOverridden": [
                1
            ],
            "isSystemSideEffect": [
                1
            ],
            "objectMetadataId": [
                584
            ],
            "pageLayoutTabId": [
                584
            ],
            "position": [
                449
            ],
            "title": [
                4
            ],
            "type": [
                728
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "PageLayoutWidgetCanvasPosition": {
            "layoutMode": [
                444
            ],
            "__typename": [
                4
            ]
        },
        "PageLayoutWidgetGridPosition": {
            "column": [
                2
            ],
            "columnSpan": [
                2
            ],
            "layoutMode": [
                444
            ],
            "row": [
                2
            ],
            "rowSpan": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "PageLayoutWidgetPosition": {
            "on_PageLayoutWidgetCanvasPosition": [
                447
            ],
            "on_PageLayoutWidgetGridPosition": [
                448
            ],
            "on_PageLayoutWidgetVerticalListPosition": [
                451
            ],
            "__typename": [
                4
            ]
        },
        "PageLayoutWidgetVerticalListHeightBehavior": {},
        "PageLayoutWidgetVerticalListPosition": {
            "heightBehavior": [
                450
            ],
            "index": [
                2
            ],
            "layoutMode": [
                444
            ],
            "__typename": [
                4
            ]
        },
        "PathCommandMenuItemPayload": {
            "path": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "PermissionFlag": {
            "applicationId": [
                584
            ],
            "createdAt": [
                237
            ],
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "key": [
                4
            ],
            "label": [
                4
            ],
            "permissionType": [
                4
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "PermissionFlagType": {},
        "PieChartConfiguration": {
            "aggregateFieldMetadataId": [
                584
            ],
            "aggregateOperation": [
                33
            ],
            "color": [
                4
            ],
            "configurationType": [
                727
            ],
            "dateGranularity": [
                435
            ],
            "description": [
                4
            ],
            "displayDataLabel": [
                1
            ],
            "displayLegend": [
                1
            ],
            "filter": [
                358
            ],
            "firstDayOfTheWeek": [
                2
            ],
            "groupByFieldMetadataId": [
                584
            ],
            "groupBySubFieldName": [
                4
            ],
            "hideEmptyCategory": [
                1
            ],
            "manualSortOrder": [
                4
            ],
            "numberFormat": [
                165
            ],
            "orderBy": [
                336
            ],
            "showCenterMetric": [
                1
            ],
            "splitMultiValueFields": [
                1
            ],
            "timezone": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "PieChartData": {
            "data": [
                458
            ],
            "formattedToRawLookup": [
                358
            ],
            "hasTooManyGroups": [
                1
            ],
            "showCenterMetric": [
                1
            ],
            "showDataLabels": [
                1
            ],
            "showLegend": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "PieChartDataInput": {
            "configuration": [
                358
            ],
            "objectMetadataId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "PieChartDataItem": {
            "key": [
                4
            ],
            "value": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "PlaceDetailsResult": {
            "city": [
                4
            ],
            "country": [
                4
            ],
            "location": [
                370
            ],
            "postcode": [
                4
            ],
            "state": [
                4
            ],
            "street": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "PreviewMessageCampaignAudienceInput": {
            "listId": [
                4
            ],
            "unsubscribeTopicId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "PreviewMessageCampaignSendInput": {
            "campaignId": [
                4
            ],
            "scheduledAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "PreviewMessageCampaignSendOutputDTO": {
            "audience": [
                159
            ],
            "blockers": [
                390
            ],
            "__typename": [
                4
            ]
        },
        "PublicApplicationRegistration": {
            "id": [
                584
            ],
            "isClaimingVerifiedClientName": [
                1
            ],
            "isVerified": [
                1
            ],
            "logoUrl": [
                4
            ],
            "name": [
                4
            ],
            "oAuthScopes": [
                4
            ],
            "websiteUrl": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "PublicCalendarChannel": {
            "connectedAccount": [
                183
            ],
            "connectedAccountId": [
                584
            ],
            "handle": [
                4
            ],
            "id": [
                584
            ],
            "visibility": [
                152
            ],
            "__typename": [
                4
            ]
        },
        "PublicConnectionParametersOutput": {
            "connectionSecurity": [
                264
            ],
            "host": [
                4
            ],
            "port": [
                9
            ],
            "username": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "PublicDomain": {
            "applicationId": [
                584
            ],
            "createdAt": [
                237
            ],
            "domain": [
                4
            ],
            "id": [
                584
            ],
            "isValidated": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "PublicFeatureFlag": {
            "key": [
                296
            ],
            "metadata": [
                468
            ],
            "__typename": [
                4
            ]
        },
        "PublicFeatureFlagMetadata": {
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "imagePath": [
                4
            ],
            "label": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "PublicImapSmtpCaldavConnectionParameters": {
            "CALDAV": [
                465
            ],
            "IMAP": [
                465
            ],
            "SMTP": [
                465
            ],
            "__typename": [
                4
            ]
        },
        "PublicWorkspaceData": {
            "authBypassProviders": [
                106
            ],
            "authProviders": [
                107
            ],
            "displayName": [
                4
            ],
            "id": [
                584
            ],
            "logo": [
                4
            ],
            "workspaceUrls": [
                752
            ],
            "__typename": [
                4
            ]
        },
        "PublicWorkspaceDataSummary": {
            "displayName": [
                4
            ],
            "id": [
                584
            ],
            "logo": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "Query": {
            "accessGroupPropagationProgress": [
                0
            ],
            "agentChatChannelRoles": [
                11
            ],
            "agentChatChannelSummaries": [
                12
            ],
            "agentChatChannelThreadIds": [
                14,
                {
                    "after": [
                        4
                    ],
                    "assignment": [
                        10
                    ],
                    "channelId": [
                        584,
                        "UUID!"
                    ],
                    "filter": [
                        13
                    ],
                    "first": [
                        2
                    ],
                    "status": [
                        15
                    ]
                }
            ],
            "agentChatChannels": [
                8
            ],
            "agentChatOpenThreadsSummary": [
                18
            ],
            "agentRunInsights": [
                29,
                {
                    "agentId": [
                        584,
                        "UUID!"
                    ],
                    "timeZone": [
                        4,
                        "String!"
                    ]
                }
            ],
            "agentRunSummaries": [
                30
            ],
            "agentRuns": [
                28,
                {
                    "agentId": [
                        584,
                        "UUID!"
                    ],
                    "limit": [
                        2,
                        "Int!"
                    ]
                }
            ],
            "aiChatUsage": [
                37
            ],
            "aiChatUserCreditsUsage": [
                38
            ],
            "aiSystemPromptOverrideSections": [
                43
            ],
            "aiToolAvailabilities": [
                46
            ],
            "aiToolAvailabilityLimits": [
                47
            ],
            "apiKey": [
                52,
                {
                    "input": [
                        324,
                        "GetApiKeyInput!"
                    ]
                }
            ],
            "apiKeys": [
                52
            ],
            "appConnection": [
                55,
                {
                    "id": [
                        20,
                        "ID!"
                    ]
                }
            ],
            "appConnections": [
                55,
                {
                    "filter": [
                        367
                    ]
                }
            ],
            "appKeyValue": [
                56,
                {
                    "key": [
                        4,
                        "String!"
                    ],
                    "scope": [
                        57
                    ]
                }
            ],
            "appMessageChannels": [
                391,
                {
                    "filter": [
                        368
                    ]
                }
            ],
            "appMessageFolders": [
                398,
                {
                    "filter": [
                        369
                    ]
                }
            ],
            "applicationConnectedAccounts": [
                70,
                {
                    "applicationId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "applicationConnectionProviders": [
                72,
                {
                    "applicationId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "applicationCoreGraphqlSchema": [
                4,
                {
                    "applicationUniversalIdentifier": [
                        4,
                        "String!"
                    ]
                }
            ],
            "applicationRegistrationTarballUrl": [
                4,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "applicationSdkClientChecksums": [
                516,
                {
                    "applicationId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "barChartData": [
                118,
                {
                    "input": [
                        119,
                        "BarChartDataInput!"
                    ]
                }
            ],
            "billingPartnerCode": [
                130
            ],
            "billingPlans": [
                132
            ],
            "billingPortalSession": [
                139,
                {
                    "forPaymentMethodUpdate": [
                        1
                    ],
                    "returnUrlPath": [
                        4
                    ]
                }
            ],
            "calendarChannels": [
                464
            ],
            "callRecordingIdForCalendarEvent": [
                584,
                {
                    "calendarEventId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "chatMessages": [
                24,
                {
                    "agentUniversalIdentifier": [
                        584
                    ],
                    "threadId": [
                        584
                    ],
                    "threadKey": [
                        4
                    ]
                }
            ],
            "chatStreamCatchupChunks": [
                167,
                {
                    "agentUniversalIdentifier": [
                        584
                    ],
                    "threadId": [
                        584
                    ],
                    "threadKey": [
                        4
                    ]
                }
            ],
            "chatThread": [
                19,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "checkUserExists": [
                170,
                {
                    "captchaToken": [
                        4
                    ],
                    "email": [
                        4,
                        "String!"
                    ]
                }
            ],
            "checkWorkspaceInviteHashIsValid": [
                742,
                {
                    "inviteHash": [
                        4,
                        "String!"
                    ]
                }
            ],
            "checkWorkspaceSubdomainAvailability": [
                551,
                {
                    "subdomain": [
                        4,
                        "String!"
                    ]
                }
            ],
            "commandMenuItem": [
                178,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "commandMenuItems": [
                178
            ],
            "connectionChecks": [
                186,
                {
                    "connectionProviderId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "currentUser": [
                689
            ],
            "currentUserApplicationAuthorizations": [
                63
            ],
            "currentUserSessions": [
                692
            ],
            "currentWorkspace": [
                733
            ],
            "enterpriseCheckoutSession": [
                4,
                {
                    "billingInterval": [
                        4
                    ]
                }
            ],
            "enterprisePortalSession": [
                4,
                {
                    "returnUrlPath": [
                        4
                    ]
                }
            ],
            "enterpriseSubscriptionStatus": [
                282
            ],
            "eventLogs": [
                289,
                {
                    "input": [
                        288,
                        "EventLogQueryInput!"
                    ]
                }
            ],
            "exportApplication": [
                76,
                {
                    "shouldIncludeDependencies": [
                        1
                    ],
                    "shouldIncludeLogicFunctionSources": [
                        1
                    ],
                    "shouldIncludePublicAssets": [
                        1
                    ],
                    "shouldIncludeSourceDependencies": [
                        1
                    ],
                    "shouldIncludeSourceFiles": [
                        1
                    ],
                    "universalIdentifier": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "field": [
                297,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "fields": [
                299,
                {
                    "filter": [
                        302,
                        "FieldFilter!"
                    ],
                    "paging": [
                        235,
                        "CursorPaging!"
                    ]
                }
            ],
            "findApplicationPendingDeferredOperationCount": [
                2,
                {
                    "universalIdentifier": [
                        4,
                        "String!"
                    ]
                }
            ],
            "findApplicationRegistrationByClientId": [
                463,
                {
                    "clientId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "findApplicationRegistrationByUniversalIdentifier": [
                96,
                {
                    "universalIdentifier": [
                        4,
                        "String!"
                    ]
                }
            ],
            "findApplicationRegistrationMonitoring": [
                88,
                {
                    "id": [
                        4,
                        "String!"
                    ],
                    "periodEnd": [
                        237
                    ],
                    "periodStart": [
                        237
                    ]
                }
            ],
            "findApplicationRegistrationStats": [
                98,
                {
                    "id": [
                        4,
                        "String!"
                    ],
                    "periodEnd": [
                        237
                    ],
                    "periodStart": [
                        237
                    ]
                }
            ],
            "findApplicationRegistrationVariables": [
                100,
                {
                    "applicationRegistrationId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "findClaimableApplicationRegistration": [
                171,
                {
                    "sourcePackage": [
                        4
                    ],
                    "universalIdentifier": [
                        4
                    ]
                }
            ],
            "findInstallApplicationJobStatus": [
                361,
                {
                    "jobId": [
                        4
                    ],
                    "universalIdentifier": [
                        4,
                        "String!"
                    ]
                }
            ],
            "findManyAgents": [
                7
            ],
            "findManyApplicationRegistrations": [
                96
            ],
            "findManyApplications": [
                62
            ],
            "findManyEventMetadata": [
                292
            ],
            "findManyLogicFunctions": [
                371
            ],
            "findManyMarketplaceApps": [
                380,
                {
                    "universalIdentifiers": [
                        4,
                        "[String!]"
                    ]
                }
            ],
            "findManyPublicDomains": [
                466
            ],
            "findMarketplaceAppDetail": [
                381,
                {
                    "universalIdentifier": [
                        4,
                        "String!"
                    ]
                }
            ],
            "findOneAgent": [
                7,
                {
                    "input": [
                        23,
                        "AgentIdInput!"
                    ]
                }
            ],
            "findOneApplication": [
                62,
                {
                    "id": [
                        584
                    ],
                    "universalIdentifier": [
                        584
                    ]
                }
            ],
            "findOneApplicationRegistration": [
                96,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "findOneLogicFunction": [
                371,
                {
                    "input": [
                        375,
                        "LogicFunctionIdInput!"
                    ]
                }
            ],
            "findUninstallApplicationJobStatus": [
                361,
                {
                    "jobId": [
                        4
                    ],
                    "universalIdentifier": [
                        4,
                        "String!"
                    ]
                }
            ],
            "findUpgradeApplicationJobStatus": [
                361,
                {
                    "jobId": [
                        4
                    ],
                    "universalIdentifier": [
                        4,
                        "String!"
                    ]
                }
            ],
            "findWorkspaceAiStats": [
                735
            ],
            "findWorkspaceFromInviteHash": [
                740,
                {
                    "inviteHash": [
                        4,
                        "String!"
                    ]
                }
            ],
            "findWorkspaceInvitations": [
                741
            ],
            "frontComponent": [
                318,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "frontComponents": [
                318
            ],
            "getAddressDetails": [
                459,
                {
                    "placeId": [
                        4,
                        "String!"
                    ],
                    "token": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getAiSystemPromptPreview": [
                44
            ],
            "getApiKeyRoles": [
                495
            ],
            "getApprovedAccessDomains": [
                104
            ],
            "getAutoCompleteAddress": [
                112,
                {
                    "address": [
                        4,
                        "String!"
                    ],
                    "country": [
                        4
                    ],
                    "isFieldCity": [
                        1
                    ],
                    "token": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getAvailablePackages": [
                358,
                {
                    "input": [
                        375,
                        "LogicFunctionIdInput!"
                    ]
                }
            ],
            "getConnectedImapSmtpCaldavAccount": [
                185,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "getEmailingDomains": [
                267
            ],
            "getInviteSuggestions": [
                357
            ],
            "getJobs": [
                361,
                {
                    "jobIds": [
                        4,
                        "[String!]!"
                    ]
                }
            ],
            "getLogicFunctionSourceCode": [
                4,
                {
                    "input": [
                        375,
                        "LogicFunctionIdInput!"
                    ]
                }
            ],
            "getPageLayout": [
                442,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getPageLayoutTab": [
                443,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getPageLayoutTabs": [
                443,
                {
                    "pageLayoutId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getPageLayoutWidget": [
                446,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getPageLayoutWidgets": [
                446,
                {
                    "pageLayoutTabId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getPageLayouts": [
                442,
                {
                    "objectMetadataId": [
                        4
                    ],
                    "pageLayoutType": [
                        445
                    ]
                }
            ],
            "getPermissionFlags": [
                453
            ],
            "getPublicWorkspaceDataByDomain": [
                470,
                {
                    "origin": [
                        4
                    ]
                }
            ],
            "getPublicWorkspaceDataById": [
                471,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "getResourceCreditUsage": [
                138
            ],
            "getRole": [
                495,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "getRoles": [
                495
            ],
            "getSSOIdentityProviders": [
                315
            ],
            "getToolIndex": [
                564
            ],
            "getToolInputSchema": [
                358,
                {
                    "toolName": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getUsageAnalytics": [
                673,
                {
                    "input": [
                        674
                    ]
                }
            ],
            "getView": [
                701,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getViewField": [
                704,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getViewFieldGroup": [
                705,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getViewFieldGroups": [
                705,
                {
                    "viewId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getViewFields": [
                704,
                {
                    "viewId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getViewFilter": [
                714,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getViewFilterGroup": [
                715,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getViewFilterGroups": [
                715,
                {
                    "viewId": [
                        4
                    ]
                }
            ],
            "getViewFilters": [
                714,
                {
                    "viewId": [
                        4
                    ]
                }
            ],
            "getViewGroup": [
                718,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getViewGroups": [
                718,
                {
                    "viewId": [
                        4
                    ]
                }
            ],
            "getViewSort": [
                722,
                {
                    "id": [
                        4,
                        "String!"
                    ]
                }
            ],
            "getViewSorts": [
                722,
                {
                    "viewId": [
                        4
                    ]
                }
            ],
            "getViews": [
                701,
                {
                    "objectMetadataId": [
                        4
                    ],
                    "viewTypes": [
                        724,
                        "[ViewType!]"
                    ]
                }
            ],
            "getWorkspaceCreationDefaults": [
                738
            ],
            "gettingStartedProgress": [
                327
            ],
            "gettingStartedWorkflowPreviews": [
                332
            ],
            "githubClaimAuthorizationUrl": [
                4,
                {
                    "applicationRegistrationId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "isApplicationStopped": [
                1,
                {
                    "applicationUniversalIdentifier": [
                        4,
                        "String!"
                    ]
                }
            ],
            "lineChartData": [
                363,
                {
                    "input": [
                        364,
                        "LineChartDataInput!"
                    ]
                }
            ],
            "listPlans": [
                132
            ],
            "mailboxAccessToken": [
                4,
                {
                    "messageChannelId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "mcpServer": [
                386,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "mcpServers": [
                386
            ],
            "messageSuppressions": [
                403,
                {
                    "input": [
                        316,
                        "FindMessageSuppressionsInput!"
                    ]
                }
            ],
            "metadataTranslations": [
                408,
                {
                    "input": [
                        411,
                        "MetadataTranslationsInput!"
                    ]
                }
            ],
            "minimalMetadata": [
                412
            ],
            "mostlyEmptyFieldMetadataIds": [
                584,
                {
                    "objectMetadataId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "myApplicationPreferences": [
                95
            ],
            "myCalendarChannels": [
                148,
                {
                    "connectedAccountId": [
                        584
                    ]
                }
            ],
            "myConnectedAccounts": [
                183
            ],
            "myMessageChannels": [
                391,
                {
                    "connectedAccountId": [
                        584
                    ]
                }
            ],
            "myMessageFolders": [
                398,
                {
                    "messageChannelId": [
                        584
                    ]
                }
            ],
            "myUserApplicationVariables": [
                744
            ],
            "navigationMenuItem": [
                418,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "navigationMenuItems": [
                418
            ],
            "object": [
                421,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "objectRecordCounts": [
                431
            ],
            "objects": [
                422,
                {
                    "filter": [
                        425,
                        "ObjectFilter!"
                    ],
                    "paging": [
                        235,
                        "CursorPaging!"
                    ]
                }
            ],
            "onlineWorkspaceMemberIds": [
                584
            ],
            "pieChartData": [
                456,
                {
                    "input": [
                        457,
                        "PieChartDataInput!"
                    ]
                }
            ],
            "previewMessageCampaignAudience": [
                159,
                {
                    "input": [
                        460,
                        "PreviewMessageCampaignAudienceInput!"
                    ]
                }
            ],
            "previewMessageCampaignSend": [
                462,
                {
                    "input": [
                        461,
                        "PreviewMessageCampaignSendInput!"
                    ]
                }
            ],
            "publicMarketplaceAppDetail": [
                381,
                {
                    "universalIdentifier": [
                        4,
                        "String!"
                    ]
                }
            ],
            "publicMarketplaceApps": [
                380
            ],
            "recordPermissions": [
                477,
                {
                    "targets": [
                        486,
                        "[RecordTargetInput!]!"
                    ]
                }
            ],
            "recordSharing": [
                482,
                {
                    "target": [
                        486,
                        "RecordTargetInput!"
                    ]
                }
            ],
            "relatedRecordPaths": [
                487
            ],
            "skill": [
                545,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "skills": [
                545
            ],
            "timelineActivityTypes": [
                560
            ],
            "twoFactorAuthenticationBackupCodeStatus": [
                578
            ],
            "twoFactorAuthenticationRecoveryStatus": [
                583,
                {
                    "userId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "unsubscribeTopics": [
                587
            ],
            "usageLimits": [
                676
            ],
            "usageQuotaDefinitions": [
                680
            ],
            "usageQuotaScopeConsumption": [
                682,
                {
                    "input": [
                        683,
                        "UsageQuotaScopeInput!"
                    ]
                }
            ],
            "usageQuotasWithConsumption": [
                684
            ],
            "validatePasswordResetToken": [
                695,
                {
                    "passwordResetToken": [
                        4,
                        "String!"
                    ]
                }
            ],
            "validationRules": [
                696,
                {
                    "objectMetadataId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "validationRulesReadingField": [
                696,
                {
                    "fieldMetadataId": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "webhook": [
                725,
                {
                    "id": [
                        584,
                        "UUID!"
                    ]
                }
            ],
            "webhooks": [
                725
            ],
            "workspaceApplicationAuthorizations": [
                63,
                {
                    "applicationId": [
                        584
                    ]
                }
            ],
            "workspaceApplicationConnectedMemberCounts": [
                71
            ],
            "__typename": [
                4
            ]
        },
        "RatioAggregateConfig": {
            "fieldMetadataId": [
                584
            ],
            "optionValue": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "RecordExport": {
            "downloadPath": [
                4
            ],
            "errorMessage": [
                4
            ],
            "filename": [
                4
            ],
            "id": [
                584
            ],
            "progress": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "RecordIdentifier": {
            "id": [
                584
            ],
            "imageIdentifier": [
                4
            ],
            "labelIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "RecordPermissionsDTO": {
            "canDelete": [
                1
            ],
            "canRead": [
                1
            ],
            "canSoftDelete": [
                1
            ],
            "canUpdate": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "RecordPermissionsResult": {
            "objectMetadataId": [
                584
            ],
            "permissions": [
                476
            ],
            "recordId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "RecordShareAccessLevel": {},
        "RecordSharePrincipalInput": {
            "roleId": [
                584
            ],
            "workspaceMemberId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "RecordSharePrincipalType": {},
        "RecordShareRowCause": {},
        "RecordSharingDTO": {
            "canManageSharing": [
                1
            ],
            "hasManagedGeneralAccess": [
                1
            ],
            "isPrivate": [
                1
            ],
            "isShareable": [
                1
            ],
            "permissions": [
                476
            ],
            "roles": [
                484
            ],
            "shares": [
                483
            ],
            "__typename": [
                4
            ]
        },
        "RecordSharingGrantDTO": {
            "accessLevel": [
                478
            ],
            "id": [
                20
            ],
            "principalId": [
                584
            ],
            "principalRoleId": [
                584
            ],
            "principalType": [
                480
            ],
            "rowCause": [
                481
            ],
            "__typename": [
                4
            ]
        },
        "RecordSharingRoleDTO": {
            "canRead": [
                1
            ],
            "canUpdate": [
                1
            ],
            "id": [
                584
            ],
            "label": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "RecordTableConfiguration": {
            "configurationType": [
                727
            ],
            "isUIEditable": [
                1
            ],
            "recordLimit": [
                2
            ],
            "viewId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "RecordTargetInput": {
            "objectMetadataId": [
                584
            ],
            "recordId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "RelatedRecordPath": {
            "firstFieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isInherent": [
                1
            ],
            "objectMetadataId": [
                584
            ],
            "secondFieldMetadataId": [
                584
            ],
            "thirdFieldMetadataId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "Relation": {
            "sourceFieldMetadata": [
                297
            ],
            "sourceObjectMetadata": [
                421
            ],
            "targetFieldMetadata": [
                297
            ],
            "targetObjectMetadata": [
                421
            ],
            "type": [
                489
            ],
            "__typename": [
                4
            ]
        },
        "RelationType": {},
        "RemoveQueryFromEventStreamInput": {
            "eventStreamId": [
                4
            ],
            "queryId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ReportAppConnectionAuthFailureInput": {
            "id": [
                20
            ],
            "reason": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ResendEmailVerificationToken": {
            "success": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "RevokeApiKeyInput": {
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "RichTextBody": {
            "blocknote": [
                4
            ],
            "markdown": [
                4
            ],
            "tiptap": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "Role": {
            "agents": [
                7
            ],
            "apiKeys": [
                53
            ],
            "applicationId": [
                584
            ],
            "areRecordPermissionsEditable": [
                1
            ],
            "canAccessAllAgentChatChannels": [
                1
            ],
            "canAccessAllTools": [
                1
            ],
            "canBeAssignedToAgents": [
                1
            ],
            "canBeAssignedToApiKeys": [
                1
            ],
            "canBeAssignedToUsers": [
                1
            ],
            "canDestroyAllObjectRecords": [
                1
            ],
            "canReadAllObjectRecords": [
                1
            ],
            "canSoftDeleteAllObjectRecords": [
                1
            ],
            "canUpdateAllObjectRecords": [
                1
            ],
            "canUpdateAllSettings": [
                1
            ],
            "description": [
                4
            ],
            "fieldPermissions": [
                304
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isEditable": [
                1
            ],
            "label": [
                4
            ],
            "objectPermissions": [
                429
            ],
            "permissionFlags": [
                496
            ],
            "rowLevelPermissionFieldPermissions": [
                304
            ],
            "rowLevelPermissionPredicateGroups": [
                499
            ],
            "rowLevelPermissionPredicates": [
                498
            ],
            "rowLevelPermissionRules": [
                502
            ],
            "universalIdentifier": [
                584
            ],
            "workspaceMembers": [
                743
            ],
            "__typename": [
                4
            ]
        },
        "RolePermissionFlag": {
            "flag": [
                4
            ],
            "id": [
                584
            ],
            "roleId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "RotateClientSecret": {
            "clientSecret": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "RowLevelPermissionPredicate": {
            "fieldMetadataId": [
                4
            ],
            "id": [
                4
            ],
            "objectMetadataId": [
                4
            ],
            "operand": [
                501
            ],
            "positionInRowLevelPermissionPredicateGroup": [
                9
            ],
            "relationFieldMetadataId": [
                4
            ],
            "roleId": [
                4
            ],
            "rowLevelPermissionPredicateGroupId": [
                4
            ],
            "rowLevelPermissionRuleId": [
                4
            ],
            "subFieldName": [
                4
            ],
            "value": [
                358
            ],
            "workspaceMemberFieldMetadataId": [
                4
            ],
            "workspaceMemberRelationFieldMetadataId": [
                4
            ],
            "workspaceMemberRelationFilterFieldMetadataId": [
                4
            ],
            "workspaceMemberRelationFilterValues": [
                4
            ],
            "workspaceMemberSubFieldName": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "RowLevelPermissionPredicateGroup": {
            "canDestroyRecords": [
                1
            ],
            "canReadRecords": [
                1
            ],
            "canSoftDeleteRecords": [
                1
            ],
            "canUpdateRecords": [
                1
            ],
            "id": [
                4
            ],
            "logicalOperator": [
                500
            ],
            "objectMetadataId": [
                4
            ],
            "parentRowLevelPermissionPredicateGroupId": [
                4
            ],
            "positionInRowLevelPermissionPredicateGroup": [
                9
            ],
            "roleId": [
                4
            ],
            "rowLevelPermissionRuleId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "RowLevelPermissionPredicateGroupLogicalOperator": {},
        "RowLevelPermissionPredicateOperand": {},
        "RowLevelPermissionRule": {
            "canCreateRecords": [
                1
            ],
            "canDestroyRecords": [
                1
            ],
            "canReadRecords": [
                1
            ],
            "canSoftDeleteRecords": [
                1
            ],
            "canUpdateRecords": [
                1
            ],
            "id": [
                584
            ],
            "objectMetadataId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "RowLevelPermissionRuleInput": {
            "canCreateRecords": [
                1
            ],
            "canDestroyRecords": [
                1
            ],
            "canReadRecords": [
                1
            ],
            "canSoftDeleteRecords": [
                1
            ],
            "canUpdateRecords": [
                1
            ],
            "id": [
                584
            ],
            "predicateGroups": [
                504
            ],
            "predicates": [
                505
            ],
            "__typename": [
                4
            ]
        },
        "RowLevelPermissionRulePredicateGroupInput": {
            "id": [
                584
            ],
            "logicalOperator": [
                500
            ],
            "position": [
                9
            ],
            "predicateGroups": [
                504
            ],
            "predicates": [
                505
            ],
            "__typename": [
                4
            ]
        },
        "RowLevelPermissionRulePredicateInput": {
            "fieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "operand": [
                501
            ],
            "position": [
                9
            ],
            "relationFieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "value": [
                358
            ],
            "workspaceMemberFieldMetadataId": [
                4
            ],
            "workspaceMemberRelationFieldMetadataId": [
                584
            ],
            "workspaceMemberRelationFilterFieldMetadataId": [
                584
            ],
            "workspaceMemberRelationFilterValues": [
                4
            ],
            "workspaceMemberSubFieldName": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "RowLevelRecordsPermissions": {
            "canCreateRecords": [
                1
            ],
            "canDestroyRecords": [
                1
            ],
            "canReadRecords": [
                1
            ],
            "canSoftDeleteRecords": [
                1
            ],
            "canUpdateRecords": [
                1
            ],
            "predicateGroups": [
                499
            ],
            "predicates": [
                498
            ],
            "ruleId": [
                584
            ],
            "uneditableFields": [
                584
            ],
            "unreadableFields": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "RunAgentInput": {
            "additionalInstructions": [
                4
            ],
            "agentUniversalIdentifier": [
                4
            ],
            "input": [
                509
            ],
            "messages": [
                509
            ],
            "prompt": [
                4
            ],
            "responseFormat": [
                358
            ],
            "runAsWorkspaceMemberId": [
                584
            ],
            "thread": [
                512
            ],
            "waitForCompletion": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "RunAgentMessageAttachmentInput": {
            "fileId": [
                584
            ],
            "filename": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "RunAgentMessageInput": {
            "attachments": [
                508
            ],
            "content": [
                4
            ],
            "role": [
                510
            ],
            "__typename": [
                4
            ]
        },
        "RunAgentMessageRole": {},
        "RunAgentResult": {
            "error": [
                4
            ],
            "result": [
                358
            ],
            "runId": [
                584
            ],
            "status": [
                4
            ],
            "success": [
                1
            ],
            "threadId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "RunAgentThreadInput": {
            "key": [
                4
            ],
            "title": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SSOConnection": {
            "id": [
                584
            ],
            "issuer": [
                4
            ],
            "name": [
                4
            ],
            "status": [
                515
            ],
            "type": [
                338
            ],
            "__typename": [
                4
            ]
        },
        "SSOIdentityProvider": {
            "id": [
                584
            ],
            "issuer": [
                4
            ],
            "name": [
                4
            ],
            "status": [
                515
            ],
            "type": [
                338
            ],
            "__typename": [
                4
            ]
        },
        "SSOIdentityProviderStatus": {},
        "SdkClientChecksums": {
            "core": [
                4
            ],
            "metadata": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SearchField": {
            "createdAt": [
                237
            ],
            "fieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "position": [
                9
            ],
            "tsVectorFieldMetadataId": [
                584
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "SendAppChannelMessageAttachmentInput": {
            "id": [
                584
            ],
            "name": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SendAppChannelMessageEmailInput": {
            "bcc": [
                4
            ],
            "body": [
                4
            ],
            "cc": [
                4
            ],
            "inReplyTo": [
                4
            ],
            "subject": [
                4
            ],
            "to": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SendAppChannelMessageInput": {
            "attachments": [
                518
            ],
            "email": [
                519
            ],
            "idempotencyKey": [
                584
            ],
            "messageChannelId": [
                584
            ],
            "messageThreadId": [
                584
            ],
            "text": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SendAppChannelMessageOutput": {
            "messageId": [
                584
            ],
            "messageThreadId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "SendChatMessageResult": {
            "mentionedParticipantWorkspaceMemberIds": [
                584
            ],
            "messageId": [
                4
            ],
            "queued": [
                1
            ],
            "recipientParticipantWorkspaceMemberIds": [
                584
            ],
            "streamId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SendEmailAttachmentInput": {
            "id": [
                4
            ],
            "name": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SendEmailInput": {
            "bcc": [
                4
            ],
            "body": [
                4
            ],
            "cc": [
                4
            ],
            "connectedAccountId": [
                4
            ],
            "draftMessageId": [
                4
            ],
            "files": [
                523
            ],
            "fromHandle": [
                4
            ],
            "inReplyTo": [
                4
            ],
            "subject": [
                4
            ],
            "targetRecord": [
                526
            ],
            "to": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SendEmailOutput": {
            "error": [
                4
            ],
            "messageThreadId": [
                4
            ],
            "success": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "SendEmailTargetRecordInput": {
            "objectNameSingular": [
                4
            ],
            "recordId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "SendEmailViaDomainOutput": {
            "messageId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SendInboxMessageInput": {
            "idempotencyKey": [
                4
            ],
            "text": [
                4
            ],
            "threadKey": [
                4
            ],
            "title": [
                4
            ],
            "toolCall": [
                358
            ],
            "toolCalls": [
                358
            ],
            "workspaceMemberIds": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "SendInboxMessageResult": {
            "threadId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "SendInvitations": {
            "errors": [
                4
            ],
            "result": [
                741
            ],
            "success": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "SendMessageCampaignInput": {
            "campaignId": [
                4
            ],
            "scheduledAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "SendMessageCampaignOutputDTO": {
            "audience": [
                159
            ],
            "campaignId": [
                4
            ],
            "queuedCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "SendMessageCampaignTestInput": {
            "body": [
                4
            ],
            "fromAddress": [
                4
            ],
            "subject": [
                4
            ],
            "toAddress": [
                4
            ],
            "unsubscribeTopicId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "Sentry": {
            "dsn": [
                4
            ],
            "environment": [
                4
            ],
            "release": [
                4
            ],
            "tracesSampleRate": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "SetAiToolAvailabilitiesInput": {
            "items": [
                536
            ],
            "__typename": [
                4
            ]
        },
        "SetAiToolAvailabilityInput": {
            "isAgentEnabled": [
                1
            ],
            "isMcpEnabled": [
                1
            ],
            "toolIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SetAppKeyValueInput": {
            "key": [
                4
            ],
            "scope": [
                57
            ],
            "value": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "SettingsMenuItem": {
            "applicationId": [
                584
            ],
            "createdAt": [
                237
            ],
            "frontComponentId": [
                584
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "position": [
                9
            ],
            "scope": [
                539
            ],
            "slug": [
                4
            ],
            "title": [
                4
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "SettingsMenuItemScope": {},
        "SetupOIDCSsoInput": {
            "clientID": [
                4
            ],
            "clientSecret": [
                4
            ],
            "issuer": [
                4
            ],
            "name": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SetupSAMLSsoInput": {
            "certificate": [
                4
            ],
            "fingerprint": [
                4
            ],
            "id": [
                584
            ],
            "issuer": [
                4
            ],
            "name": [
                4
            ],
            "ssoURL": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SetupSso": {
            "id": [
                584
            ],
            "issuer": [
                4
            ],
            "name": [
                4
            ],
            "status": [
                515
            ],
            "type": [
                338
            ],
            "__typename": [
                4
            ]
        },
        "SignUp": {
            "loginToken": [
                108
            ],
            "workspace": [
                753
            ],
            "__typename": [
                4
            ]
        },
        "SignUpInNewWorkspaceInput": {
            "affiliatePartnerName": [
                4
            ],
            "captchaToken": [
                4
            ],
            "displayName": [
                4
            ],
            "subdomain": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "Skill": {
            "applicationId": [
                584
            ],
            "content": [
                4
            ],
            "createdAt": [
                237
            ],
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isCustom": [
                1
            ],
            "isSystem": [
                1
            ],
            "label": [
                4
            ],
            "name": [
                4
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "StandaloneRichTextConfiguration": {
            "body": [
                494
            ],
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "StartAppChannelConversationInput": {
            "idempotencyKey": [
                584
            ],
            "messageChannelId": [
                584
            ],
            "personId": [
                584
            ],
            "text": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "StartWorkspaceSetupChatResult": {
            "outcome": [
                751
            ],
            "thread": [
                19
            ],
            "__typename": [
                4
            ]
        },
        "StopGenerateInput": {
            "runId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "StopImpersonation": {
            "canRestoreImpersonatorSession": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "SubdomainAvailabilityDTO": {
            "available": [
                1
            ],
            "isValid": [
                1
            ],
            "suggestedSubdomain": [
                4
            ],
            "suggestedSubdomains": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "Subscription": {
            "eventLogsLive": [
                290,
                {
                    "fieldFilters": [
                        284,
                        "[EventLogFieldFilterInput!]"
                    ],
                    "table": [
                        291,
                        "EventLogTable!"
                    ]
                }
            ],
            "exportRecords": [
                474,
                {
                    "input": [
                        219,
                        "CreateRecordExportInput!"
                    ]
                }
            ],
            "logicFunctionLogs": [
                376,
                {
                    "input": [
                        377,
                        "LogicFunctionLogsInput!"
                    ]
                }
            ],
            "onAgentChatEvent": [
                16,
                {
                    "agentUniversalIdentifier": [
                        584
                    ],
                    "runId": [
                        584
                    ],
                    "threadId": [
                        584
                    ],
                    "threadKey": [
                        4
                    ]
                }
            ],
            "onEventSubscription": [
                293,
                {
                    "eventStreamId": [
                        4,
                        "String!"
                    ]
                }
            ],
            "__typename": [
                4
            ]
        },
        "SubscriptionInterval": {},
        "SubscriptionStatus": {},
        "Support": {
            "supportDriver": [
                556
            ],
            "supportFrontChatId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "SupportDriver": {},
        "SyncAppMessageFoldersInput": {
            "folders": [
                59
            ],
            "messageChannelId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "TabPresenceStatus": {},
        "TasksConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "TimelineActivityType": {
            "action": [
                4
            ],
            "applicationId": [
                584
            ],
            "createdAt": [
                237
            ],
            "emit": [
                561
            ],
            "frontComponentUniversalIdentifier": [
                584
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "label": [
                4
            ],
            "name": [
                4
            ],
            "objectUniversalIdentifier": [
                584
            ],
            "replacesTimelineActivityTypeUniversalIdentifier": [
                584
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "TimelineActivityTypeEmit": {
            "objectUniversalIdentifier": [
                584
            ],
            "on": [
                4
            ],
            "through": [
                562
            ],
            "__typename": [
                4
            ]
        },
        "TimelineActivityTypeEmitThrough": {
            "happensAtFieldUniversalIdentifier": [
                584
            ],
            "relationFieldUniversalIdentifier": [
                584
            ],
            "triggerFieldUniversalIdentifiers": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "TimelineConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "ToolIndexEntry": {
            "category": [
                4
            ],
            "description": [
                4
            ],
            "frontComponentId": [
                4
            ],
            "icon": [
                4
            ],
            "inputSchema": [
                358
            ],
            "label": [
                4
            ],
            "name": [
                4
            ],
            "objectName": [
                4
            ],
            "widgetName": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TransientToken": {
            "transientToken": [
                108
            ],
            "__typename": [
                4
            ]
        },
        "TriggerAddPeopleToMessageListJobInput": {
            "messageListId": [
                584
            ],
            "personFilter": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "TriggerAddPeopleToMessageListJobResult": {
            "jobId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TriggerInstallApplicationInput": {
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TriggerInstallApplicationJobInput": {
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TriggerInstallApplicationJobResult": {
            "jobId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TriggerInstallApplicationResult": {
            "jobId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TriggerUninstallApplicationInput": {
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TriggerUninstallApplicationJobInput": {
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TriggerUninstallApplicationJobResult": {
            "jobId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TriggerUninstallApplicationResult": {
            "jobId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TriggerUpgradeApplicationInput": {
            "targetVersion": [
                4
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TriggerUpgradeApplicationResult": {
            "jobId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TwoFactorAuthenticationBackupCodeStatus": {
            "remainingBackupCodeCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "TwoFactorAuthenticationBackupCodes": {
            "backupCodes": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TwoFactorAuthenticationMethodSummary": {
            "status": [
                4
            ],
            "strategy": [
                4
            ],
            "twoFactorAuthenticationMethodId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "TwoFactorAuthenticationRecoveryCode": {
            "expiresAt": [
                237
            ],
            "recoveryCode": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "TwoFactorAuthenticationRecoveryCodeRedemption": {
            "isTwoFactorAuthenticationReset": [
                1
            ],
            "provisioningUri": [
                4
            ],
            "tokens": [
                109
            ],
            "__typename": [
                4
            ]
        },
        "TwoFactorAuthenticationRecoveryStatus": {
            "hasVerifiedTwoFactorAuthenticationMethod": [
                1
            ],
            "isAwaitingRecoveryEnrollment": [
                1
            ],
            "pendingRecoveryCodeExpiresAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "UUID": {},
        "UUIDFilterComparison": {
            "eq": [
                584
            ],
            "gt": [
                584
            ],
            "gte": [
                584
            ],
            "iLike": [
                584
            ],
            "in": [
                584
            ],
            "is": [
                1
            ],
            "isNot": [
                1
            ],
            "like": [
                584
            ],
            "lt": [
                584
            ],
            "lte": [
                584
            ],
            "neq": [
                584
            ],
            "notILike": [
                584
            ],
            "notIn": [
                584
            ],
            "notLike": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UnsubscribeHostnameStatus": {},
        "UnsubscribeTopic": {
            "createdAt": [
                237
            ],
            "description": [
                4
            ],
            "id": [
                584
            ],
            "name": [
                4
            ],
            "updatedAt": [
                237
            ],
            "visibility": [
                588
            ],
            "__typename": [
                4
            ]
        },
        "UnsubscribeTopicVisibility": {},
        "UpdateAgentChatChannelInput": {
            "color": [
                4
            ],
            "icon": [
                4
            ],
            "name": [
                4
            ],
            "position": [
                9
            ],
            "roleIds": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpdateAgentInput": {
            "avatarColor": [
                4
            ],
            "avatarShape": [
                4
            ],
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isPrivate": [
                1
            ],
            "label": [
                4
            ],
            "modelConfiguration": [
                358
            ],
            "modelId": [
                4
            ],
            "name": [
                4
            ],
            "prompt": [
                4
            ],
            "responseFormat": [
                358
            ],
            "roleId": [
                584
            ],
            "triggers": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "UpdateApiKeyInput": {
            "expiresAt": [
                4
            ],
            "id": [
                584
            ],
            "name": [
                4
            ],
            "revokedAt": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateAppMessageChannelInput": {
            "displayName": [
                4
            ],
            "id": [
                584
            ],
            "isSyncEnabled": [
                1
            ],
            "messagingProviderUniversalIdentifier": [
                584
            ],
            "visibility": [
                397
            ],
            "__typename": [
                4
            ]
        },
        "UpdateApplicationInput": {
            "autoUpgrade": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "UpdateApplicationRegistrationInput": {
            "id": [
                4
            ],
            "update": [
                595
            ],
            "__typename": [
                4
            ]
        },
        "UpdateApplicationRegistrationPayload": {
            "name": [
                4
            ],
            "oAuthRedirectUris": [
                4
            ],
            "oAuthScopes": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateApplicationRegistrationVariableInput": {
            "id": [
                4
            ],
            "update": [
                597
            ],
            "__typename": [
                4
            ]
        },
        "UpdateApplicationRegistrationVariablePayload": {
            "description": [
                4
            ],
            "resetValue": [
                1
            ],
            "value": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateCalendarChannelInput": {
            "id": [
                584
            ],
            "update": [
                599
            ],
            "__typename": [
                4
            ]
        },
        "UpdateCalendarChannelInputUpdates": {
            "contactAutoCreationPolicy": [
                149
            ],
            "excludePrivateEvents": [
                1
            ],
            "isContactAutoCreationEnabled": [
                1
            ],
            "isSyncEnabled": [
                1
            ],
            "visibility": [
                152
            ],
            "__typename": [
                4
            ]
        },
        "UpdateCommandMenuItemInput": {
            "availabilityCoreObjectName": [
                4
            ],
            "availabilityObjectMetadataId": [
                584
            ],
            "availabilityType": [
                179
            ],
            "engineComponentKey": [
                273
            ],
            "hotKeys": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isPinned": [
                1
            ],
            "label": [
                4
            ],
            "pageLayoutId": [
                584
            ],
            "position": [
                9
            ],
            "shortLabel": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateEmailGroupChannelInput": {
            "displayName": [
                4
            ],
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpdateFieldInput": {
            "defaultValue": [
                358
            ],
            "description": [
                4
            ],
            "formula": [
                358
            ],
            "icon": [
                4
            ],
            "isActive": [
                1
            ],
            "isAuditLogged": [
                1
            ],
            "isLabelSyncedWithName": [
                1
            ],
            "isNullable": [
                1
            ],
            "isSearchable": [
                1
            ],
            "isSystem": [
                1
            ],
            "isUIEditable": [
                1
            ],
            "isUIReadOnly": [
                1
            ],
            "isUnique": [
                1
            ],
            "label": [
                4
            ],
            "morphRelationsUpdatePayload": [
                358
            ],
            "name": [
                4
            ],
            "objectMetadataId": [
                584
            ],
            "options": [
                358
            ],
            "settings": [
                358
            ],
            "translations": [
                409
            ],
            "universalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateFrontComponentInput": {
            "id": [
                584
            ],
            "update": [
                604
            ],
            "__typename": [
                4
            ]
        },
        "UpdateFrontComponentInputUpdates": {
            "description": [
                4
            ],
            "name": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateGettingStartedInput": {
            "completedStepActionKey": [
                328
            ],
            "completedStepChatThreadId": [
                4
            ],
            "isHidden": [
                1
            ],
            "selectedStepActionKey": [
                328
            ],
            "snoozedUntil": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateInboxNotificationSettingsInput": {
            "inboxNotificationLevel": [
                4
            ],
            "isInboxNotificationPreviewEnabled": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "UpdateLabPublicFeatureFlagInput": {
            "publicFeatureFlag": [
                4
            ],
            "value": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "UpdateLogicFunctionFromSourceInput": {
            "id": [
                584
            ],
            "update": [
                609
            ],
            "__typename": [
                4
            ]
        },
        "UpdateLogicFunctionFromSourceInputUpdates": {
            "cronTriggerSettings": [
                358
            ],
            "databaseEventTriggerSettings": [
                358
            ],
            "description": [
                4
            ],
            "handlerName": [
                4
            ],
            "httpRouteTriggerSettings": [
                358
            ],
            "name": [
                4
            ],
            "sourceHandlerCode": [
                4
            ],
            "sourceHandlerPath": [
                4
            ],
            "timeoutSeconds": [
                9
            ],
            "toolTriggerSettings": [
                358
            ],
            "workflowActionTriggerSettings": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "UpdateMcpServerInput": {
            "id": [
                584
            ],
            "update": [
                611
            ],
            "__typename": [
                4
            ]
        },
        "UpdateMcpServerInputUpdates": {
            "connectionProviderId": [
                584
            ],
            "isActive": [
                1
            ],
            "label": [
                4
            ],
            "name": [
                4
            ],
            "signInScope": [
                189
            ],
            "url": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateMessageChannelInput": {
            "id": [
                584
            ],
            "update": [
                613
            ],
            "__typename": [
                4
            ]
        },
        "UpdateMessageChannelInputUpdates": {
            "contactAutoCreationPolicy": [
                392
            ],
            "excludeGroupEmails": [
                1
            ],
            "excludeNonProfessionalEmails": [
                1
            ],
            "isContactAutoCreationEnabled": [
                1
            ],
            "isSyncEnabled": [
                1
            ],
            "messageFolderImportPolicy": [
                399
            ],
            "visibility": [
                397
            ],
            "__typename": [
                4
            ]
        },
        "UpdateMessageFolderInput": {
            "id": [
                584
            ],
            "update": [
                615
            ],
            "__typename": [
                4
            ]
        },
        "UpdateMessageFolderInputUpdates": {
            "isSynced": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "UpdateMessageFoldersInput": {
            "ids": [
                584
            ],
            "update": [
                615
            ],
            "__typename": [
                4
            ]
        },
        "UpdateNavigationMenuItemInput": {
            "color": [
                4
            ],
            "folderId": [
                584
            ],
            "icon": [
                4
            ],
            "isActive": [
                1
            ],
            "link": [
                4
            ],
            "name": [
                4
            ],
            "pageLayoutId": [
                584
            ],
            "parentId": [
                584
            ],
            "position": [
                9
            ],
            "visibleItemLimit": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "UpdateObjectPayload": {
            "color": [
                4
            ],
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "imageIdentifierFieldMetadataId": [
                584
            ],
            "isActive": [
                1
            ],
            "isLabelSyncedWithName": [
                1
            ],
            "isSearchable": [
                1
            ],
            "labelIdentifierFieldMetadataId": [
                584
            ],
            "labelPlural": [
                4
            ],
            "labelSingular": [
                4
            ],
            "namePlural": [
                4
            ],
            "nameSingular": [
                4
            ],
            "openRecordIn": [
                428
            ],
            "shortcut": [
                4
            ],
            "translations": [
                409
            ],
            "__typename": [
                4
            ]
        },
        "UpdateOneFieldMetadataInput": {
            "id": [
                584
            ],
            "update": [
                602
            ],
            "__typename": [
                4
            ]
        },
        "UpdateOneNavigationMenuItemInput": {
            "id": [
                584
            ],
            "update": [
                617
            ],
            "__typename": [
                4
            ]
        },
        "UpdateOneObjectInput": {
            "id": [
                584
            ],
            "update": [
                618
            ],
            "__typename": [
                4
            ]
        },
        "UpdatePageLayoutInput": {
            "name": [
                4
            ],
            "objectMetadataId": [
                584
            ],
            "type": [
                445
            ],
            "__typename": [
                4
            ]
        },
        "UpdatePageLayoutTabInput": {
            "icon": [
                4
            ],
            "layoutMode": [
                444
            ],
            "position": [
                9
            ],
            "title": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdatePageLayoutTabWithWidgetsInput": {
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "layoutMode": [
                444
            ],
            "position": [
                9
            ],
            "title": [
                4
            ],
            "widgets": [
                626
            ],
            "__typename": [
                4
            ]
        },
        "UpdatePageLayoutWidgetInput": {
            "conditionalAvailability": [
                358
            ],
            "conditionalAvailabilityExpression": [
                4
            ],
            "conditionalDisplay": [
                358
            ],
            "configuration": [
                358
            ],
            "isActive": [
                1
            ],
            "objectMetadataId": [
                584
            ],
            "pageLayoutTabId": [
                584
            ],
            "position": [
                358
            ],
            "title": [
                4
            ],
            "type": [
                728
            ],
            "__typename": [
                4
            ]
        },
        "UpdatePageLayoutWidgetWithIdInput": {
            "conditionalAvailability": [
                358
            ],
            "conditionalAvailabilityExpression": [
                4
            ],
            "conditionalDisplay": [
                358
            ],
            "configuration": [
                358
            ],
            "id": [
                584
            ],
            "objectMetadataId": [
                584
            ],
            "pageLayoutTabId": [
                584
            ],
            "position": [
                358
            ],
            "title": [
                4
            ],
            "type": [
                728
            ],
            "__typename": [
                4
            ]
        },
        "UpdatePageLayoutWithTabsInput": {
            "isFirstTabPinned": [
                1
            ],
            "name": [
                4
            ],
            "objectMetadataId": [
                584
            ],
            "tabs": [
                624
            ],
            "type": [
                445
            ],
            "__typename": [
                4
            ]
        },
        "UpdateRelatedRecordPathInput": {
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isInherent": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "UpdateRoleInput": {
            "id": [
                584
            ],
            "update": [
                630
            ],
            "__typename": [
                4
            ]
        },
        "UpdateRolePayload": {
            "canAccessAllAgentChatChannels": [
                1
            ],
            "canAccessAllTools": [
                1
            ],
            "canBeAssignedToAgents": [
                1
            ],
            "canBeAssignedToApiKeys": [
                1
            ],
            "canBeAssignedToUsers": [
                1
            ],
            "canDestroyAllObjectRecords": [
                1
            ],
            "canReadAllObjectRecords": [
                1
            ],
            "canSoftDeleteAllObjectRecords": [
                1
            ],
            "canUpdateAllObjectRecords": [
                1
            ],
            "canUpdateAllSettings": [
                1
            ],
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "label": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateSkillInput": {
            "content": [
                4
            ],
            "description": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "label": [
                4
            ],
            "name": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateTabPresenceInput": {
            "status": [
                558
            ],
            "tabId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateTimelineActivityTypeInput": {
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "label": [
                4
            ],
            "translations": [
                409
            ],
            "__typename": [
                4
            ]
        },
        "UpdateUnsubscribeTopicInput": {
            "description": [
                4
            ],
            "id": [
                4
            ],
            "name": [
                4
            ],
            "visibility": [
                588
            ],
            "__typename": [
                4
            ]
        },
        "UpdateUsageLimitInput": {
            "id": [
                584
            ],
            "payload": [
                224
            ],
            "__typename": [
                4
            ]
        },
        "UpdateValidationRuleInput": {
            "id": [
                584
            ],
            "update": [
                637
            ],
            "__typename": [
                4
            ]
        },
        "UpdateValidationRuleInputUpdates": {
            "description": [
                4
            ],
            "errorFieldMetadataId": [
                584
            ],
            "expression": [
                4
            ],
            "icon": [
                4
            ],
            "isActive": [
                1
            ],
            "message": [
                4
            ],
            "name": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateViewFieldGroupInput": {
            "id": [
                584
            ],
            "update": [
                639
            ],
            "__typename": [
                4
            ]
        },
        "UpdateViewFieldGroupInputUpdates": {
            "isVisible": [
                1
            ],
            "name": [
                4
            ],
            "position": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "UpdateViewFieldInput": {
            "id": [
                584
            ],
            "update": [
                641
            ],
            "__typename": [
                4
            ]
        },
        "UpdateViewFieldInputUpdates": {
            "aggregateOperation": [
                33
            ],
            "isVisible": [
                1
            ],
            "label": [
                4
            ],
            "position": [
                9
            ],
            "relationScope": [
                711
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "size": [
                9
            ],
            "viewFieldGroupId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpdateViewFilterGroupInput": {
            "id": [
                584
            ],
            "logicalOperator": [
                716
            ],
            "parentViewFilterGroupId": [
                584
            ],
            "positionInViewFilterGroup": [
                9
            ],
            "viewId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpdateViewFilterInput": {
            "id": [
                584
            ],
            "update": [
                644
            ],
            "__typename": [
                4
            ]
        },
        "UpdateViewFilterInputUpdates": {
            "fieldMetadataId": [
                584
            ],
            "operand": [
                717
            ],
            "positionInViewFilterGroup": [
                9
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "value": [
                358
            ],
            "viewFilterGroupId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpdateViewGroupInput": {
            "id": [
                584
            ],
            "update": [
                646
            ],
            "__typename": [
                4
            ]
        },
        "UpdateViewGroupInputUpdates": {
            "fieldMetadataId": [
                584
            ],
            "fieldValue": [
                4
            ],
            "isVisible": [
                1
            ],
            "position": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "UpdateViewInput": {
            "anyFieldFilterValue": [
                4
            ],
            "calendarEndFieldMetadataId": [
                584
            ],
            "calendarFieldMetadataId": [
                584
            ],
            "calendarLayout": [
                702
            ],
            "groupLoadLimit": [
                2
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isCompact": [
                1
            ],
            "isPrivate": [
                1
            ],
            "kanbanAggregateOperation": [
                33
            ],
            "kanbanAggregateOperationFieldMetadataId": [
                584
            ],
            "kanbanColumnWidth": [
                2
            ],
            "listPinnedFieldMetadataId": [
                584
            ],
            "mainGroupByFieldMetadataId": [
                584
            ],
            "name": [
                4
            ],
            "openRecordIn": [
                720
            ],
            "position": [
                9
            ],
            "shouldDisplayGroupsAsTabs": [
                1
            ],
            "shouldHideEmptyGroups": [
                1
            ],
            "translations": [
                409
            ],
            "type": [
                724
            ],
            "__typename": [
                4
            ]
        },
        "UpdateViewSortInput": {
            "id": [
                584
            ],
            "update": [
                649
            ],
            "__typename": [
                4
            ]
        },
        "UpdateViewSortInputUpdates": {
            "direction": [
                723
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateWebhookInput": {
            "id": [
                584
            ],
            "update": [
                651
            ],
            "__typename": [
                4
            ]
        },
        "UpdateWebhookInputUpdates": {
            "description": [
                4
            ],
            "operations": [
                4
            ],
            "roleId": [
                584
            ],
            "secret": [
                4
            ],
            "targetUrl": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateWorkspaceAllowedEmbeddingOriginsInput": {
            "operation": [
                4
            ],
            "origin": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateWorkspaceIframeMediaPermissionsInput": {
            "camera": [
                1
            ],
            "microphone": [
                1
            ],
            "origin": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpdateWorkspaceInput": {
            "aiAdditionalInstructions": [
                4
            ],
            "aiAgentModelTier": [
                41
            ],
            "aiChatAssistantProfile": [
                36
            ],
            "aiChatDirectMessageAssistantMode": [
                34
            ],
            "aiChatInboxAssistantMode": [
                34
            ],
            "aiChatModelTier": [
                41
            ],
            "aiDataPolicy": [
                40
            ],
            "aiEvaluationModelId": [
                4
            ],
            "aiModelIdByTier": [
                358
            ],
            "allowImpersonation": [
                1
            ],
            "customDomain": [
                4
            ],
            "defaultRoleId": [
                584
            ],
            "displayName": [
                4
            ],
            "editableProfileFields": [
                4
            ],
            "eventLogRetentionDays": [
                9
            ],
            "inviteHash": [
                4
            ],
            "isAutoModelSelectionEnabled": [
                1
            ],
            "isCampaignClickTrackingEnabled": [
                1
            ],
            "isCampaignOpenTrackingEnabled": [
                1
            ],
            "isGoogleAuthBypassEnabled": [
                1
            ],
            "isGoogleAuthEnabled": [
                1
            ],
            "isInternalImportEnabled": [
                1
            ],
            "isInternalMessagesImportEnabled": [
                1
            ],
            "isMicrosoftAuthBypassEnabled": [
                1
            ],
            "isMicrosoftAuthEnabled": [
                1
            ],
            "isPasswordAuthBypassEnabled": [
                1
            ],
            "isPasswordAuthEnabled": [
                1
            ],
            "isPublicInviteLinkEnabled": [
                1
            ],
            "isTwoFactorAuthenticationEnforced": [
                1
            ],
            "logo": [
                4
            ],
            "subdomain": [
                4
            ],
            "trashRetentionDays": [
                9
            ],
            "workspaceDiscoverability": [
                739
            ],
            "__typename": [
                4
            ]
        },
        "UpdateWorkspaceMemberSettingsInput": {
            "update": [
                358
            ],
            "workspaceMemberId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "Upload": {},
        "UpsertAiSystemPromptOverrideInput": {
            "content": [
                4
            ],
            "sectionKey": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UpsertFieldPermissionsInput": {
            "fieldPermissions": [
                305
            ],
            "roleId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpsertFieldsWidgetFieldInput": {
            "fieldMetadataId": [
                584
            ],
            "isVisible": [
                1
            ],
            "position": [
                9
            ],
            "viewFieldId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpsertFieldsWidgetGroupInput": {
            "fields": [
                659
            ],
            "id": [
                584
            ],
            "isVisible": [
                1
            ],
            "name": [
                4
            ],
            "position": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "UpsertFieldsWidgetInput": {
            "fields": [
                659
            ],
            "groups": [
                660
            ],
            "viewId": [
                584
            ],
            "widgetId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpsertObjectPermissionsInput": {
            "objectPermissions": [
                430
            ],
            "roleId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpsertPermissionFlagsInput": {
            "permissionFlagKeys": [
                4
            ],
            "roleId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpsertRowLevelPermissionRulesInput": {
            "objectMetadataId": [
                584
            ],
            "roleId": [
                584
            ],
            "rules": [
                503
            ],
            "__typename": [
                4
            ]
        },
        "UpsertRowLevelPermissionRulesResult": {
            "predicateGroups": [
                499
            ],
            "predicates": [
                498
            ],
            "rules": [
                502
            ],
            "__typename": [
                4
            ]
        },
        "UpsertViewWidgetInput": {
            "view": [
                670
            ],
            "viewFields": [
                667
            ],
            "viewFilterGroups": [
                668
            ],
            "viewFilters": [
                669
            ],
            "viewSorts": [
                671
            ],
            "widgetId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpsertViewWidgetViewFieldInput": {
            "aggregateOperation": [
                33
            ],
            "fieldMetadataId": [
                584
            ],
            "isVisible": [
                1
            ],
            "position": [
                9
            ],
            "size": [
                9
            ],
            "viewFieldId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpsertViewWidgetViewFilterGroupInput": {
            "id": [
                584
            ],
            "logicalOperator": [
                716
            ],
            "parentViewFilterGroupId": [
                584
            ],
            "positionInViewFilterGroup": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "UpsertViewWidgetViewFilterInput": {
            "fieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "operand": [
                717
            ],
            "positionInViewFilterGroup": [
                9
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "value": [
                358
            ],
            "viewFilterGroupId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpsertViewWidgetViewSettingsInput": {
            "calendarEndFieldMetadataId": [
                584
            ],
            "calendarFieldMetadataId": [
                584
            ],
            "calendarLayout": [
                702
            ],
            "kanbanAggregateOperation": [
                33
            ],
            "kanbanAggregateOperationFieldMetadataId": [
                584
            ],
            "kanbanColumnWidth": [
                2
            ],
            "mainGroupByFieldMetadataId": [
                584
            ],
            "openRecordIn": [
                720
            ],
            "shouldHideEmptyGroups": [
                1
            ],
            "type": [
                724
            ],
            "__typename": [
                4
            ]
        },
        "UpsertViewWidgetViewSortInput": {
            "direction": [
                723
            ],
            "fieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UpsertWebPushSubscriptionInput": {
            "browserAuthSecret": [
                4
            ],
            "browserPublicKey": [
                4
            ],
            "endpoint": [
                4
            ],
            "vapidPublicKey": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UsageAnalytics": {
            "periodEnd": [
                237
            ],
            "periodStart": [
                237
            ],
            "timeSeries": [
                686
            ],
            "usageByApplication": [
                675
            ],
            "usageByModel": [
                675
            ],
            "usageByOperationType": [
                675
            ],
            "usageByUser": [
                675
            ],
            "userDailyUsage": [
                688
            ],
            "__typename": [
                4
            ]
        },
        "UsageAnalyticsInput": {
            "operationTypes": [
                678
            ],
            "periodEnd": [
                237
            ],
            "periodStart": [
                237
            ],
            "userWorkspaceId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UsageBreakdownItem": {
            "creditsUsed": [
                9
            ],
            "key": [
                4
            ],
            "label": [
                4
            ],
            "userCreditsUsed": [
                9
            ],
            "workspaceCreditsUsed": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "UsageLimit": {
            "burstValue": [
                123
            ],
            "createdAt": [
                237
            ],
            "id": [
                584
            ],
            "limitKind": [
                4
            ],
            "limitValue": [
                123
            ],
            "operationType": [
                678
            ],
            "periodCount": [
                2
            ],
            "periodUnit": [
                4
            ],
            "resourceType": [
                685
            ],
            "spenderId": [
                4
            ],
            "spenderType": [
                4
            ],
            "unit": [
                687
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "UsageLimitOperationDefinition": {
            "allowedUnits": [
                687
            ],
            "operationType": [
                678
            ],
            "__typename": [
                4
            ]
        },
        "UsageOperationType": {},
        "UsageQuotaDefinition": {
            "allowedOperations": [
                677
            ],
            "allowedSpenderTypes": [
                4
            ],
            "limitKind": [
                4
            ],
            "operatorOnlyScopes": [
                681
            ],
            "resourceType": [
                685
            ],
            "__typename": [
                4
            ]
        },
        "UsageQuotaDefinitions": {
            "definitions": [
                679
            ],
            "hasAllowancePeriod": [
                1
            ],
            "isIntraWorkspaceLimitEntitled": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "UsageQuotaOperatorOnlyScope": {
            "operationType": [
                678
            ],
            "periodUnit": [
                4
            ],
            "spenderType": [
                4
            ],
            "unit": [
                687
            ],
            "__typename": [
                4
            ]
        },
        "UsageQuotaScopeConsumption": {
            "consumedValue": [
                123
            ],
            "periodEnd": [
                237
            ],
            "periodStart": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "UsageQuotaScopeInput": {
            "operationType": [
                678
            ],
            "periodUnit": [
                4
            ],
            "resourceType": [
                685
            ],
            "spenderId": [
                4
            ],
            "spenderType": [
                4
            ],
            "unit": [
                687
            ],
            "__typename": [
                4
            ]
        },
        "UsageQuotaWithConsumption": {
            "consumedValue": [
                123
            ],
            "id": [
                584
            ],
            "isEnforced": [
                1
            ],
            "limitValue": [
                123
            ],
            "operationType": [
                678
            ],
            "periodEnd": [
                237
            ],
            "periodStart": [
                237
            ],
            "periodUnit": [
                4
            ],
            "remainingValue": [
                123
            ],
            "resourceType": [
                685
            ],
            "spenderId": [
                4
            ],
            "spenderLabel": [
                4
            ],
            "spenderType": [
                4
            ],
            "unit": [
                687
            ],
            "__typename": [
                4
            ]
        },
        "UsageResourceType": {},
        "UsageTimeSeries": {
            "creditsUsed": [
                9
            ],
            "date": [
                4
            ],
            "workspaceCreditsUsed": [
                9
            ],
            "__typename": [
                4
            ]
        },
        "UsageUnit": {},
        "UsageUserDaily": {
            "dailyUsage": [
                686
            ],
            "userWorkspaceId": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "User": {
            "availableWorkspaces": [
                114
            ],
            "canAccessFullAdminPanel": [
                1
            ],
            "canImpersonate": [
                1
            ],
            "createdAt": [
                237
            ],
            "currentUserWorkspace": [
                693
            ],
            "currentWorkspace": [
                733
            ],
            "deletedAt": [
                237
            ],
            "deletedWorkspaceMembers": [
                250
            ],
            "disabled": [
                1
            ],
            "email": [
                4
            ],
            "firstName": [
                4
            ],
            "hasPassword": [
                1
            ],
            "id": [
                584
            ],
            "isEmailVerified": [
                1
            ],
            "isWorkspaceCreator": [
                1
            ],
            "lastName": [
                4
            ],
            "locale": [
                4
            ],
            "onboardingStatus": [
                437
            ],
            "previousOnboardingStatus": [
                437
            ],
            "supportUserHash": [
                4
            ],
            "updatedAt": [
                237
            ],
            "userVars": [
                359
            ],
            "userWorkspaces": [
                693
            ],
            "workspaceMember": [
                743
            ],
            "workspaceMembers": [
                743
            ],
            "workspaces": [
                693
            ],
            "__typename": [
                4
            ]
        },
        "UserApplicationVariableValue": {
            "description": [
                4
            ],
            "isDeprecated": [
                1
            ],
            "isRequired": [
                1
            ],
            "isSecret": [
                1
            ],
            "key": [
                4
            ],
            "label": [
                4
            ],
            "options": [
                358
            ],
            "type": [
                4
            ],
            "value": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "UserCreditsFallback": {},
        "UserSession": {
            "authProvider": [
                4
            ],
            "city": [
                4
            ],
            "country": [
                4
            ],
            "createdAt": [
                237
            ],
            "expiresAt": [
                237
            ],
            "id": [
                584
            ],
            "ipAddress": [
                4
            ],
            "isCurrent": [
                1
            ],
            "isImpersonating": [
                1
            ],
            "lastActiveAt": [
                237
            ],
            "region": [
                4
            ],
            "userAgent": [
                4
            ],
            "workspaceId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "UserWorkspace": {
            "createdAt": [
                237
            ],
            "deletedAt": [
                237
            ],
            "id": [
                584
            ],
            "inboxNotificationLevel": [
                4
            ],
            "isImpersonating": [
                1
            ],
            "isInboxNotificationPreviewEnabled": [
                1
            ],
            "locale": [
                4
            ],
            "objectRecordsPermissions": [
                436
            ],
            "permissionFlags": [
                454
            ],
            "twoFactorAuthenticationMethodSummary": [
                580
            ],
            "updatedAt": [
                237
            ],
            "user": [
                689
            ],
            "userId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ValidateApprovedAccessDomainInput": {
            "approvedAccessDomainId": [
                584
            ],
            "validationToken": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ValidatePasswordResetToken": {
            "email": [
                4
            ],
            "hasPassword": [
                1
            ],
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ValidationRule": {
            "description": [
                4
            ],
            "errorFieldMetadataId": [
                584
            ],
            "expression": [
                4
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "message": [
                4
            ],
            "name": [
                4
            ],
            "objectMetadataId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "VerificationRecord": {
            "key": [
                4
            ],
            "priority": [
                9
            ],
            "status": [
                4
            ],
            "type": [
                4
            ],
            "value": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "VerifyEmailAndGetLoginToken": {
            "loginToken": [
                108
            ],
            "workspaceUrls": [
                752
            ],
            "__typename": [
                4
            ]
        },
        "VerifyTwoFactorAuthenticationMethod": {
            "backupCodes": [
                4
            ],
            "success": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "VersionDistributionEntry": {
            "count": [
                2
            ],
            "version": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "View": {
            "anyFieldFilterValue": [
                4
            ],
            "applicationId": [
                584
            ],
            "calendarEndFieldMetadataId": [
                584
            ],
            "calendarFieldMetadataId": [
                584
            ],
            "calendarLayout": [
                702
            ],
            "createdAt": [
                237
            ],
            "createdByUserWorkspaceId": [
                584
            ],
            "groupLoadLimit": [
                2
            ],
            "icon": [
                4
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isCompact": [
                1
            ],
            "isCustom": [
                1
            ],
            "isPrivate": [
                1
            ],
            "isSystemSideEffect": [
                1
            ],
            "kanbanAggregateOperation": [
                33
            ],
            "kanbanAggregateOperationFieldMetadataId": [
                584
            ],
            "kanbanColumnWidth": [
                2
            ],
            "key": [
                719
            ],
            "listPinnedFieldMetadataId": [
                584
            ],
            "mainGroupByFieldMetadataId": [
                584
            ],
            "name": [
                4
            ],
            "objectMetadataId": [
                584
            ],
            "openRecordIn": [
                720
            ],
            "position": [
                9
            ],
            "presetFilter": [
                721
            ],
            "shouldDisplayGroupsAsTabs": [
                1
            ],
            "shouldHideEmptyGroups": [
                1
            ],
            "type": [
                724
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "viewFieldGroups": [
                705
            ],
            "viewFields": [
                704
            ],
            "viewFilterGroups": [
                715
            ],
            "viewFilters": [
                714
            ],
            "viewGroups": [
                718
            ],
            "viewSorts": [
                722
            ],
            "workspaceId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ViewCalendarLayout": {},
        "ViewConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "ViewField": {
            "aggregateOperation": [
                33
            ],
            "applicationId": [
                584
            ],
            "createdAt": [
                237
            ],
            "fieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isCanonical": [
                1
            ],
            "isOverridden": [
                1
            ],
            "isSystemSideEffect": [
                1
            ],
            "isVisible": [
                1
            ],
            "label": [
                4
            ],
            "position": [
                9
            ],
            "relationScope": [
                706
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "size": [
                9
            ],
            "universalIdentifier": [
                584
            ],
            "updatedAt": [
                237
            ],
            "viewFieldGroupId": [
                584
            ],
            "viewId": [
                584
            ],
            "workspaceId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ViewFieldGroup": {
            "createdAt": [
                237
            ],
            "id": [
                584
            ],
            "isActive": [
                1
            ],
            "isOverridden": [
                1
            ],
            "isVisible": [
                1
            ],
            "name": [
                4
            ],
            "position": [
                9
            ],
            "updatedAt": [
                237
            ],
            "viewFields": [
                704
            ],
            "viewId": [
                584
            ],
            "workspaceId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ViewFieldRelationScope": {
            "aggregateOperation": [
                33
            ],
            "filterGroups": [
                708
            ],
            "filters": [
                707
            ],
            "limit": [
                2
            ],
            "sorts": [
                712
            ],
            "__typename": [
                4
            ]
        },
        "ViewFieldRelationScopeFilter": {
            "fieldMetadataId": [
                584
            ],
            "filterGroupId": [
                584
            ],
            "id": [
                584
            ],
            "operand": [
                717
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "value": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "ViewFieldRelationScopeFilterGroup": {
            "id": [
                584
            ],
            "logicalOperator": [
                716
            ],
            "parentFilterGroupId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ViewFieldRelationScopeFilterGroupInput": {
            "id": [
                584
            ],
            "logicalOperator": [
                716
            ],
            "parentFilterGroupId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ViewFieldRelationScopeFilterInput": {
            "fieldMetadataId": [
                584
            ],
            "filterGroupId": [
                584
            ],
            "id": [
                584
            ],
            "operand": [
                717
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "value": [
                358
            ],
            "__typename": [
                4
            ]
        },
        "ViewFieldRelationScopeInput": {
            "aggregateOperation": [
                33
            ],
            "filterGroups": [
                709
            ],
            "filters": [
                710
            ],
            "limit": [
                2
            ],
            "sorts": [
                713
            ],
            "__typename": [
                4
            ]
        },
        "ViewFieldRelationScopeSort": {
            "direction": [
                723
            ],
            "fieldMetadataId": [
                584
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ViewFieldRelationScopeSortInput": {
            "direction": [
                723
            ],
            "fieldMetadataId": [
                584
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "ViewFilter": {
            "createdAt": [
                237
            ],
            "fieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "operand": [
                717
            ],
            "positionInViewFilterGroup": [
                9
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "updatedAt": [
                237
            ],
            "value": [
                358
            ],
            "viewFilterGroupId": [
                584
            ],
            "viewId": [
                584
            ],
            "workspaceId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ViewFilterGroup": {
            "createdAt": [
                237
            ],
            "id": [
                584
            ],
            "logicalOperator": [
                716
            ],
            "parentViewFilterGroupId": [
                584
            ],
            "positionInViewFilterGroup": [
                9
            ],
            "updatedAt": [
                237
            ],
            "viewId": [
                584
            ],
            "workspaceId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ViewFilterGroupLogicalOperator": {},
        "ViewFilterOperand": {},
        "ViewGroup": {
            "createdAt": [
                237
            ],
            "fieldValue": [
                4
            ],
            "id": [
                584
            ],
            "isVisible": [
                1
            ],
            "position": [
                9
            ],
            "updatedAt": [
                237
            ],
            "viewId": [
                584
            ],
            "workspaceId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ViewKey": {},
        "ViewOpenRecordIn": {},
        "ViewPresetFilter": {},
        "ViewSort": {
            "createdAt": [
                237
            ],
            "direction": [
                723
            ],
            "fieldMetadataId": [
                584
            ],
            "id": [
                584
            ],
            "relationTargetFieldMetadataId": [
                584
            ],
            "subFieldName": [
                4
            ],
            "updatedAt": [
                237
            ],
            "viewId": [
                584
            ],
            "workspaceId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "ViewSortDirection": {},
        "ViewType": {},
        "Webhook": {
            "applicationId": [
                584
            ],
            "createdAt": [
                237
            ],
            "deletedAt": [
                237
            ],
            "description": [
                4
            ],
            "id": [
                584
            ],
            "operations": [
                4
            ],
            "role": [
                495
            ],
            "secret": [
                4
            ],
            "targetUrl": [
                4
            ],
            "updatedAt": [
                237
            ],
            "__typename": [
                4
            ]
        },
        "WidgetConfiguration": {
            "on_AggregateChartConfiguration": [
                32
            ],
            "on_BarChartConfiguration": [
                117
            ],
            "on_CalendarConfiguration": [
                153
            ],
            "on_CallRecordingSummaryConfiguration": [
                157
            ],
            "on_CallRecordingTranscriptConfiguration": [
                158
            ],
            "on_ChatConfiguration": [
                166
            ],
            "on_ChatThreadsConfiguration": [
                169
            ],
            "on_EmailThreadConfiguration": [
                266
            ],
            "on_EmailsConfiguration": [
                270
            ],
            "on_FieldConfiguration": [
                298
            ],
            "on_FieldRichTextConfiguration": [
                306
            ],
            "on_FieldsConfiguration": [
                307
            ],
            "on_FieldsGroupFromRelationConfiguration": [
                308
            ],
            "on_FilesConfiguration": [
                314
            ],
            "on_FormFieldConfiguration": [
                317
            ],
            "on_FrontComponentConfiguration": [
                319
            ],
            "on_IframeConfiguration": [
                339
            ],
            "on_LineChartConfiguration": [
                362
            ],
            "on_MessageCampaignBodyConfiguration": [
                388
            ],
            "on_MessageCampaignDetailsConfiguration": [
                389
            ],
            "on_NotesConfiguration": [
                420
            ],
            "on_PieChartConfiguration": [
                455
            ],
            "on_RecordTableConfiguration": [
                485
            ],
            "on_StandaloneRichTextConfiguration": [
                546
            ],
            "on_TasksConfiguration": [
                559
            ],
            "on_TimelineConfiguration": [
                563
            ],
            "on_ViewConfiguration": [
                703
            ],
            "on_WorkflowConfiguration": [
                730
            ],
            "on_WorkflowRunConfiguration": [
                731
            ],
            "on_WorkflowVersionConfiguration": [
                732
            ],
            "__typename": [
                4
            ]
        },
        "WidgetConfigurationType": {},
        "WidgetType": {},
        "WorkflowActionType": {},
        "WorkflowConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "WorkflowRunConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "WorkflowVersionConfiguration": {
            "configurationType": [
                727
            ],
            "__typename": [
                4
            ]
        },
        "Workspace": {
            "activationStatus": [
                734
            ],
            "aiAdditionalInstructions": [
                4
            ],
            "aiAgentModelTier": [
                41
            ],
            "aiChatAssistantProfile": [
                35
            ],
            "aiChatDirectMessageAssistantMode": [
                34
            ],
            "aiChatInboxAssistantMode": [
                34
            ],
            "aiChatModelTier": [
                41
            ],
            "aiDataPolicy": [
                39
            ],
            "aiEvaluationModelId": [
                4
            ],
            "aiModelIdByTier": [
                358
            ],
            "allowImpersonation": [
                1
            ],
            "allowedEmbeddingOrigins": [
                4
            ],
            "billingCustomer": [
                125
            ],
            "billingEntitlements": [
                127
            ],
            "billingSubscriptions": [
                140
            ],
            "createdAt": [
                237
            ],
            "currentBillingSubscription": [
                140
            ],
            "customDomain": [
                4
            ],
            "databaseSchema": [
                4
            ],
            "defaultRole": [
                495
            ],
            "deletedAt": [
                237
            ],
            "displayName": [
                4
            ],
            "editableProfileFields": [
                4
            ],
            "eventLogRetentionDays": [
                9
            ],
            "featureFlags": [
                295
            ],
            "hasValidEnterpriseValidityToken": [
                1
            ],
            "hasValidSignedEnterpriseKey": [
                1
            ],
            "id": [
                584
            ],
            "iframeMediaPermissions": [
                340
            ],
            "installedApplications": [
                62
            ],
            "inviteHash": [
                4
            ],
            "isAutoModelSelectionEnabled": [
                1
            ],
            "isCampaignClickTrackingEnabled": [
                1
            ],
            "isCampaignOpenTrackingEnabled": [
                1
            ],
            "isCustomDomainEnabled": [
                1
            ],
            "isGoogleAuthBypassEnabled": [
                1
            ],
            "isGoogleAuthEnabled": [
                1
            ],
            "isInternalImportEnabled": [
                1
            ],
            "isInternalMessagesImportEnabled": [
                1
            ],
            "isMicrosoftAuthBypassEnabled": [
                1
            ],
            "isMicrosoftAuthEnabled": [
                1
            ],
            "isPasswordAuthBypassEnabled": [
                1
            ],
            "isPasswordAuthEnabled": [
                1
            ],
            "isPublicInviteLinkEnabled": [
                1
            ],
            "isTrialAvailable": [
                1
            ],
            "isTwoFactorAuthenticationEnforced": [
                1
            ],
            "logo": [
                4
            ],
            "logoFileId": [
                584
            ],
            "metadataVersion": [
                9
            ],
            "subdomain": [
                4
            ],
            "trashRetentionDays": [
                9
            ],
            "updatedAt": [
                237
            ],
            "viewFields": [
                704
            ],
            "viewFilterGroups": [
                715
            ],
            "viewFilters": [
                714
            ],
            "viewGroups": [
                718
            ],
            "viewSorts": [
                722
            ],
            "views": [
                701
            ],
            "workspaceCustomApplication": [
                62
            ],
            "workspaceCustomApplicationId": [
                4
            ],
            "workspaceDiscoverability": [
                739
            ],
            "workspaceMembersCount": [
                9
            ],
            "workspaceUrls": [
                752
            ],
            "__typename": [
                4
            ]
        },
        "WorkspaceActivationStatus": {},
        "WorkspaceAiStats": {
            "conversationsCount": [
                2
            ],
            "skillsCount": [
                2
            ],
            "toolsCount": [
                2
            ],
            "__typename": [
                4
            ]
        },
        "WorkspaceCompanyEnrichmentOutcome": {},
        "WorkspaceCompanyEnrichmentResult": {
            "enrichment": [
                358
            ],
            "outcome": [
                736
            ],
            "personEnrichment": [
                358
            ],
            "personOutcome": [
                750
            ],
            "__typename": [
                4
            ]
        },
        "WorkspaceCreationDefaultsDTO": {
            "displayName": [
                4
            ],
            "subdomain": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "WorkspaceDiscoverability": {},
        "WorkspaceFromInviteHash": {
            "allowImpersonation": [
                1
            ],
            "displayName": [
                4
            ],
            "id": [
                584
            ],
            "logo": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "WorkspaceInvitation": {
            "email": [
                4
            ],
            "expiresAt": [
                237
            ],
            "id": [
                584
            ],
            "roleId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "WorkspaceInviteHashValid": {
            "isValid": [
                1
            ],
            "__typename": [
                4
            ]
        },
        "WorkspaceMember": {
            "avatarUrl": [
                4
            ],
            "calendarStartDay": [
                2
            ],
            "colorScheme": [
                4
            ],
            "dateFormat": [
                745
            ],
            "id": [
                584
            ],
            "locale": [
                4
            ],
            "name": [
                321
            ],
            "numberFormat": [
                746
            ],
            "openRecordIn": [
                440
            ],
            "roles": [
                495
            ],
            "timeFormat": [
                747
            ],
            "timeZone": [
                4
            ],
            "uiScale": [
                4
            ],
            "userEmail": [
                4
            ],
            "userId": [
                584
            ],
            "userWorkspaceId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "WorkspaceMemberApplicationVariables": {
            "userWorkspaceId": [
                584
            ],
            "variables": [
                690
            ],
            "workspaceMemberId": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "WorkspaceMemberDateFormatEnum": {},
        "WorkspaceMemberNumberFormatEnum": {},
        "WorkspaceMemberTimeFormatEnum": {},
        "WorkspaceMigration": {
            "actions": [
                358
            ],
            "applicationUniversalIdentifier": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "WorkspaceNameAndId": {
            "displayName": [
                4
            ],
            "id": [
                584
            ],
            "__typename": [
                4
            ]
        },
        "WorkspacePersonEnrichmentOutcome": {},
        "WorkspaceSetupChatOutcome": {},
        "WorkspaceUrls": {
            "customUrl": [
                4
            ],
            "subdomainUrl": [
                4
            ],
            "__typename": [
                4
            ]
        },
        "WorkspaceUrlsAndId": {
            "id": [
                584
            ],
            "workspaceUrls": [
                752
            ],
            "__typename": [
                4
            ]
        }
    }
}