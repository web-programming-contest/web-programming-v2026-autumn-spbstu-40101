import {useEffect, useState} from 'react';
import {apiRequest} from '../../api/client.js';
import {formatPrice} from '../../format.js';
import {useAuth} from '../auth/AuthProvider.jsx';

const date = new Intl.DateTimeFormat('ru-RU');

export default function OrderHistory() {
  const {expireSession} = useAuth();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('loading');
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    apiRequest('/orders', {signal: controller.signal})
      .then((data) => {
        if (controller.signal.aborted) {
          return;
        }
        setOrders([...data].sort((a, b) => b.number - a.number));
        setStatus('ready');
      })
      .catch((error) => {
        if (controller.signal.aborted) {
          return;
        }
        if (error.cause === 401) {
          expireSession();
        } else {
          setStatus('error');
        }
      });
    return () => controller.abort();
  }, [attempt, expireSession]);

  if (status === 'loading') {
    return <p role="status">Загружаем историю заказов…</p>;
  }
  if (status === 'error') {
    return (
      <div className="notice" role="alert">
        <p>
          Не удалось загрузить заказы. Проверьте соединение и попробуйте ещё
          раз.
        </p>
        <button
          className="button"
          onClick={() => setAttempt((value) => value + 1)}
        >
          Повторить
        </button>
      </div>
    );
  }
  if (!orders.length) {
    return <p className="empty-state">Заказов пока нет.</p>;
  }

  return (
    <ul className="order-history" aria-label="История заказов">
      {orders.map((order) => (
        <li key={order.number}>
          <span>
            № {order.number} от{' '}
            <time dateTime={order.createdAt}>
              {date.format(new Date(order.createdAt))}
            </time>
          </span>
          <span>Товаров — {order.itemCount}</span>
          <strong>{formatPrice(order.totalRub)}</strong>
        </li>
      ))}
    </ul>
  );
}
