import { create } from 'zustand';
import { cartService } from '@services/cartService';
import { CartItem, Product } from '@services/apiClient';

interface CartState {
  items: CartItem[];
  loading: boolean;
  error: string | null;
  loadCart: () => Promise<void>;
  addItem: (product: Product, quantity: number) => Promise<boolean>;
  updateQuantity: (productId: number, quantity: number) => Promise<boolean>;
  removeItem: (productId: number) => Promise<boolean>;
  clearCart: () => Promise<boolean>;
  getCartTotal: () => number;
  getCartCount: () => number;
}

export const useCartStore = create<CartState>((set, get) => ({
  items: [],
  loading: false,
  error: null,

  loadCart: async () => {
    set({ loading: true, error: null });
    try {
      const response = await cartService.getCart();
      if (response.success && response.data) {
        set({ items: response.data, loading: false });
      } else {
        set({ loading: false, error: response.message || 'Failed to load cart' });
      }
    } catch (err: any) {
      set({ loading: false, error: err.message || 'Error loading cart' });
    }
  },

  addItem: async (product, quantity) => {
    set({ loading: true, error: null });
    try {
      const newItem: CartItem = {
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity: quantity,
        imageUrl: product.imageUrl,
      };
      const response = await cartService.addToCart(newItem);
      if (response.success && response.data) {
        set({ items: response.data, loading: false });
        return true;
      } else {
        set({ loading: false, error: response.message || 'Failed to add item to cart' });
        return false;
      }
    } catch (err: any) {
      set({ loading: false, error: err.message || 'Error adding item' });
      return false;
    }
  },

  updateQuantity: async (productId, quantity) => {
    set({ loading: true, error: null });
    try {
      // Find existing item to determine quantity delta
      const existing = get().items.find(i => i.productId === productId);
      if (!existing) {
        set({ loading: false });
        return false;
      }

      // Quantity delta to post
      const delta = quantity - existing.quantity;
      const newItem: CartItem = {
        productId: existing.productId,
        productName: existing.productName,
        price: existing.price,
        quantity: delta,
        imageUrl: existing.imageUrl,
      };

      const response = await cartService.addToCart(newItem);
      if (response.success && response.data) {
        set({ items: response.data, loading: false });
        return true;
      } else {
        set({ loading: false, error: response.message || 'Failed to update quantity' });
        return false;
      }
    } catch (err: any) {
      set({ loading: false, error: err.message || 'Error updating quantity' });
      return false;
    }
  },

  removeItem: async (productId) => {
    set({ loading: true, error: null });
    try {
      // To remove, we update the quantity by sending the negative of current quantity
      const existing = get().items.find(i => i.productId === productId);
      if (!existing) {
        set({ loading: false });
        return false;
      }

      const newItem: CartItem = {
        productId: existing.productId,
        productName: existing.productName,
        price: existing.price,
        quantity: -existing.quantity,
        imageUrl: existing.imageUrl,
      };

      const response = await cartService.addToCart(newItem);
      if (response.success && response.data) {
        set({ items: response.data, loading: false });
        return true;
      } else {
        set({ loading: false, error: response.message || 'Failed to remove item' });
        return false;
      }
    } catch (err: any) {
      set({ loading: false, error: err.message || 'Error removing item' });
      return false;
    }
  },

  clearCart: async () => {
    set({ loading: true, error: null });
    try {
      const response = await cartService.clearCart();
      if (response.success) {
        set({ items: [], loading: false });
        return true;
      } else {
        set({ loading: false, error: response.message || 'Failed to clear cart' });
        return false;
      }
    } catch (err: any) {
      set({ loading: false, error: err.message || 'Error clearing cart' });
      return false;
    }
  },

  getCartTotal: () => {
    return get().items.reduce((total, item) => total + item.price * item.quantity, 0);
  },

  getCartCount: () => {
    return get().items.reduce((count, item) => count + item.quantity, 0);
  },
}));
