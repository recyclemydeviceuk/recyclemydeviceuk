import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

const CART_STORAGE_KEY = 'recyclemydevice_cart';

export interface CartItem {
  deviceId: string;
  deviceName: string;
  /** Its page's address, when that isn't simply its name. */
  deviceSlug?: string;
  deviceImage: string;
  /** Maker and type, sent with the checkout's GA4 event. Missing from baskets saved before they were added. */
  brand?: string;
  category?: string;
  recyclerId: string;
  recyclerName: string;
  recyclerLogo: string;
  recyclerCity: string;
  price: number;
  storage: string;
  condition: string;
  network: string;
}

interface CartContextType {
  cartItem: CartItem | null;
  addToCart: (item: CartItem) => void;
  removeFromCart: () => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

function readSavedCart(): CartItem | null {
  try {
    const savedCart = localStorage.getItem(CART_STORAGE_KEY);
    if (!savedCart) return null;
    const parsed = JSON.parse(savedCart);
    // Ensure network field exists for carts saved before this field was added
    return { network: 'Unlocked', ...parsed };
  } catch (error) {
    console.error('Error loading cart from localStorage:', error);
    return null;
  }
}

export function CartProvider({ children, startEmpty = false }: { children: ReactNode; startEmpty?: boolean }) {
  const [cartItem, setCartItem] = useState<CartItem | null>(startEmpty ? null : readSavedCart);
  const [ready, setReady] = useState(!startEmpty);

  // Pages built in advance always start with an empty basket, so the saved one is added once they are running
  useEffect(() => {
    if (ready) return;
    setCartItem(readSavedCart());
    setReady(true);
  }, [ready]);

  // Save to localStorage whenever cart changes
  useEffect(() => {
    if (!ready) return;
    try {
      if (cartItem) {
        localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItem));
      } else {
        localStorage.removeItem(CART_STORAGE_KEY);
      }
    } catch (error) {
      console.error('Error saving cart to localStorage:', error);
    }
  }, [cartItem, ready]);

  const addToCart = (item: CartItem) => {
    setCartItem(item);
  };

  const removeFromCart = () => {
    setCartItem(null);
  };

  const clearCart = () => {
    setCartItem(null);
  };

  return (
    <CartContext.Provider value={{ cartItem, addToCart, removeFromCart, clearCart }}>
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
