import { useGetFieldMetadataItemByIdOrThrow } from '@/object-metadata/hooks/useGetFieldMetadataItemById';
import { useGetInitialFilterValue } from '@/object-record/object-filter-dropdown/hooks/useGetInitialFilterValue';
import { useUpsertStepFilterSettings } from '@/workflow/workflow-steps/filters/hooks/useUpsertStepFilterSettings';
import { getStepFilterVariableSelectionSettings } from '@/workflow/workflow-steps/filters/utils/getStepFilterVariableSelectionSettings';
import { type StepOutputSchemaV2 } from '@/workflow/workflow-variables/types/StepOutputSchemaV2';
import { normalizeTriggerVariableName } from '@/workflow/workflow-variables/utils/normalizeTriggerVariableName';
import { searchVariableThroughOutputSchemaV2 } from '@/workflow/workflow-variables/utils/searchVariableThroughOutputSchemaV2';
import {
  type FilterableAndTSVectorFieldType,
  type StepFilter,
} from 'twenty-shared/types';
import { isDefined } from 'twenty-shared/utils';

export const useUpdateStepFilterFromVariable = ({
  stepFilter,
}: {
  stepFilter: StepFilter;
}) => {
  const { upsertStepFilterSettings } = useUpsertStepFilterSettings();
  const { getFieldMetadataItemByIdOrThrow } =
    useGetFieldMetadataItemByIdOrThrow();
  const { getInitialFilterValue } = useGetInitialFilterValue();

  const updateStepFilterFromVariable = ({
    rawVariableName,
    isFullRecord,
    stepOutputSchema,
  }: {
    rawVariableName: string;
    isFullRecord: boolean;
    stepOutputSchema: StepOutputSchemaV2;
  }) => {
    const variableName = normalizeTriggerVariableName(rawVariableName);
    const { variableType, fieldMetadataId, compositeFieldSubFieldName } =
      searchVariableThroughOutputSchemaV2({
        stepOutputSchema,
        stepType: stepOutputSchema.type,
        rawVariableName: variableName,
        isFullRecord,
      });
    const { fieldMetadataItem: filterFieldMetadataItem } = isDefined(
      fieldMetadataId,
    )
      ? getFieldMetadataItemByIdOrThrow(fieldMetadataId)
      : { fieldMetadataItem: undefined };
    const variableSelectionSettings = getStepFilterVariableSelectionSettings({
      rawVariableName: variableName,
      isFullRecord,
      variableType,
      fieldMetadataId,
      fieldMetadataType: filterFieldMetadataItem?.type,
      compositeFieldSubFieldName,
    });
    const { value } = getInitialFilterValue(
      variableSelectionSettings.type as FilterableAndTSVectorFieldType,
      variableSelectionSettings.operand,
    );

    upsertStepFilterSettings({
      stepFilterToUpsert: {
        ...stepFilter,
        ...variableSelectionSettings,
        value,
      },
    });
  };

  return { updateStepFilterFromVariable };
};
