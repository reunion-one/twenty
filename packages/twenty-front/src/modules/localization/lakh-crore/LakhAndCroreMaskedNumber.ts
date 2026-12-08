import { IMask } from 'react-imask';

export class LakhAndCroreMaskedNumber extends IMask.MaskedNumber {
  override _insertThousandsSeparators(value: string): string {
    const parts = value.split(this.radix);
    parts[0] = parts[0].replace(
      /\B(?=(\d{2})*\d{3}(?!\d))/g,
      this.thousandsSeparator,
    );
    return parts.join(this.radix);
  }
}
