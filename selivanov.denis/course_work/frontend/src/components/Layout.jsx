import {useState} from 'react';
import {
  Link,
  NavLink,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom';
import {useAuth} from '../features/auth/AuthProvider.jsx';
import Modal from './Modal.jsx';
import {useCart} from '../features/cart/CartProvider.jsx';

export default function Layout() {
  const {user, logout} = useAuth();
  const {count, error: cartError} = useCart();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  async function signOut() {
    setPending(true);
    try {
      await logout();
      navigate('/', {replace: true});
    } catch {
      setError(true);
    } finally {
      setPending(false);
    }
  }

  return (
    <>
      <header className="site-header">
        <div className="container header-content">
          <Link className="brand" to="/" aria-label="Gadget Hub — главная">
            <img
              src="/assets/icons/brand.png"
              alt="Gadget Hub"
              width="145"
              height="40"
            />
          </Link>
          <nav className="site-nav" aria-label="Основная навигация">
            <NavLink to="/catalog">
              <img src="/assets/icons/catalog.svg" alt="" />
              Каталог
            </NavLink>
            {user ? (
              <>
                <NavLink to="/cart">
                  <img src="/assets/icons/card.svg" alt="" />
                  Корзина
                  {count > 0 && (
                    <span
                      className="cart-badge"
                      aria-label={`Товаров в корзине — ${count}`}
                    >
                      {count}
                    </span>
                  )}
                </NavLink>
                <button
                  className="nav-button"
                  onClick={signOut}
                  disabled={pending}
                >
                  {pending ? 'Выходим…' : 'Выйти'}
                </button>
              </>
            ) : (
              <NavLink to="/login">
                <img src="/assets/icons/profile.svg" alt="" />
                Войти
              </NavLink>
            )}
          </nav>
        </div>
      </header>
      <main
        className={`main-content${
          location.pathname === '/login' ? ' login-main' : ''
        }${location.pathname === '/' ? ' home-main' : ''}`}
      >
        <div className="container">
          {cartError && (
            <p className="storage-error" role="alert">
              {cartError}
            </p>
          )}
          <Outlet />
        </div>
      </main>
      <footer className="site-footer">
        <div className="container footer-content">
          <div>
            <Link className="footer-brand" to="/">
              Gadget Hub
            </Link>
            <p>Магазин надёжных гаджетов</p>
            <small>© 2024 ООО «Гаджет Хаб». Все права защищены</small>
          </div>
          <a className="footer-phone" href="tel:+78006783424">
            8 (800) 678-34-24
          </a>
          <div className="social-links" aria-label="Социальные сети">
            <a href="https://vk.com/" aria-label="ВКонтакте">
              <img src="/assets/icons/social/vk.png" alt="" />
            </a>
            <a href="https://t.me/" aria-label="Telegram">
              <img src="/assets/icons/social/telegram.png" alt="" />
            </a>
            <a href="https://www.whatsapp.com/" aria-label="WhatsApp">
              <img src="/assets/icons/social/whatsapp.png" alt="" />
            </a>
          </div>
        </div>
      </footer>
      {error && (
        <Modal title="Не удалось выйти" onClose={() => setError(false)}>
          <p>Проверьте соединение и попробуйте ещё раз.</p>
        </Modal>
      )}
    </>
  );
}
