import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchOrders() {
      try {
        const response = await fetch('http://localhost:5000/api/orders');

        if (!response.ok) {
          throw new Error('Не удалось загрузить историю заказов');
        }

        const data = await response.json();
        setOrders(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  function formatDate(date) {
    return new Date(date).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  return (
    <main className="container orders-page">
      <h1>История заказов</h1>

      {loading && <p>Загружаем заказы...</p>}

      {error && <p className="error">{error}</p>}

      {!loading && !error && orders.length === 0 && (
        <div className="orders-empty">
          <h2>У вас пока нет заказов</h2>
          <p>Самое время выбрать что-нибудь в каталоге.</p>

          <Link to="/catalog" className="primary-button">
            Перейти в каталог
          </Link>
        </div>
      )}

      {!loading && !error && orders.length > 0 && (
        <div className="orders-list">
          {orders.map((order) => (
            <article className="order-card" key={order.id}>
              <div className="order-card__header">
                <div>
                  <h2>Заказ №{order.id.slice(0, 8)}</h2>

                  <p>{formatDate(order.createdAt)}</p>
                </div>

                <span className="order-status">{order.status}</span>
              </div>

              <div className="order-card__customer">
                <p>
                  <strong>Покупатель:</strong> {order.customer.name}
                </p>

                <p>
                  <strong>Телефон:</strong> {order.customer.phone}
                </p>

                <p>
                  <strong>E-mail:</strong> {order.customer.email}
                </p>
              </div>

              <div className="order-card__items">
                <h3>Состав заказа</h3>

                {order.items.map((item, index) => (
                  <div
                    className="order-card__item"
                    key={`${item.productId}-${index}`}
                  >
                    <span>{item.name}</span>
                    <span>
                      {item.quantity} шт.
                      {item.subtotal !== null &&
                        ` · ${new Intl.NumberFormat('ru-RU').format(item.subtotal)} ₽`}
                    </span>
                  </div>
                ))}
              </div>

              <div className="order-card__total">
                <span>Стоимость заказа:</span>
                <strong>
                  {order.total !== null
                    ? `${new Intl.NumberFormat('ru-RU').format(order.total)} ₽`
                    : 'Не указана'}
                </strong>
              </div>

              <div className="order-card__footer">
                <span>
                  {order.delivery === 'pickup'
                    ? 'Самовывоз'
                    : `Доставка: ${order.address}`}
                </span>

                <span>
                  Оплата:{' '}
                  {order.payment === 'card' ? 'Банковская карта' : 'Наличными'}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}
    </main>
  );
}

export default OrdersPage;
