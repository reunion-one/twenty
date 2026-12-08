import { NumberFormat } from '@/localization/constants/NumberFormat';
import { formatToShortNumber } from 'twenty-shared/utils';

export const formatLakhAndCroreNumber = (value: number, decimals: number) => {
  const formatter = new Intl.NumberFormat('en-IN', {
    maximumFractionDigits: decimals,
  });
  const absoluteValue = Math.abs(value);
  const roundsBelow = (divisor: number, limit: number) =>
    Number(
      (absoluteValue / divisor).toLocaleString('en-US', {
        maximumFractionDigits: decimals,
        useGrouping: false,
      }),
    ) < limit;
  const format = (divisor: number, suffix: string) =>
    (value < 0 ? '-' : '') + formatter.format(absoluteValue / divisor) + suffix;

  if (roundsBelow(1, 1_000)) {
    return format(1, '');
  }
  if (roundsBelow(1_000, 100)) {
    return format(1_000, 'K');
  }
  if (roundsBelow(1_00_000, 100)) {
    return format(1_00_000, 'L');
  }
  return format(1_00_00_000, 'Cr');
};

export const formatToShortNumberWithFormat = (
  value: number,
  numberFormat?: NumberFormat,
): string =>
  numberFormat === NumberFormat.LAKH_AND_CRORE
    ? formatLakhAndCroreNumber(value, 1)
    : formatToShortNumber(value);
