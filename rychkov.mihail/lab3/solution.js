export function maxSlidingWindow(arr, k) {
  if (arr === null || arr.length < k || k < 1) {
    return [];
  }

  const wnd = [];
  const insert = (idx) => {
    for (let i = wnd.length - 1; i >= 0; i--) {
      if (arr[wnd[i]] > arr[idx]) {
        break;
      }
      wnd.pop();
    }
    wnd.push(idx);
  };
  for (let i = 0; i < k - 1; i++) {
    insert(i);
  }

  const res = Array(Math.max(0, arr.length - k + 1));
  for (let i = 0; i < res.length; i++) {
    if (wnd[0] < i) {
      wnd.shift();
    }
    insert(i + k - 1);
    res[i] = arr[wnd[0]];
  }
  return res;
}
