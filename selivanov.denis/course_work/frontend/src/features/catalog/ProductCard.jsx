import {formatPrice, formatRating} from '../../format.js';
import QuantityControl from '../cart/QuantityControl.jsx';

export default function ProductCard({product, onOpen, showQuantity = false}) {
  return (
    <article className="product-card" aria-label={product.name}>
      <button
        className="product-open"
        onClick={() => onOpen(product)}
        aria-label={`Подробнее о товаре «${product.name}»`}
      >
        <span className="product-image">
          <img src={product.imageUrl} alt={product.name} loading="lazy" />
          <span className="product-labels">
            {product.isNew && <span className="label-new">Новинка</span>}
            {product.isHit && <span className="label-hit">Хит</span>}
          </span>
        </span>
        <span className="product-price">{formatPrice(product.priceRub)}</span>
        <span className="product-name" title={product.name}>
          {product.name}
        </span>
        <span
          className="product-rating"
          aria-label={`Рейтинг ${formatRating(product.rating)} из 5`}
        >
          <span aria-hidden="true">★</span> {formatRating(product.rating)}
        </span>
      </button>
      {showQuantity && (
        <QuantityControl productId={product.id} productName={product.name} />
      )}
    </article>
  );
}
