import { BaseChip } from '@/ui/input/components/BaseChip';
import { useSearchVariable } from '@/workflow/workflow-variables/hooks/useSearchVariable';
import { useLingui } from '@lingui/react/macro';
import { isDefined } from 'twenty-shared/utils';
import { extractRawVariableNamePart } from 'twenty-shared/workflow';
import { IconAlertTriangle } from 'twenty-ui/icon';
import { useTheme } from 'twenty-ui/theme';

type VariableChipProps = {
  rawVariableName: string;
  onRemove?: () => void;
  isFullRecord?: boolean;
};

export const VariableChip = ({
  rawVariableName,
  onRemove,
  isFullRecord = false,
}: VariableChipProps) => {
  const { t } = useLingui();
  const theme = useTheme();

  const { variableLabel, variablePathLabel, missingTriggerNames } =
    useSearchVariable({
      stepId: extractRawVariableNamePart({
        rawVariableName,
        part: 'stepId',
      }),
      rawVariableName,
      isFullRecord,
    });

  const isVariableNotFound = !isDefined(variableLabel);
  const label = isVariableNotFound ? t`Not Found` : variableLabel;
  const hasWarning = (missingTriggerNames?.length ?? 0) > 0;
  const missing = missingTriggerNames?.join(', ') ?? '';
  const title = isVariableNotFound
    ? t`Variable not found`
    : hasWarning
      ? t`Unavailable from: ${missing}`
      : variablePathLabel;

  return (
    <BaseChip
      label={label}
      title={title}
      onRemove={onRemove}
      removeAriaLabel={t`Remove variable`}
      danger={isVariableNotFound}
      leftIcon={
        isVariableNotFound || hasWarning ? (
          <IconAlertTriangle
            size={theme.icon.size.sm}
            stroke={theme.icon.stroke.sm}
            color={isVariableNotFound ? theme.color.red : theme.color.orange}
          />
        ) : undefined
      }
    />
  );
};
