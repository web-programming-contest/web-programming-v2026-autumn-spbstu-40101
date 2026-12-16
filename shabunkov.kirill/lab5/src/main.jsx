import React from 'react';
import {createRoot} from 'react-dom/client';
import './styles.css';

const books = [
  {
    id: 1,
    title: 'Мастер и Маргарита',
    author: 'Михаил Булгаков',
    price: 750,
    cover: '📕',
  },
  {
    id: 2,
    title: 'Преступление и наказание',
    author: 'Фёдор Достоевский',
    price: 680,
    cover: '📗',
  },
  {
    id: 3,
    title: 'Война и мир',
    author: 'Лев Толстой',
    price: 920,
    cover: '📘',
  },
  {
    id: 4,
    title: 'Евгений Онегин',
    author: 'Александр Пушкин',
    price: 540,
    cover: '📙',
  },
];

function formatPrice(price) {
  return new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    maximumFractionDigits: 0,
  }).format(price);
}

function BookCard({book, onAdd}) {
  return (
    <article className="book-card" data-testid="book-card">
      <div className="book-cover" aria-hidden="true">
        {book.cover}
      </div>

      <div className="book-info">
        <h3>{book.title}</h3>
        <p className="book-author">{book.author}</p>
        <p className="book-price">{formatPrice(book.price)}</p>

        <button
          className="add-button"
          type="button"
          data-testid="cart-add"
          onClick={() => onAdd(book)}
        >
          Добавить в корзину
        </button>
      </div>
    </article>
  );
}

function CartItem({item, onIncrease, onDecrease, onRemove}) {
  return (
    <article className="cart-item" data-testid="cart-item">
      <div className="cart-item-info">
        <h3>{item.title}</h3>
        <p>{formatPrice(item.price)} за штуку</p>
      </div>

      <div className="quantity-control">
        <button
          type="button"
          aria-label={`Уменьшить количество книги ${item.title}`}
          onClick={() => onDecrease(item.id)}
        >
          −
        </button>

        <span aria-label="Количество">{item.quantity}</span>

        <button
          type="button"
          aria-label={`Увеличить количество книги ${item.title}`}
          onClick={() => onIncrease(item.id)}
        >
          +
        </button>
      </div>

      <p className="cart-item-price">
        {formatPrice(item.price * item.quantity)}
      </p>

      <button
        className="remove-button"
        type="button"
        onClick={() => onRemove(item.id)}
      >
        Удалить
      </button>
    </article>
  );
}

function App() {
  const [cart, setCart] = React.useState([]);

  function addToCart(book) {
    setCart((currentCart) => {
      const existingItem = currentCart.find((item) => item.id === book.id);

      if (existingItem) {
        return currentCart.map((item) => {
          if (item.id === book.id) {
            return {
              ...item,
              quantity: item.quantity + 1,
            };
          }

          return item;
        });
      }

      return [
        ...currentCart,
        {
          ...book,
          quantity: 1,
        },
      ];
    });
  }

  function increaseQuantity(bookId) {
    setCart((currentCart) =>
      currentCart.map((item) => {
        if (item.id === bookId) {
          return {
            ...item,
            quantity: item.quantity + 1,
          };
        }

        return item;
      }),
    );
  }

  function decreaseQuantity(bookId) {
    setCart((currentCart) =>
      currentCart
        .map((item) => {
          if (item.id === bookId) {
            return {
              ...item,
              quantity: item.quantity - 1,
            };
          }

          return item;
        })
        .filter((item) => item.quantity > 0),
    );
  }

  function removeFromCart(bookId) {
    setCart((currentCart) => currentCart.filter((item) => item.id !== bookId));
  }

  const totalQuantity = cart.reduce((total, item) => total + item.quantity, 0);

  const totalPrice = cart.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  return (
    <div className="app-content">
      <header className="hero">
        <p className="hero-label">Лабораторная работа №5</p>
        <h1>Книжный магазин</h1>
        <p className="hero-description">
          Выберите книги и добавьте их в корзину
        </p>
      </header>

      <section aria-labelledby="catalog-title">
        <div className="section-heading">
          <h2 id="catalog-title">Каталог книг</h2>
          <span>{books.length} книги</span>
        </div>

        <div className="book-list">
          {books.map((book) => (
            <BookCard key={book.id} book={book} onAdd={addToCart} />
          ))}
        </div>
      </section>

      <hr className="divider" />

      <section aria-labelledby="cart-title">
        <div className="section-heading">
          <h2 id="cart-title">Корзина</h2>
          <span>{totalQuantity} шт.</span>
        </div>

        <div className="cart-list" data-testid="cart-list">
          {cart.length === 0 ? (
            <p className="empty-cart">Корзина пока пуста</p>
          ) : (
            cart.map((item) => (
              <CartItem
                key={item.id}
                item={item}
                onIncrease={increaseQuantity}
                onDecrease={decreaseQuantity}
                onRemove={removeFromCart}
              />
            ))
          )}
        </div>

        <div className="cart-total" data-testid="cart-total">
          <span>Общая стоимость:</span>
          <strong>{formatPrice(totalPrice)}</strong>
        </div>
      </section>
    </div>
  );
}

const rootElement = document.querySelector('[data-testid="app"]');

if (!rootElement) {
  throw new Error('Корневой элемент приложения не найден.');
}

createRoot(rootElement).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
