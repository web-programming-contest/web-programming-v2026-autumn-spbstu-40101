export function isIsogram(str) {
  const seen = new Set();

  for (const char of String(str).toLowerCase()) {
    if (!/\p{L}/u.test(char)) {
      continue;
    }
    if (seen.has(char)) {
      return false;
    }
    seen.add(char);
  }

  return true;
}
