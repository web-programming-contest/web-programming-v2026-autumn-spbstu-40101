import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useCart} from '../context/CartContext';

function CheckoutPage() {
  const {items, clearCart} = useCart();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [delivery, setDelivery] = useState('pickup');
  const [address, setAddress] = useState('');
  const [payment, setPayment] = useState('card');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [completedOrder, setCompletedOrder] = useState(null);

  const totalPrice = items.reduce(
    (sum, item) => sum + item.good.price * item.quantity,
    0,
  );

  const formatPrice = (price) =>
    `${new Intl.NumberFormat('ru-RU').format(price)} ₽`;

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    if (items.length === 0) {
      setError('Корзина пуста');
      return;
    }

    setLoading(true);

    try {
      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          customer: {
            name,
            phone,
            email,
          },
          items: items.map((item) => ({
            productId: item.good.id,
            quantity: item.quantity,
          })),
          delivery,
          address,
          payment,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Ошибка оформления заказа');
      }

      setCompletedOrder(data.orderId);
      clearCart();
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (completedOrder) {
    return (
      <main className="container checkout-page">
        <div className="checkout-success">
          <h1>Спасибо за заказ!</h1>
          <p>Ваш заказ успешно оформлен.</p>
          <p className="order-number">Номер заказа: {completedOrder}</p>
          <p>Мы свяжемся с вами для уточнения деталей.</p>
          <Link to="/" className="primary-button">
            На главную
          </Link>
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="container checkout-page">
        <h1>Оформление заказа</h1>
        <p>Ваша корзина пуста.</p>
        <Link to="/catalog" className="primary-button">
          Перейти в каталог
        </Link>
      </main>
    );
  }

  return (
    <main className="container checkout-page">
      <h1>Оформление заказа</h1>

      <form className="checkout-form" onSubmit={handleSubmit}>
        <section className="checkout-section">
          <h2>Контактные данные</h2>

          <label>
            Имя
            <input
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              required
            />
          </label>

          <label>
            Телефон
            <input
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="+7 (999) 123-45-67"
              required
            />
          </label>

          <label>
            E-mail
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
        </section>

        <section className="checkout-section">
          <h2>Получение заказа</h2>

          <label className="checkout-option">
            <input
              type="radio"
              name="delivery"
              value="pickup"
              checked={delivery === 'pickup'}
              onChange={(event) => setDelivery(event.target.value)}
            />
            Самовывоз
          </label>

          <label className="checkout-option">
            <input
              type="radio"
              name="delivery"
              value="delivery"
              checked={delivery === 'delivery'}
              onChange={(event) => setDelivery(event.target.value)}
            />
            Доставка
          </label>

          {delivery === 'delivery' && (
            <label>
              Адрес доставки
              <input
                type="text"
                value={address}
                onChange={(event) => setAddress(event.target.value)}
                required
              />
            </label>
          )}
        </section>

        <section className="checkout-section">
          <h2>Способ оплаты</h2>

          <label>
            <select
              value={payment}
              onChange={(event) => setPayment(event.target.value)}
            >
              <option value="card">Банковская карта</option>
              <option value="cash">Наличными при получении</option>
            </select>
          </label>
        </section>

        <section className="checkout-section">
          <h2>Ваш заказ</h2>

          {items.map((item) => (
            <div className="checkout-item" key={item.good.id}>
              <span>
                {item.good.name} × {item.quantity}
              </span>
              <strong>{formatPrice(item.good.price * item.quantity)}</strong>
            </div>
          ))}
          <div className="checkout-total">
            <strong>Итого к оплате:</strong>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>
        </section>

        {error && <p className="error">{error}</p>}

        <button type="submit" className="goods-card__button" disabled={loading}>
          {loading ? 'Оформляем...' : 'Оформить заказ'}
        </button>
      </form>
    </main>
  );
}

export default CheckoutPage;
