import {Link} from 'react-router-dom';
import {useCart} from '../context/CartContext';

function CartPage() {
  const {
    items,
    addToCart,
    decreaseQuantity,
    removeFromCart,
    clearCart,
    totalItems,
  } = useCart();

  const totalPrice = items.reduce(
    (sum, item) => sum + item.good.price * item.quantity,
    0,
  );

  const formatPrice = (price) =>
    `${new Intl.NumberFormat('ru-RU').format(price)} ₽`;

  return (
    <main className="container cart-page">
      <h1>Корзина</h1>

      {items.length === 0 ? (
        <div className="cart-empty">
          <h2>Ваша корзина пока пуста</h2>
          <p>
            Ознакомьтесь с новинками и найдите подходящие гаджеты в нашем
            каталоге.
          </p>
          <Link to="/catalog" className="primary-button">
            Перейти в каталог
          </Link>
        </div>
      ) : (
        <>
          <div className="cart-heading">
            <p>Товаров в корзине: {totalItems}</p>

            <button className="cart-clear" onClick={clearCart}>
              Очистить корзину
            </button>
          </div>

          <div className="cart-list">
            {items.map((item) => (
              <article className="cart-item" key={item.good.id}>
                <div className="cart-item__image">
                  <img src={item.good.image} alt={item.good.name} />
                </div>

                <div className="cart-item__info">
                  <h3>{item.good.name}</h3>

                  <p className="goods-card__category">{item.good.name}</p>

                  <p className="cart-item__price">
                    {formatPrice(item.good.price)} за штуку
                  </p>

                  <p className="cart-item__subtotal">
                    Итого: {formatPrice(item.good.price * item.quantity)}
                  </p>

                  <div className="cart-item__actions">
                    <div className="quantity-control">
                      <button
                        onClick={() => decreaseQuantity(item.good.id)}
                        aria-label="Уменьшить количество"
                      >
                        −
                      </button>

                      <span>{item.quantity}</span>

                      <button
                        onClick={() => addToCart(item.good)}
                        aria-label="Увеличить количество"
                      >
                        +
                      </button>
                    </div>

                    <button
                      className="cart-remove"
                      onClick={() => removeFromCart(item.good.id)}
                    >
                      Удалить
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          <div className="cart-total">
            <span>Общая стоимость:</span>
            <strong>{formatPrice(totalPrice)}</strong>
          </div>

          <div className="cart-checkout">
            <Link to="/checkout" className="primary-button">
              Перейти к оформлению
            </Link>
          </div>
        </>
      )}
    </main>
  );
}

export default CartPage;
