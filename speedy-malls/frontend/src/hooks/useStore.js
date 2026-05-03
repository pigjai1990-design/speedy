import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useStore = create(
  persist(
    (set, get) => ({
      // User state
      user: null,
      token: null,
      isAuthenticated: false,

      // Region & Language
      region: 'CN',
      language: 'zh-CN',
      currency: 'CNY',

      // Cart
      cart: [],

      // Actions
      setUser: (user, token) => set({ user, token, isAuthenticated: true }),
      logout: () => set({ user: null, token: null, isAuthenticated: false, cart: [] }),

      setRegion: (region) => {
        const currencyMap = { CN: 'CNY', EU: 'GBP', HK: 'HKD' };
        set({ region, currency: currencyMap[region] });
      },

      setLanguage: (language) => set({ language }),

      // Cart actions
      addToCart: (product, quantity = 1) => {
        const cart = get().cart;
        const existing = cart.find(item => item.id === product.id);

        if (existing) {
          const updated = cart.map(item =>
            item.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
          set({ cart: updated });
        } else {
          set({ cart: [...cart, { ...product, quantity }] });
        }
      },

      removeFromCart: (productId) => {
        set({ cart: get().cart.filter(item => item.id !== productId) });
      },

      updateQuantity: (productId, quantity) => {
        if (quantity < 1) {
          get().removeFromCart(productId);
          return;
        }
        set({
          cart: get().cart.map(item =>
            item.id === productId ? { ...item, quantity } : item
          )
        });
      },

      clearCart: () => set({ cart: [] }),

      getCartTotal: () => {
        return get().cart.reduce((total, item) => {
          const price = item.vip_price || item.price;
          return total + price * item.quantity;
        }, 0);
      },
    }),
    {
      name: 'speedy-malls-storage',
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
        region: state.region,
        language: state.language,
        currency: state.currency,
        cart: state.cart,
      }),
    }
  )
);
