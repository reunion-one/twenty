import { useNumberFormat } from '@/localization/hooks/useNumberFormat';
import { formatToShortNumberWithFormat } from '@/localization/lakh-crore/formatToShortNumberWithFormat';
import { useNumberFieldDisplay } from '@/object-record/record-field/ui/meta-types/hooks/useNumberFieldDisplay';
import { isDefined } from 'twenty-shared/utils';
import { Text } from 'twenty-ui/primitives/typography';

export const NumberFieldDisplay = () => {
  const { fieldValue, fieldDefinition } = useNumberFieldDisplay();
  const type = fieldDefinition.metadata.settings?.type;
  const decimals = fieldDefinition.metadata.settings?.decimals;
  const { formatNumber, numberFormat } = useNumberFormat();

  if (!isDefined(fieldValue)) {
    return <Text truncate />;
  }

  const numericValue = Number(fieldValue);
  let formattedValue: string;

  if (type === 'percentage') {
    formattedValue = `${formatNumber(numericValue * 100, { decimals })}%`;
  } else if (type === 'shortNumber') {
    formattedValue = formatToShortNumberWithFormat(numericValue, numberFormat);
  } else {
    formattedValue = formatNumber(numericValue, { decimals });
  }

  return <Text truncate>{formattedValue}</Text>;
};
