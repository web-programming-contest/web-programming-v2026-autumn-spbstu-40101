export function validateCheckout(values) {
  const errors = {};
  if (!values.phone.trim()) {
    errors.phone = 'Укажите номер телефона';
  }
  if (
    values.email.trim() &&
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())
  ) {
    errors.email = 'Укажите корректный адрес почты';
  }
  if (values.fulfillment === 'delivery' && !values.address.trim()) {
    errors.address = 'Укажите адрес доставки';
  }
  if (!values.payment) {
    errors.payment = 'Выберите способ оплаты';
  }
  return errors;
}
