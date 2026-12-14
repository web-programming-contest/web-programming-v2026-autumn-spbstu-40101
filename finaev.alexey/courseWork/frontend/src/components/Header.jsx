import {useState} from 'react';
import {Link} from 'react-router-dom';
import {useCart} from '../context/CartContext';

function Header() {
  const {totalItems} = useCart();

  const [user, setUser] = useState(() =>
    JSON.parse(localStorage.getItem('gadget-hub-user') || 'null'),
  );

  function logout() {
    localStorage.removeItem('gadget-hub-user');
    setUser(null);
  }

  return (
    <header className="header">
      <div className="container header__inner">
        <Link to="/" className="logo">
          GADGET<span>HUB</span>
        </Link>

        <nav className="header__nav">
          <Link to="/">Главная</Link>
          <Link to="/catalog">Каталог</Link>
          <Link to="/orders">Мои заказы</Link>
        </nav>

        <div className="header__actions">
          {user ? (
            <>
              <span>{user.name}</span>
              <button onClick={logout}>Выйти</button>
            </>
          ) : (
            <Link to="/login">Личный кабинет</Link>
          )}

          <Link to="/cart" className="header__cart">
            Корзина ({totalItems})
          </Link>
        </div>
      </div>
    </header>
  );
}

export default Header;
