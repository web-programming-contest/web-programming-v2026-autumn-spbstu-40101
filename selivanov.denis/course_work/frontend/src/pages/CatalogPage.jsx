import {useState} from 'react';
import ProductCard from '../features/catalog/ProductCard.jsx';
import ProductModal from '../features/catalog/ProductModal.jsx';
import GoodsStatus from '../features/catalog/GoodsStatus.jsx';
import useGoods from '../features/catalog/useGoods.js';
import {filterGoods} from '../features/catalog/filterGoods.js';

const EMPTY_FILTERS = {min: '', max: '', categories: [], colors: []};
const PAGE_SIZE = 9;

export default function CatalogPage() {
  const {goods, status, retry} = useGoods();
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [error, setError] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const products = filterGoods(goods, filters, sort);
  const totalPages = Math.max(1, Math.ceil(products.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const visible = products.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );
  const pages = [...new Set([1, 2, 3, currentPage, totalPages])]
    .filter((number) => number <= totalPages)
    .sort((a, b) => a - b);
  const categories = [
    ...new Set(goods.map((product) => product.category)),
  ].sort((a, b) => a.localeCompare(b, 'ru'));
  const colors = [...new Set(goods.map((product) => product.color))].sort(
    (a, b) => a.localeCompare(b, 'ru'),
  );

  function toggle(field, value) {
    setDraft((previous) => ({
      ...previous,
      [field]: previous[field].includes(value)
        ? previous[field].filter((entry) => entry !== value)
        : [...previous[field], value],
    }));
  }

  function apply(event) {
    event.preventDefault();
    const min = draft.min === '' ? 0 : Number(draft.min);
    const max = draft.max === '' ? Infinity : Number(draft.max);
    const invalidInput = [
      ...event.currentTarget.querySelectorAll('input[type="number"]'),
    ].some((input) => input.validity.badInput);
    if (
      invalidInput ||
      !Number.isFinite(min) ||
      min < 0 ||
      max < min ||
      (draft.max !== '' && !Number.isFinite(max))
    ) {
      setError(
        'Укажите корректный диапазон цен. Цена «до» должна быть не меньше цены «от».',
      );
      return;
    }
    setError('');
    setFilters(draft);
    setPage(1);
  }

  function reset() {
    setDraft(EMPTY_FILTERS);
    setFilters(EMPTY_FILTERS);
    setError('');
    setPage(1);
  }

  return (
    <section className="catalog-page">
      <h1>Каталог товаров</h1>
      {status !== 'ready' ? (
        <GoodsStatus status={status} retry={retry} />
      ) : (
        <div className="catalog-layout">
          <div>
            <div className="catalog-toolbar">
              <label>
                Сортировка
                <select
                  value={sort}
                  onChange={(event) => {
                    setSort(event.target.value);
                    setPage(1);
                  }}
                >
                  <option value="newest">Новые</option>
                  <option value="oldest">Сначала старые</option>
                  <option value="cheap">Подешевле</option>
                  <option value="expensive">Подороже</option>
                  <option value="popular">Популярные</option>
                  <option value="unpopular">По возрастанию рейтинга</option>
                </select>
              </label>
              <p role="status">Товаров — {products.length}</p>
            </div>
            {products.length ? (
              <ul className="product-grid catalog-grid">
                {visible.map((product) => (
                  <li key={product.id}>
                    <ProductCard
                      product={product}
                      onOpen={setSelected}
                      showQuantity
                    />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="empty-state" role="status">
                Товары по вашему запросу не найдены.
              </p>
            )}
            {totalPages > 1 && (
              <nav className="pagination" aria-label="Страницы каталога">
                <button
                  aria-label="Предыдущая страница"
                  disabled={currentPage === 1}
                  onClick={() => setPage(currentPage - 1)}
                >
                  ‹
                </button>
                {pages.map((number, index) => (
                  <span key={number}>
                    {index > 0 && number - pages[index - 1] > 1 && (
                      <span aria-hidden="true">…</span>
                    )}
                    <button
                      aria-label={`Страница ${number}`}
                      aria-current={number === currentPage ? 'page' : undefined}
                      onClick={() => setPage(number)}
                    >
                      {number}
                    </button>
                  </span>
                ))}
                <button
                  aria-label="Следующая страница"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage(currentPage + 1)}
                >
                  ›
                </button>
              </nav>
            )}
          </div>
          <form
            className="catalog-filters"
            onSubmit={apply}
            noValidate
            aria-label="Фильтры товаров"
          >
            <fieldset>
              <legend>Цена, ₽</legend>
              <div className="price-range">
                <label>
                  От
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={draft.min}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'price-error' : undefined}
                    onChange={(event) =>
                      setDraft((previous) => ({
                        ...previous,
                        min: event.target.value,
                      }))
                    }
                  />
                </label>
                <label>
                  До
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={draft.max}
                    aria-invalid={Boolean(error)}
                    aria-describedby={error ? 'price-error' : undefined}
                    onChange={(event) =>
                      setDraft((previous) => ({
                        ...previous,
                        max: event.target.value,
                      }))
                    }
                  />
                </label>
              </div>
              {error && (
                <p id="price-error" className="field-error" role="alert">
                  {error}
                </p>
              )}
            </fieldset>
            <fieldset>
              <legend>Тип товара</legend>
              {categories.map((category) => (
                <label className="checkbox-label" key={category}>
                  <input
                    type="checkbox"
                    checked={draft.categories.includes(category)}
                    onChange={() => toggle('categories', category)}
                  />
                  {category}
                </label>
              ))}
            </fieldset>
            <fieldset>
              <legend>Цвет</legend>
              {colors.map((color) => (
                <label className="checkbox-label" key={color}>
                  <input
                    type="checkbox"
                    checked={draft.colors.includes(color)}
                    onChange={() => toggle('colors', color)}
                  />
                  {color}
                </label>
              ))}
            </fieldset>
            <div className="filter-actions">
              <button className="button" type="submit">
                Показать
              </button>
              <button className="text-button" type="button" onClick={reset}>
                Сбросить
              </button>
            </div>
          </form>
        </div>
      )}
      {selected && (
        <ProductModal product={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
