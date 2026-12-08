import { currentWorkspaceMemberState } from '@/auth/states/currentWorkspaceMemberState';
import { SettingsAccountsScopeCard } from '@/settings/accounts/components/SettingsAccountsScopeCard';
import { useUpdateConnectedAccountScope } from '@/settings/accounts/hooks/useUpdateConnectedAccountScope';
import { ConfirmationDialog } from '@/ui/layout/dialog/components/ConfirmationDialog';
import { useDialog } from '@/ui/layout/dialog/hooks/useDialog';
import { useAtomStateValue } from '@/ui/utilities/state/jotai/hooks/useAtomStateValue';
import { useToast } from 'twenty-ui/components/feedback';
import { Section } from 'twenty-ui/components/layout';
import { ConnectedAccountScope } from '~/generated-metadata/graphql';
import { SettingsAccountsCalendarChannelDetails } from '@/settings/accounts/components/SettingsAccountsCalendarChannelDetails';
import { SETTINGS_APP_PREFERENCES_TAB_IDS } from '@/settings/app-preferences/constants/SettingsAppPreferencesTabIds';
import { SettingsConnectedAccountIcon } from '@/settings/accounts/components/SettingsConnectedAccountIcon';
import { SETTINGS_ACCOUNT_GROUP_TAB_LIST_COMPONENT_ID } from '@/settings/app-preferences/constants/SettingsAccountGroupTabListComponentId';
import { useAccountGroupApplicationSettingsTabs } from '@/settings/app-preferences/hooks/useAccountGroupApplicationSettingsTabs';
import { useMyAccountGroups } from '@/settings/app-preferences/hooks/useMyAccountGroups';
import { getConnectedAccountSettingsChannels } from '@/settings/app-preferences/utils/getConnectedAccountSettingsChannels';
import { SettingsApplicationCustomSettingsSection } from '@/settings/applications/components/SettingsApplicationCustomSettingsSection';
import { SettingsPageContainer } from '@/settings/components/SettingsPageContainer';
import { SettingsSectionSkeletonLoader } from '@/settings/components/SettingsSectionSkeletonLoader';
import { SettingsSkeletonLoader } from '@/settings/components/SettingsSkeletonLoader';
import { SettingsPageLayout } from '@/settings/components/layout/SettingsPageLayout';
import { SettingsTabBar } from '@/settings/components/layout/SettingsTabBar';
import { useSettingsActiveTabId } from '@/settings/components/layout/useSettingsActiveTabId';
import { useLingui } from '@lingui/react/macro';
import { Navigate, useParams } from 'react-router-dom';
import { ConnectedAccountProvider, SettingsPath } from 'twenty-shared/types';
import { getSettingsPath, isDefined } from 'twenty-shared/utils';
import { IconCalendarEvent, IconMail } from 'twenty-ui/icon';
import { useTheme } from 'twenty-ui/theme';
import { SettingsAppPreferencesSelectedMessageChannelDetails } from '~/pages/settings/accounts/SettingsAppPreferencesSelectedMessageChannelDetails';

const UNSHARE_CONNECTED_ACCOUNT_MODAL_ID = 'unshare-connected-account-modal';

export const SettingsAccountDetail = () => {
  const { t } = useLingui();
  const theme = useTheme();
  const currentWorkspaceMember = useAtomStateValue(currentWorkspaceMemberState);
  const { openDialog } = useDialog();
  const { enqueueToast } = useToast();
  const { updateConnectedAccountScope, loading: updatingScope } =
    useUpdateConnectedAccountScope();
  const { connectedAccountId } = useParams<{ connectedAccountId: string }>();
  const { groups, loading } = useMyAccountGroups();
  const tabListComponentInstanceId = `${SETTINGS_ACCOUNT_GROUP_TAB_LIST_COMPONENT_ID}-${connectedAccountId}`;

  const group = groups.find((candidate) => candidate.id === connectedAccountId);
  const { messageChannel, calendarChannel } =
    getConnectedAccountSettingsChannels(group?.builtInAccount);
  const { applicationSettingsTabs, loading: applicationSettingsTabsLoading } =
    useAccountGroupApplicationSettingsTabs(group);

  const tabs = [
    isDefined(messageChannel)
      ? { id: 'emails', title: t`Emails`, Icon: IconMail }
      : undefined,
    isDefined(calendarChannel)
      ? { id: 'calendar', title: t`Calendar`, Icon: IconCalendarEvent }
      : undefined,
    ...applicationSettingsTabs.map(({ tab }) => tab),
  ].filter(isDefined);

  const activeTabId = useSettingsActiveTabId(
    tabListComponentInstanceId,
    tabs.map((tab) => tab.id),
  );

  const activeApplicationSettingsTab = applicationSettingsTabs.find(
    ({ tab }) => tab.id === activeTabId,
  );

  if (!loading && !applicationSettingsTabsLoading && tabs.length === 0) {
    return (
      <Navigate to={getSettingsPath(SettingsPath.AppPreferences)} replace />
    );
  }

  if (!isDefined(group)) {
    return <SettingsSkeletonLoader />;
  }

  const builtInAccount = group.builtInAccount;
  const canUpdateScope =
    (activeTabId === 'emails' || activeTabId === 'calendar') &&
    isDefined(builtInAccount) &&
    builtInAccount.userWorkspaceId ===
      currentWorkspaceMember?.userWorkspaceId &&
    (builtInAccount.provider === ConnectedAccountProvider.GOOGLE ||
      builtInAccount.provider === ConnectedAccountProvider.MICROSOFT ||
      builtInAccount.provider === ConnectedAccountProvider.IMAP_SMTP_CALDAV);

  const handleScopeUpdate = async (scope: ConnectedAccountScope) => {
    if (!isDefined(builtInAccount)) {
      return;
    }

    try {
      await updateConnectedAccountScope(builtInAccount.id, scope);
    } catch {
      enqueueToast({
        status: 'error',
        children: t`Failed to update account access.`,
      });
    }
  };

  const handleScopeChange = (scope: ConnectedAccountScope) => {
    if (scope === builtInAccount?.scope) {
      return;
    }

    if (
      scope === ConnectedAccountScope.USER &&
      builtInAccount?.scope === ConnectedAccountScope.WORKSPACE
    ) {
      openDialog(UNSHARE_CONNECTED_ACCOUNT_MODAL_ID);

      return;
    }

    void handleScopeUpdate(scope);
  };

  const ProviderIcon = SettingsConnectedAccountIcon({
    account: group.builtInAccount ?? group.appAccounts[0],
  });

  const renderContent = () => {
    if (activeTabId === 'emails' && isDefined(messageChannel)) {
      return (
        <SettingsAppPreferencesSelectedMessageChannelDetails
          messageChannel={messageChannel}
        />
      );
    }

    if (activeTabId === 'calendar' && isDefined(calendarChannel)) {
      return (
        <SettingsAccountsCalendarChannelDetails
          calendarChannel={calendarChannel}
        />
      );
    }

    if (isDefined(activeApplicationSettingsTab)) {
      return (
        <SettingsApplicationCustomSettingsSection
          frontComponentId={activeApplicationSettingsTab.frontComponentId}
        />
      );
    }

    return <SettingsSectionSkeletonLoader />;
  };

  return (
    <SettingsPageLayout
      title={group.handle}
      icon={<ProviderIcon size={theme.icon.size.md} />}
      links={[
        {
          children: t`User`,
          href: getSettingsPath(SettingsPath.ProfilePage),
        },
        {
          children: t`Apps preferences`,
          href: getSettingsPath(
            SettingsPath.AppPreferences,
            undefined,
            undefined,
            SETTINGS_APP_PREFERENCES_TAB_IDS.ACCOUNTS,
          ),
        },
        { children: group.handle },
      ]}
      secondaryBar={
        tabs.length > 0 ? (
          <SettingsTabBar
            aria-label={t`Account settings`}
            tabs={tabs}
            componentInstanceId={tabListComponentInstanceId}
          />
        ) : undefined
      }
    >
      <SettingsPageContainer>
        {renderContent()}
        {canUpdateScope && isDefined(builtInAccount) && (
          <Section.Root>
            <Section.Header
              title={t`Access`}
              description={t`Choose who can use this account`}
            />
            <SettingsAccountsScopeCard
              value={builtInAccount.scope}
              onChange={handleScopeChange}
              disabled={updatingScope}
            />
          </Section.Root>
        )}
      </SettingsPageContainer>
      <ConfirmationDialog
        dialogId={UNSHARE_CONNECTED_ACCOUNT_MODAL_ID}
        title={t`Stop sharing this account?`}
        subtitle={t`Other members, AI agents and new workflow steps will lose access to this account. Workflows already sending from it will keep working.`}
        onConfirmClick={() => handleScopeUpdate(ConnectedAccountScope.USER)}
        confirmButtonText={t`Stop sharing`}
        confirmButtonColor="danger"
        loading={updatingScope}
      />
    </SettingsPageLayout>
  );
};
