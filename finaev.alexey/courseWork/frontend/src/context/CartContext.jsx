import {createContext, useContext, useEffect, useState} from 'react';

const CartContext = createContext(null);

export function CartProvider({children}) {
  const [items, setItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('gadget-hub-cart')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('gadget-hub-cart', JSON.stringify(items));
  }, [items]);

  function addToCart(good) {
    setItems((currentItems) => {
      const existing = currentItems.find((item) => item.good.id === good.id);

      if (existing) {
        return currentItems.map((item) =>
          item.good.id === good.id
            ? {...item, quantity: item.quantity + 1}
            : item,
        );
      }

      return [...currentItems, {good, quantity: 1}];
    });
  }

  function decreaseQuantity(id) {
    setItems((currentItems) =>
      currentItems
        .map((item) =>
          item.good.id === id ? {...item, quantity: item.quantity - 1} : item,
        )
        .filter((item) => item.quantity > 0),
    );
  }

  function removeFromCart(id) {
    setItems((currentItems) =>
      currentItems.filter((item) => item.good.id !== id),
    );
  }

  function clearCart() {
    setItems([]);
  }

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        decreaseQuantity,
        removeFromCart,
        clearCart,
        totalItems,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);

  if (!context) {
    throw new Error('useCart должен использоваться внутри CartProvider');
  }

  return context;
}
