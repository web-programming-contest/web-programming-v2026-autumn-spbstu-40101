import {BrowserRouter, Routes, Route} from 'react-router-dom';

import Header from './components/Header';
import HomePage from './pages/HomePage';
import CatalogPage from './pages/CatalogPage';
import CartPage from './pages/CartPage';
import {CartProvider} from './context/CartContext';
import CheckoutPage from './pages/CheckoutPage';
import OrdersPage from './pages/OrdersPage';
import AuthPage from './pages/AuthPage';

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        <Header />

        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/checkout" element={<CheckoutPage />} />
          <Route path="/orders" element={<OrdersPage />} />
          <Route path="/login" element={<AuthPage />} />
          <Route
            path="*"
            element={
              <main className="container">
                <h1>Страница не найдена</h1>
              </main>
            }
          />
        </Routes>

        <footer className="footer">
          <div className="container">
            <p>© 2026 Gadget Hub. Все права защищены.</p>
          </div>
        </footer>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;
