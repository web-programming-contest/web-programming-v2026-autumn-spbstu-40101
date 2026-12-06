import CollectionCarousel from '../components/CollectionCarousel.jsx';

export default function HomePage() {
  return (
    <div className="home-page">
      <h1 className="visually-hidden">
        Gadget Hub — магазин надёжных гаджетов
      </h1>
      <img
        className="sale-banner"
        src="/assets/illustrations/sale-banner.webp"
        width="1240"
        height="560"
        fetchPriority="high"
        alt="Скидка 10% на умного робота-друга Red solution Reddy Air — 27 990 ₽"
      />
      <CollectionCarousel
        collection="hits"
        title="Хиты продаж"
        description="Тысячи покупателей уже одобрили эти товары. Самые популярные, проверенные и надёжные гаджеты!"
      />
      <CollectionCarousel
        collection="new"
        title="Новинки"
        description="Их только произвели — они уже у нас! Всё самое новое и свежее на рынке электроники."
      />
      <section className="advantages" aria-labelledby="advantages-title">
        <h2 id="advantages-title">Преимущества</h2>
        <ul>
          <li>
            <img
              src="/assets/icons/delivery.png"
              alt=""
              width="72"
              height="80"
            />
            <h3>
              Утром заказали,
              <br />
              вечером получили
            </h3>
          </li>
          <li>
            <img src="/assets/icons/refund.png" alt="" width="72" height="80" />
            <h3>
              С товаром что-то не так?
              <br />
              Вернём деньги
            </h3>
          </li>
          <li>
            <img
              src="/assets/icons/original.png"
              alt=""
              width="76"
              height="80"
            />
            <h3>
              Только оригинальные
              <br />
              товары
            </h3>
          </li>
        </ul>
      </section>
      <section className="contacts" aria-labelledby="contacts-title">
        <h2 id="contacts-title">Работаем 24/7</h2>
        <address>
          <a href="tel:+78006783424">8 (800) 678-34-24</a>
          <a href="mailto:gadget@hub.ru">gadget@hub.ru</a>
          <p>Санкт-Петербург, ул. Барочная, д. 7, корпус 2</p>
        </address>
      </section>
    </div>
  );
}
