import { CommandMenuItem } from '@/command-menu/components/CommandMenuItem';
import { useCardFieldsSettings } from '@/page-layout/widgets/field/card-fields/useCardFieldsSettings';
import { SidePanelGroup } from '@/side-panel/components/SidePanelGroup';
import { SidePanelList } from '@/side-panel/components/SidePanelList';
import { usePageLayoutSidePanelTarget } from '@/side-panel/pages/page-layout/hooks/usePageLayoutSidePanelTarget';
import { SelectableListItem } from '@/ui/layout/selectable-list/components/SelectableListItem';
import { useLingui } from '@lingui/react/macro';
import { isDefined } from 'twenty-shared/utils';
import { useIcons } from 'twenty-ui/icon/provider';

export const SidePanelCardFieldTargetsSubPage = () => {
  const { t } = useLingui();
  const { getIcon } = useIcons();
  const { pageLayoutId } = usePageLayoutSidePanelTarget();
  const {
    targetObjects,
    openCardFieldsEditor,
    configuration,
    widgetInEditMode,
    visibleFieldCounts,
  } = useCardFieldsSettings(pageLayoutId);

  if (!isDefined(widgetInEditMode) || !isDefined(configuration)) {
    return null;
  }

  const selectableItemIds = targetObjects.map((object) => object.id);

  return (
    <SidePanelList selectableItemIds={selectableItemIds}>
      <SidePanelGroup heading={t`Data and display`}>
        {targetObjects.map((object) => {
          const visibleFieldCount = visibleFieldCounts[object.id];
          return (
            <SelectableListItem
              key={object.id}
              itemId={object.id}
              onEnter={() => openCardFieldsEditor(object)}
            >
              <CommandMenuItem
                id={object.id}
                label={object.labelSingular}
                Icon={getIcon(object.icon)}
                description={t`${visibleFieldCount} visible fields`}
                contextualTextPosition="right"
                hasSubMenu
                onClick={() => openCardFieldsEditor(object)}
              />
            </SelectableListItem>
          );
        })}
      </SidePanelGroup>
    </SidePanelList>
  );
};
