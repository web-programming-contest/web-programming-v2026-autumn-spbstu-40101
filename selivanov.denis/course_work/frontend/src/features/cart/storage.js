export const MAX_QUANTITY = 999;

export function parseCart(raw) {
  return parseCartState(raw).items;
}

export function parseCartState(raw) {
  try {
    const data = JSON.parse(raw);
    const entries = Array.isArray(data) ? data : data?.items;
    if (!Array.isArray(entries)) {
      return {items: [], completedOrders: []};
    }
    const quantities = new Map();
    for (const entry of entries) {
      if (
        !Number.isSafeInteger(entry?.productId) ||
        entry.productId < 1 ||
        !Number.isSafeInteger(entry.quantity) ||
        entry.quantity < 1
      ) {
        continue;
      }
      const quantity = Math.min(
        MAX_QUANTITY,
        (quantities.get(entry.productId) ?? 0) + entry.quantity,
      );
      quantities.set(entry.productId, quantity);
    }
    const completedOrders = Array.isArray(data?.completedOrders)
      ? [
          ...new Set(
            data.completedOrders.filter(
              (number) => Number.isSafeInteger(number) && number > 0,
            ),
          ),
        ]
      : [];
    return {
      items: [...quantities].map(([productId, quantity]) => ({
        productId,
        quantity,
      })),
      completedOrders,
    };
  } catch {
    return {items: [], completedOrders: []};
  }
}
