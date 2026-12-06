const sorts = {
  newest: (a, b) =>
    Number(b.isNew) - Number(a.isNew) ||
    b.publishedAt.localeCompare(a.publishedAt),
  oldest: (a, b) =>
    Number(a.isNew) - Number(b.isNew) ||
    a.publishedAt.localeCompare(b.publishedAt),
  cheap: (a, b) => a.priceRub - b.priceRub,
  expensive: (a, b) => b.priceRub - a.priceRub,
  popular: (a, b) => b.rating - a.rating,
  unpopular: (a, b) => a.rating - b.rating,
};

export function filterGoods(goods, filters, sort) {
  const minimum = filters.min === '' ? 0 : Number(filters.min);
  const maximum = filters.max === '' ? Infinity : Number(filters.max);
  return goods
    .filter(
      (product) =>
        product.priceRub >= minimum &&
        product.priceRub <= maximum &&
        (!filters.categories.length ||
          filters.categories.includes(product.category)) &&
        (!filters.colors.length || filters.colors.includes(product.color)),
    )
    .sort((a, b) => sorts[sort](a, b) || a.id - b.id);
}
