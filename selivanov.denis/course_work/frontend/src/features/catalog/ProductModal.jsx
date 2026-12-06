import Modal from '../../components/Modal.jsx';
import {formatPrice, formatRating} from '../../format.js';
import QuantityControl from '../cart/QuantityControl.jsx';

export default function ProductModal({product, onClose}) {
  return (
    <Modal
      title={product.name}
      className="product-modal"
      onClose={onClose}
      actions={
        <QuantityControl productId={product.id} productName={product.name} />
      }
    >
      <div className="product-details">
        <img src={product.imageUrl} alt={product.name} />
        <div>
          <div className="detail-labels">
            {product.isNew && <span className="label-new">Новинка</span>}
            {product.isHit && <span className="label-hit">Хит</span>}
          </div>
          <p>Рейтинг {formatRating(product.rating)} из 5</p>
          <p>{product.description}</p>
          <dl className="specifications">
            {Object.entries(product.specifications).map(([name, value]) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <p className="product-price">{formatPrice(product.priceRub)}</p>
        </div>
      </div>
    </Modal>
  );
}
