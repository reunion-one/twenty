import { NumberFormat } from '@/localization/constants/NumberFormat';
import { formatToShortNumber } from 'twenty-shared/utils';

export const formatLakhAndCroreNumber = (value: number, decimals: number) => {
  const sign = value < 0 ? '-' : '';
  const absoluteValue = Math.abs(value);
  const format = (divisor: number, suffix: string) =>
    sign +
    Number((absoluteValue / divisor).toFixed(decimals)).toLocaleString(
      'en-IN',
      {
        maximumFractionDigits: decimals,
      },
    ) +
    suffix;

  if (Number(absoluteValue.toFixed(decimals)) < 1_000) {
    return format(1, '');
  }
  if (Number((absoluteValue / 1_000).toFixed(decimals)) < 100) {
    return format(1_000, 'k');
  }
  if (Number((absoluteValue / 1_00_000).toFixed(decimals)) < 100) {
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
