import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {useCart} from '../context/CartContext';

function HomePage() {
  const [goods, setGoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);

  const {addToCart} = useCart();

  useEffect(() => {
    async function fetchGoods() {
      try {
        const response = await fetch('http://localhost:5000/api/goods');

        if (!response.ok) {
          throw new Error('Ошибка загрузки товаров');
        }

        const data = await response.json();
        setGoods(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchGoods();
  }, []);

  // Пока в JSON нет отдельного признака популярности,
  // используем первые 8 товаров как демонстрационную подборку.
  const popularGoods = goods.slice(0, 8);

  function showNext() {
    setActiveIndex((current) => (current + 1) % popularGoods.length);
  }

  function showPrevious() {
    setActiveIndex(
      (current) => (current - 1 + popularGoods.length) % popularGoods.length,
    );
  }

  const visibleGoods =
    popularGoods.length > 0
      ? [
          popularGoods[activeIndex],
          popularGoods[(activeIndex + 1) % popularGoods.length],
          popularGoods[(activeIndex + 2) % popularGoods.length],
        ]
      : [];

  return (
    <main>
      <section className="hero">
        <div className="container hero__content">
          <div>
            <p className="hero__label">МАГАЗИН СОВРЕМЕННОЙ ТЕХНИКИ</p>

            <h1>
              Технологии,
              <br />
              которые меняют жизнь
            </h1>

            <p className="hero__description">
              Открой для себя мир современных гаджетов и выбери технику для
              своих задач.
            </p>

            <Link to="/catalog" className="primary-button">
              Перейти в каталог
            </Link>
          </div>
        </div>
      </section>

      <section className="goods-section container">
        <div className="section-heading">
          <div>
            <p className="section-label">НАШ АССОРТИМЕНТ</p>
            <h2>Популярные товары</h2>
          </div>

          <Link to="/catalog" className="text-link">
            Весь каталог →
          </Link>
        </div>

        {loading && <p>Загружаем товары...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && popularGoods.length > 0 && (
          <>
            <div className="popular-carousel">
              <button
                className="carousel-arrow"
                onClick={showPrevious}
                aria-label="Предыдущие товары"
              >
                &#10094;
              </button>

              <div className="popular-carousel__items">
                {visibleGoods.map((good) => (
                  <article className="goods-card" key={good.id}>
                    <div className="goods-card__image">
                      <img src={good.image} alt={good.name} />
                    </div>

                    <div className="goods-card__info">
                      <h3>{good.name}</h3>

                      <p className="goods-card__category">Электроника</p>

                      <p className="goods-card__price">
                        {Number(good.price).toLocaleString('ru-RU')} ₽
                      </p>

                      <button
                        className="goods-card__button"
                        onClick={() => addToCart(good)}
                      >
                        В корзину
                      </button>
                    </div>
                  </article>
                ))}
              </div>

              <button
                className="carousel-arrow"
                onClick={showNext}
                aria-label="Следующие товары"
              >
                &#10095;
              </button>
            </div>

            <div className="carousel-dots">
              {popularGoods.map((good, index) => (
                <button
                  key={good.id}
                  className={`carousel-dot ${index === activeIndex ? 'active' : ''}`}
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Показать товар ${index + 1}`}
                />
              ))}
            </div>
          </>
        )}

        {!loading && !error && popularGoods.length === 0 && (
          <p>Товары пока отсутствуют.</p>
        )}
      </section>
    </main>
  );
}

export default HomePage;
