import { CommandMenuItemSwitch } from '@/command-menu/components/CommandMenuItemSwitch';
import { useCardFieldsSettings } from '@/page-layout/widgets/field/card-fields/useCardFieldsSettings';
import { NewFieldDefaultVisibilitySwitch } from '@/side-panel/pages/page-layout/components/NewFieldDefaultVisibilitySwitch';
import { useUpdateCurrentWidgetConfig } from '@/side-panel/pages/page-layout/hooks/useUpdateCurrentWidgetConfig';
import { SelectableListItem } from '@/ui/layout/selectable-list/components/SelectableListItem';
import { useLingui } from '@lingui/react/macro';
import { isDefined } from 'twenty-shared/utils';
import { IconArrowsDiagonal, IconChevronDown } from 'twenty-ui/icon';

type CardFieldsSwitchesProps = {
  pageLayoutId: string;
};

export const CardFieldsSwitches = ({
  pageLayoutId,
}: CardFieldsSwitchesProps) => {
  const { t } = useLingui();
  const { configuration, widgetInEditMode } =
    useCardFieldsSettings(pageLayoutId);
  const { updateCurrentWidgetConfig } =
    useUpdateCurrentWidgetConfig(pageLayoutId);

  if (!isDefined(widgetInEditMode) || !isDefined(configuration)) {
    return null;
  }

  const isShouldAllowUserToSeeHiddenFieldsToggled =
    configuration.shouldAllowUserToSeeHiddenFields === true;
  const handleToggleShouldAllowUserToSeeHiddenFields = () => {
    updateCurrentWidgetConfig({
      configToUpdate: {
        shouldAllowUserToSeeHiddenFields:
          !isShouldAllowUserToSeeHiddenFieldsToggled,
      },
    });
  };

  return (
    <>
      <SelectableListItem
        itemId="display-more-fields-button"
        onEnter={handleToggleShouldAllowUserToSeeHiddenFields}
      >
        <CommandMenuItemSwitch
          LeftIcon={IconChevronDown}
          text={t`Display "More fields" button`}
          id="display-more-fields-button"
          checked={isShouldAllowUserToSeeHiddenFieldsToggled}
          onCheckedChange={handleToggleShouldAllowUserToSeeHiddenFields}
        />
      </SelectableListItem>
      <SelectableListItem
        itemId="fit-labels-to-content"
        onEnter={() =>
          updateCurrentWidgetConfig({
            configToUpdate: {
              isLabelWidthAutoFit: configuration.isLabelWidthAutoFit !== true,
            },
          })
        }
      >
        <CommandMenuItemSwitch
          id="fit-labels-to-content"
          LeftIcon={IconArrowsDiagonal}
          text={t`Fit labels to content`}
          checked={configuration.isLabelWidthAutoFit === true}
          onCheckedChange={(isLabelWidthAutoFit) =>
            updateCurrentWidgetConfig({
              configToUpdate: { isLabelWidthAutoFit },
            })
          }
        />
      </SelectableListItem>
      <NewFieldDefaultVisibilitySwitch
        pageLayoutId={pageLayoutId}
        widgetId={widgetInEditMode.id}
      />
    </>
  );
};
