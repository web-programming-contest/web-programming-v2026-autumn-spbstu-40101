import {Link} from 'react-router-dom';
import {useAuth} from '../auth/AuthProvider.jsx';
import {useCart} from './CartProvider.jsx';
import {MAX_QUANTITY} from './storage.js';

export default function QuantityControl({productId, productName, onRemove}) {
  const {user} = useAuth();
  const {items, changeQuantity} = useCart();
  const quantity =
    items.find((item) => item.productId === productId)?.quantity ?? 0;

  if (!user) {
    return (
      <Link className="button" to="/login">
        Войти для покупки
      </Link>
    );
  }
  if (!quantity) {
    return (
      <button className="button" onClick={() => changeQuantity(productId, 1)}>
        В корзину
      </button>
    );
  }

  function decrease() {
    if (quantity === 1 && onRemove) {
      onRemove();
    } else {
      changeQuantity(productId, -1);
    }
  }

  return (
    <div
      className="quantity-control"
      role="group"
      aria-label={`Количество — ${productName}`}
    >
      <button aria-label="Уменьшить количество" onClick={decrease}>
        −
      </button>
      <output aria-live="polite">{quantity} шт.</output>
      <button
        aria-label="Увеличить количество"
        disabled={quantity === MAX_QUANTITY}
        onClick={() => changeQuantity(productId, 1)}
      >
        +
      </button>
    </div>
  );
}
