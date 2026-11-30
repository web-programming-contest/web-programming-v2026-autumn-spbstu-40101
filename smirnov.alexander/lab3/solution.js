export function chunkArray(arr, size) {
  if (!Array.isArray(arr)) {
    throw new TypeError('Первый аргумент должен быть массивом.');
  }

  if (!Number.isInteger(size) || size <= 0) {
    throw new RangeError(
      'Размер подмассива должен быть целым числом и больше нуля.',
    );
  }

  const result = [];

  for (let i = 0; i < arr.length; i += size) {
    const chunk = arr.slice(i, i + size);
    result.push(chunk);
  }

  return result;
}
