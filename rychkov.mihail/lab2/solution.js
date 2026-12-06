export function zipArrays(...arrays) {
  const res = Array(arrays.reduce((len, arr) => Math.max(len, arr.length), 0));
  for (let i = 0; i < res.length; i++) {
    res[i] = arrays.map((cur) => cur[i]);
  }
  return res;
}
