export function toBinary(num) {
  if (!Number.isInteger(num) || num < 0) {
    throw new RangeError('Нужно неотрицательное целое число.');
  }

  if (num === 0) {
    return '0';
  }

  let value = num;
  let result = '';

  while (value > 0) {
    const remainder = value % 2;
    result = remainder + result;
    value = (value - remainder) / 2;
  }

  return result;
}
