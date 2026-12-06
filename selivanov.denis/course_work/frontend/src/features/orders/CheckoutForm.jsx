import {useRef, useState} from 'react';
import {apiRequest} from '../../api/client.js';
import {useAuth} from '../auth/AuthProvider.jsx';
import {useCart} from '../cart/CartProvider.jsx';
import {prepareOrderAttempt, clearOrderAttempt} from './attempt.js';
import {validateCheckout} from './validation.js';

export default function CheckoutForm({disabled, onSuccess}) {
  const {user, expireSession} = useAuth();
  const {items, completeOrder} = useCart();
  const [values, setValues] = useState({
    phone: '',
    email: '',
    fulfillment: 'pickup',
    address: '',
    payment: '',
    giftWrap: false,
  });
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState('');
  const [pending, setPending] = useState(false);
  const sending = useRef(false);

  function change(event) {
    const {name, value, checked, type} = event.target;
    setValues((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setErrors((previous) => {
      const next = {...previous};
      delete next[name];
      if (name === 'fulfillment') {
        delete next.address;
      }
      return next;
    });
  }

  async function submit(event) {
    event.preventDefault();
    if (sending.current || disabled || !items.length) {
      return;
    }
    const invalid = validateCheckout(values);
    setErrors(invalid);
    setMessage('');
    const firstField = Object.keys(invalid)[0];
    if (firstField) {
      event.currentTarget.elements.namedItem(firstField).focus();
      return;
    }

    sending.current = true;
    setPending(true);
    const purchasedItems = items.map((item) => ({...item}));
    const body = {
      items: purchasedItems,
      phone: values.phone.trim(),
      ...(values.email.trim() && {email: values.email.trim()}),
      fulfillment: values.fulfillment,
      ...(values.fulfillment === 'delivery' && {
        address: values.address.trim(),
      }),
      payment: values.payment,
      giftWrap: values.giftWrap,
    };

    try {
      let requestId;
      try {
        requestId = await prepareOrderAttempt(user.id, body);
      } catch {
        setMessage(
          'Не удалось подготовить отправку. Разрешите хранение данных в браузере и попробуйте ещё раз.',
        );
        return;
      }
      const order = await apiRequest('/orders', {
        method: 'POST',
        body,
        requestId,
      });
      const cleaned =
        (await completeOrder(order.number, purchasedItems)) &&
        clearOrderAttempt(user.id, requestId);
      onSuccess({order, purchasedItems, requestId, cleaned});
    } catch (error) {
      if (error.cause === 401) {
        expireSession();
      } else if (error.cause === 400 || error.cause === 409) {
        setMessage(error.message);
      } else {
        setMessage(
          'Не удалось подтвердить заказ. Проверьте соединение и повторите отправку с теми же данными.',
        );
      }
    } finally {
      sending.current = false;
      setPending(false);
    }
  }

  return (
    <section className="checkout-section" aria-labelledby="checkout-title">
      <h2 id="checkout-title">Оформление заказа</h2>
      <form
        className="checkout-form"
        onSubmit={submit}
        noValidate
        aria-busy={pending}
      >
        <fieldset disabled={pending}>
          <legend className="visually-hidden">Данные заказа</legend>
          <div className="checkout-fields">
            <div className="form-field">
              <label htmlFor="checkout-phone">
                Телефон <span aria-hidden="true">*</span>
              </label>
              <input
                id="checkout-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                required
                value={values.phone}
                onChange={change}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={
                  errors.phone ? 'checkout-phone-error' : undefined
                }
              />
              {errors.phone && (
                <p id="checkout-phone-error" className="field-error">
                  {errors.phone}
                </p>
              )}
            </div>
            <div className="form-field">
              <label htmlFor="checkout-email">E-mail</label>
              <input
                id="checkout-email"
                name="email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={change}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={
                  errors.email ? 'checkout-email-error' : undefined
                }
              />
              {errors.email && (
                <p id="checkout-email-error" className="field-error">
                  {errors.email}
                </p>
              )}
            </div>
          </div>
          <fieldset className="fulfillment-options">
            <legend>Способ получения</legend>
            <label>
              <input
                type="radio"
                name="fulfillment"
                value="pickup"
                checked={values.fulfillment === 'pickup'}
                onChange={change}
              />
              Самовывоз
            </label>
            <label>
              <input
                type="radio"
                name="fulfillment"
                value="delivery"
                checked={values.fulfillment === 'delivery'}
                onChange={change}
              />
              Доставка
            </label>
          </fieldset>
          {values.fulfillment === 'delivery' && (
            <div className="form-field">
              <label htmlFor="checkout-address">
                Адрес доставки <span aria-hidden="true">*</span>
              </label>
              <input
                id="checkout-address"
                name="address"
                autoComplete="street-address"
                required
                value={values.address}
                onChange={change}
                aria-invalid={Boolean(errors.address)}
                aria-describedby={
                  errors.address ? 'checkout-address-error' : undefined
                }
              />
              {errors.address && (
                <p id="checkout-address-error" className="field-error">
                  {errors.address}
                </p>
              )}
            </div>
          )}
          <div className="form-field payment-field">
            <label htmlFor="checkout-payment">
              Способ оплаты <span aria-hidden="true">*</span>
            </label>
            <select
              id="checkout-payment"
              name="payment"
              required
              value={values.payment}
              onChange={change}
              aria-invalid={Boolean(errors.payment)}
              aria-describedby={
                errors.payment ? 'checkout-payment-error' : undefined
              }
            >
              <option value="">Не выбрано</option>
              <option value="card">По карте</option>
              <option value="cash">Наличными</option>
            </select>
            {errors.payment && (
              <p id="checkout-payment-error" className="field-error">
                {errors.payment}
              </p>
            )}
          </div>
          <label className="checkbox-label">
            <input
              type="checkbox"
              name="giftWrap"
              checked={values.giftWrap}
              onChange={change}
            />
            Нужна упаковка
          </label>
        </fieldset>
        {message && (
          <p className="field-error" role="alert">
            {message}
          </p>
        )}
        <button className="button" type="submit" disabled={pending || disabled}>
          {pending ? 'Отправляем заказ…' : 'Оформить заказ'}
        </button>
      </form>
    </section>
  );
}
