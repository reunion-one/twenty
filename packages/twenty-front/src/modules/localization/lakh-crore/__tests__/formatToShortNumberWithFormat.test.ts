import { NumberFormat } from '@/localization/constants/NumberFormat';
import { LakhAndCroreMaskedNumber } from '@/localization/lakh-crore/LakhAndCroreMaskedNumber';
import { formatToShortNumberWithFormat } from '@/localization/lakh-crore/formatToShortNumberWithFormat';
import { formatNumber } from '@/localization/utils/formatNumber';
import { formatToShortNumber } from 'twenty-shared/utils';

describe('@custom lakh and crore number format', () => {
  it.each([
    [1234567.89, 2, '12,34,567.89'],
    [12345678, 0, '1,23,45,678'],
  ])('formats %s with %s decimals as %s', (value, decimals, expected) => {
    expect(
      formatNumber(value, { format: NumberFormat.LAKH_AND_CRORE, decimals }),
    ).toBe(expected);
  });

  it.each([
    [999, '999'],
    [1500, '1.5K'],
    [99949, '99.9K'],
    [99999, '1L'],
    [1230000, '12.3L'],
    [9999999, '1Cr'],
    [12000000, '1.2Cr'],
    [12345000000, '1,234.5Cr'],
    [-1230000, '-12.3L'],
    [115000, '1.2L'],
  ])('shortens %s to %s', (value, expected) => {
    expect(
      formatToShortNumberWithFormat(value, NumberFormat.LAKH_AND_CRORE),
    ).toBe(expected);
  });

  it.each([
    [1234567, 2, '12.35L'],
    [99999, 2, '1L'],
    [12000000, 0, '1Cr'],
    [-12345000000, 1, '-1,234.5Cr'],
    [1.005, 2, '1.01'],
  ])('abbreviates %s with %s decimals as %s', (value, decimals, expected) => {
    expect(
      formatNumber(value, {
        format: NumberFormat.LAKH_AND_CRORE,
        abbreviate: true,
        decimals,
      }),
    ).toBe(expected);
  });

  it('preserves the shared formatter output for other formats', () => {
    expect(
      formatToShortNumberWithFormat(1234567, NumberFormat.COMMAS_AND_DOT),
    ).toBe(formatToShortNumber(1234567));
  });

  it('groups the currency input the Indian way while typing', () => {
    const mask = new LakhAndCroreMaskedNumber({
      thousandsSeparator: ',',
      radix: '.',
      scale: 2,
    });

    mask.resolve('-380000000000.5');

    expect(mask.value).toBe('-3,80,00,00,00,000.5');
  });
});
