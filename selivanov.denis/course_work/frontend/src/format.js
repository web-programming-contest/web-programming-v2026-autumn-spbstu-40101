export const formatPrice = new Intl.NumberFormat('ru-RU', {
  style: 'currency',
  currency: 'RUB',
  maximumFractionDigits: 0,
}).format;

export const formatRating = new Intl.NumberFormat('ru-RU', {
  maximumFractionDigits: 1,
}).format;
