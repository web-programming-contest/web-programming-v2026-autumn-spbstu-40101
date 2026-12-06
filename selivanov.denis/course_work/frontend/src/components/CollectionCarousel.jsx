import {useEffect, useState} from 'react';
import {apiRequest} from '../api/client.js';
import ProductCard from '../features/catalog/ProductCard.jsx';
import ProductModal from '../features/catalog/ProductModal.jsx';

export default function CollectionCarousel({collection, title, description}) {
  const [products, setProducts] = useState([]);
  const [status, setStatus] = useState('loading');
  const [start, setStart] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [selected, setSelected] = useState(null);
  const titleId = `collection-title-${collection}`;
  const listId = `collection-list-${collection}`;

  useEffect(() => {
    const controller = new AbortController();
    setStatus('loading');
    apiRequest(`/goods?collection=${collection}`, {signal: controller.signal})
      .then((items) => {
        if (controller.signal.aborted) {
          return;
        }
        setProducts(items);
        setStart(0);
        setStatus('ready');
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setStatus('error');
        }
      });
    return () => controller.abort();
  }, [collection, attempt]);

  const visible = Array.from(
    {length: Math.min(3, products.length)},
    (_, offset) => products[(start + offset) % products.length],
  );
  const canScroll = products.length > 3 && status === 'ready';

  function move(direction) {
    setStart(
      (index) => (index + direction + products.length) % products.length,
    );
  }

  return (
    <section
      className="collection"
      aria-labelledby={titleId}
      aria-busy={status === 'loading'}
    >
      <div className="collection-intro">
        <img
          className="collection-symbol"
          src={`/assets/icons/${collection}.png`}
          alt=""
          width="56"
          height="56"
        />
        <h2 id={titleId}>{title}</h2>
        <p>{description}</p>
      </div>
      <div className="carousel">
        <button
          className="carousel-arrow"
          aria-label={`Предыдущие товары — ${title}`}
          aria-controls={listId}
          disabled={!canScroll}
          onClick={() => move(-1)}
        >
          ‹
        </button>
        <div className="carousel-content">
          {status === 'loading' && <p role="status">Загружаем товары…</p>}
          {status === 'error' && (
            <div role="alert" className="notice">
              <p>Не удалось загрузить товары.</p>
              <button
                className="button"
                onClick={() => setAttempt((value) => value + 1)}
              >
                Повторить
              </button>
            </div>
          )}
          {status === 'ready' && products.length === 0 && (
            <p>Пока нет товаров в этой подборке.</p>
          )}
          <ul className="product-grid" id={listId} aria-live="polite">
            {status === 'ready' &&
              visible.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} onOpen={setSelected} />
                </li>
              ))}
          </ul>
        </div>
        <button
          className="carousel-arrow"
          aria-label={`Следующие товары — ${title}`}
          aria-controls={listId}
          disabled={!canScroll}
          onClick={() => move(1)}
        >
          ›
        </button>
      </div>
      {selected && (
        <ProductModal product={selected} onClose={() => setSelected(null)} />
      )}
    </section>
  );
}
