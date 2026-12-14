import {useEffect, useMemo, useState} from 'react';
import {useCart} from '../context/CartContext';

const categories = [
  'Смартфоны',
  'Фитнес браслеты',
  'Портативная акустика',
  'Очки виртуальной реальности',
  'Электротранспорт',
  'Умные часы',
];

function getCategory(name) {
  const value = name.toLowerCase();

  if (value.includes('браслет')) {
    return 'Фитнес браслеты';
  }

  if (value.includes('смартфон') || value.includes('телефон')) {
    return 'Смартфоны';
  }

  if (value.includes('колонк') || value.includes('акустик')) {
    return 'Портативная акустика';
  }

  if (value.includes('виртуальной реальности') || value.includes('vr')) {
    return 'Очки виртуальной реальности';
  }

  if (
    value.includes('электросамокат') ||
    value.includes('гироскутер') ||
    value.includes('электровелосипед')
  ) {
    return 'Электротранспорт';
  }

  if (value.includes('часы') || value.includes('часов')) {
    return 'Умные часы';
  }

  return 'Другое';
}

function CatalogPage() {
  const [goods, setGoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Все');
  const [sort, setSort] = useState('default');
  const [selectedGood, setSelectedGood] = useState(null);
  const {addToCart} = useCart();

  useEffect(() => {
    async function fetchGoods() {
      try {
        const response = await fetch('http://localhost:5000/api/goods');

        if (!response.ok) {
          throw new Error('Не удалось загрузить товары');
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

  useEffect(() => {
    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setSelectedGood(null);
      }
    }

    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const filteredGoods = useMemo(() => {
    let result = [...goods];

    result = result.filter((good) =>
      good.name.toLowerCase().includes(search.toLowerCase()),
    );

    if (selectedCategory !== 'Все') {
      result = result.filter(
        (good) => getCategory(good.name) === selectedCategory,
      );
    }

    if (sort === 'name-asc') {
      result.sort((a, b) => a.name.localeCompare(b.name, 'ru'));
    }

    if (sort === 'name-desc') {
      result.sort((a, b) => b.name.localeCompare(a.name, 'ru'));
    }

    return result;
  }, [goods, search, selectedCategory, sort]);

  return (
    <main className="container catalog">
      <div className="section-heading">
        <div>
          <p className="section-label">GADGET HUB</p>
          <h1>Каталог товаров</h1>
        </div>
        <p>Найдено товаров: {filteredGoods.length}</p>
      </div>

      <div className="catalog-controls">
        <input
          type="text"
          placeholder="Поиск товаров..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={selectedCategory}
          onChange={(event) => setSelectedCategory(event.target.value)}
        >
          <option value="Все">Все категории</option>

          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>

        <select value={sort} onChange={(event) => setSort(event.target.value)}>
          <option value="default">По умолчанию</option>
          <option value="name-asc">По названию: А–Я</option>
          <option value="name-desc">По названию: Я–А</option>
        </select>

        <button
          className="catalog-reset"
          onClick={() => {
            setSearch('');
            setSelectedCategory('Все');
            setSort('default');
          }}
        >
          Сбросить
        </button>
      </div>

      {loading && <p>Загружаем товары...</p>}
      {error && <p className="error">{error}</p>}

      {!loading &&
        !error &&
        (filteredGoods.length > 0 ? (
          <div className="goods-grid">
            {filteredGoods.map((good) => (
              <article className="goods-card" key={good.id}>
                <div className="goods-card__image">
                  <img src={good.image} alt={good.name} />
                </div>

                <div className="goods-card__info">
                  <h3>{good.name}</h3>
                  <p className="goods-card__category">
                    {getCategory(good.name)}
                  </p>
                  <button
                    className="goods-card__button"
                    onClick={() => setSelectedGood(good)}
                  >
                    Подробнее
                  </button>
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
        ) : (
          <p className="catalog-empty">По вашему запросу ничего не найдено.</p>
        ))}

      {selectedGood && (
        <div className="modal-overlay" onClick={() => setSelectedGood(null)}>
          <div
            className="product-modal"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
            aria-modal="true"
          >
            <button
              className="product-modal__close"
              onClick={() => setSelectedGood(null)}
              aria-label="Закрыть"
            >
              ×
            </button>

            <div className="product-modal__image">
              <img src={selectedGood.image} alt={selectedGood.name} />
            </div>

            <div className="product-modal__content">
              <h2>{selectedGood.name}</h2>

              <p className="goods-card__category">
                {getCategory(selectedGood.name)}
              </p>

              <div className="product-modal__description">
                <h3>Описание</h3>
                <p>
                  Подробное описание товара будет добавлено после расширения
                  данных каталога.
                </p>
              </div>

              <div className="product-modal__description">
                <h3>Характеристики</h3>
                <p>Характеристики пока не указаны.</p>
              </div>

              <button
                className="goods-card__button"
                onClick={() => addToCart(selectedGood)}
              >
                В корзину
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export default CatalogPage;
