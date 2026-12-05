import { CommandMenuItem } from '@/command-menu/components/CommandMenuItem';
import { useCardFieldsSettings } from '@/page-layout/widgets/field/card-fields/useCardFieldsSettings';
import { SidePanelGroup } from '@/side-panel/components/SidePanelGroup';
import { useSidePanelSubPageHistory } from '@/side-panel/hooks/useSidePanelSubPageHistory';
import { useUpdateCurrentWidgetConfig } from '@/side-panel/pages/page-layout/hooks/useUpdateCurrentWidgetConfig';
import { SelectableListItem } from '@/ui/layout/selectable-list/components/SelectableListItem';
import { useLingui } from '@lingui/react/macro';
import { isDefined } from 'twenty-shared/utils';
import { IconRefreshDot } from 'twenty-ui/icon';

export const CARD_FIELDS_RESET_ITEM_ID = 'reset-card-fields';

export const CardFieldsResetToDefault = ({
  pageLayoutId,
  viewId,
}: {
  pageLayoutId: string;
  viewId: string | undefined;
}) => {
  const { t } = useLingui();
  const { configuration } = useCardFieldsSettings(pageLayoutId);
  const { updateCurrentWidgetConfig } =
    useUpdateCurrentWidgetConfig(pageLayoutId);
  const { goBackFromSidePanelSubPage } = useSidePanelSubPageHistory();

  if (!isDefined(viewId)) {
    return null;
  }

  const handleReset = () => {
    updateCurrentWidgetConfig({
      configToUpdate: {
        cardViewIds: configuration?.cardViewIds?.filter((id) => id !== viewId),
      },
    });
    goBackFromSidePanelSubPage();
  };

  return (
    <SidePanelGroup heading={t`Manage`}>
      <div onClick={(event) => event.stopPropagation()}>
        <SelectableListItem
          itemId={CARD_FIELDS_RESET_ITEM_ID}
          onEnter={handleReset}
        >
          <CommandMenuItem
            id={CARD_FIELDS_RESET_ITEM_ID}
            Icon={IconRefreshDot}
            label={t`Reset to default`}
            onClick={handleReset}
          />
        </SelectableListItem>
      </div>
    </SidePanelGroup>
  );
};
