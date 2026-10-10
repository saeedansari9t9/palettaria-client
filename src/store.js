import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// ─── Product Store ───────────────────────────────────────────────────────────
export const useProductStore = create((set) => ({
  products: [],
  loading: false,
  error: null,

  fetchProducts: async () => {
    set({ loading: true });
    try {
      const res = await axios.get(`${API_URL}/products`);
      set({ products: res.data, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  addProduct: async (formData) => {
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.post(`${API_URL}/products`, formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      set(state => ({ products: [res.data, ...state.products] }));
      return { ok: true, data: res.data };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },

  updateProduct: async (id, formData) => {
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.patch(`${API_URL}/products/${id}`, formData, {
        headers: { 
          'Content-Type': 'multipart/form-data',
          'Authorization': `Bearer ${token}`
        }
      });
      set(state => ({
        products: state.products.map(p => (p._id === id || p.id === id) ? res.data : p)
      }));
      return { ok: true, data: res.data };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },

  deleteProduct: async (id) => {
    try {
      const { token } = useAuthStore.getState();
      await axios.delete(`${API_URL}/products/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      set(state => ({
        products: state.products.filter(p => p._id !== id && p.id !== id)
      }));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },
}));

// ─── Category Store ──────────────────────────────────────────────────────────
export const useCategoryStore = create((set, get) => ({
  categories: [],
  loading: false,

  fetchCategories: async () => {
    set({ loading: true });
    try {
      const res = await axios.get(`${API_URL}/categories`);
      set({ categories: res.data, loading: false });
    } catch (err) {
      console.error('Failed to fetch categories:', err);
      set({ loading: false });
    }
  },

  addCategory: async (categoryData) => {
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.post(`${API_URL}/categories`, categoryData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      set(state => ({ categories: [...state.categories, res.data] }));
      return { ok: true, data: res.data };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },

  updateCategory: async (id, categoryData) => {
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.patch(`${API_URL}/categories/${id}`, categoryData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      set(state => ({
        categories: state.categories.map(c => ((c._id === id || c.id === id) ? res.data : c))
      }));
      return { ok: true, data: res.data };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },

  deleteCategory: async (id) => {
    try {
      const { token } = useAuthStore.getState();
      await axios.delete(`${API_URL}/categories/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      set(state => ({
        categories: state.categories.filter(c => c._id !== id && c.id !== id)
      }));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },
}));

// Export PRODUCTS and CATEGORIES for backward compatibility
export const PRODUCTS = []; // Initially empty, populated by fetchProducts
export const CATEGORIES = ['All', 'Clay Art', 'Paintings', 'Islamic Art'];

// ─── Cart Store ──────────────────────────────────────────────────────────────
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      addItem: (product, qty = 1) => {
        const productId = product._id || product.id;
        if (!productId) {
          // If no ID (shouldn't happen with DB), use name as fallback or just add as new
          set(state => ({ items: [...state.items, { ...product, qty }] }));
          return;
        }

        const existing = get().items.find(i => (i._id || i.id) === productId);
        if (existing) {
          set(state => ({
            items: state.items.map(i =>
              (i._id || i.id) === productId ? { ...i, qty: i.qty + qty } : i
            ),
          }));
        } else {
          set(state => ({ items: [...state.items, { ...product, qty }] }));
        }
      },
      removeItem: id =>
        set(state => ({ items: state.items.filter(i => (i._id !== id && i.id !== id)) })),
      updateQty: (id, qty) => {
        if (qty < 1) return get().removeItem(id);
        set(state => ({
          items: state.items.map(i => ((i._id === id || i.id === id) ? { ...i, qty } : i)),
        }));
      },
      clearCart: () => set({ items: [] }),
    }),
    { name: 'palettaria-cart' }
  )
);

// ─── Auth / Admin Store ──────────────────────────────────────────────────────
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAdmin: false,
      login: async (email, password) => {
        try {
          const res = await axios.post(`${API_URL}/auth/login`, { email, password });
          const { token, user } = res.data;
          set({ user, token, isAdmin: user.role === 'admin' });
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err.response?.data?.error || 'Login failed' };
        }
      },
      logout: () => set({ user: null, token: null, isAdmin: false }),
      register: async (name, email, password) => {
        try {
          const res = await axios.post(`${API_URL}/auth/register`, { name, email, password });
          const { token, user } = res.data;
          set({ user, token, isAdmin: user.role === 'admin' });
          return { ok: true };
        } catch (err) {
          return { ok: false, error: err.response?.data?.error || 'Registration failed' };
        }
      },
      updateUser: (updatedUser) => set(state => ({ user: { ...state.user, ...updatedUser } })),
    }),
    { name: 'palettaria-auth' }
  )
);

// ─── Orders Store ────────────────────────────────────────────────────────────
export const useOrderStore = create((set, get) => ({
  orders: [],
  loading: false,
  error: null,

  fetchOrders: async () => {
    set({ loading: true });
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.get(`${API_URL}/orders`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      set({ orders: res.data, loading: false });
    } catch (err) {
      set({ error: err.response?.data?.error || err.message, loading: false });
    }
  },

  addOrder: async (orderData) => {
    try {
      const palId = `PAL-${1000 + Math.floor(Math.random() * 9000)}`;
      const payload = { ...orderData, id: palId };
      const res = await axios.post(`${API_URL}/orders`, payload);
      set(state => ({ orders: [res.data, ...state.orders] }));
      return { ok: true, data: res.data };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },

  updateOrder: async (id, updates) => {
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.patch(`${API_URL}/orders/${id}`, updates, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      set(state => ({
        orders: state.orders.map(o => (o.id === id ? res.data : o)),
      }));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },

  deleteOrder: async (id) => {
    try {
      const { token } = useAuthStore.getState();
      await axios.delete(`${API_URL}/orders/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      set(state => ({ orders: state.orders.filter(o => o.id !== id) }));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },
}));

// ─── Settings Store ──────────────────────────────────────────────────────────
export const DEFAULT_SETTINGS = {
  storeName: 'Palettaria',
  tagline: 'Handmade with love & devotion',
  announcement: 'Free shipping on orders above Rs. 2,500 across Pakistan! ✨',
  contactEmail: 'palettaria.art@gmail.com',
  phone: '0327-8282721',
  whatsapp: '0327-8282721',
  address: 'Studio Palettaria, Karachi, Pakistan',
  city: 'Karachi',
  currency: 'PKR',
  currencySymbol: 'Rs.',
  shippingFee: 200,
  freeShippingThreshold: 2500,
  estimatedDeliveryDays: '3 - 5 business days',
  enableCOD: true,
  enableWhatsAppCheckout: true,
  advancePaymentRequired: true,
  advancePercent: 50,
  jazzCashTitle: 'Saeed Ansari',
  jazzCashNumber: '0327-8282721',
  easyPaisaTitle: 'Saeed Ansari',
  easyPaisaNumber: '0327-8282721',
  bankName: 'Meezan Bank',
  bankAccountTitle: 'Saeed Ansari',
  bankAccountNumber: '0101-0102030405',
  bankIban: 'PK12MEZN0001010102030405',
  instagramUrl: 'https://instagram.com/palettaria',
  facebookUrl: '',
};

export const useSettingsStore = create((set, get) => ({
  settings: DEFAULT_SETTINGS,
  loading: false,
  error: null,

  fetchSettings: async () => {
    set({ loading: true });
    try {
      const res = await axios.get(`${API_URL}/settings`);
      set({ settings: { ...DEFAULT_SETTINGS, ...res.data }, loading: false });
    } catch (err) {
      set({ error: err.message, loading: false });
    }
  },

  updateSettings: async (newSettings) => {
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.put(`${API_URL}/settings`, newSettings, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      set({ settings: { ...DEFAULT_SETTINGS, ...res.data } });
      return { ok: true, data: res.data };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },

  changePassword: async ({ currentPassword, newPassword }) => {
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.post(`${API_URL}/auth/change-password`, { currentPassword, newPassword }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      return { ok: true, message: res.data.message };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },

  updateProfile: async ({ name, email }) => {
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.patch(`${API_URL}/auth/profile`, { name, email }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      useAuthStore.getState().updateUser(res.data.user);
      return { ok: true, user: res.data.user };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  }
}));

// ─── Users Store ─────────────────────────────────────────────────────────────
export const useUserStore = create((set, get) => ({
  users: [],
  loading: false,
  error: null,

  fetchUsers: async () => {
    set({ loading: true });
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.get(`${API_URL}/users`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      set({ users: res.data, loading: false });
    } catch (err) {
      set({ error: err.response?.data?.error || err.message, loading: false });
    }
  },

  addUser: async (userData) => {
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.post(`${API_URL}/users`, userData, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      set(state => ({ users: [res.data, ...state.users] }));
      return { ok: true, data: res.data };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },

  updateUserRole: async (id, role) => {
    try {
      const { token } = useAuthStore.getState();
      const res = await axios.patch(`${API_URL}/users/${id}/role`, { role }, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      set(state => ({
        users: state.users.map(u => u._id === id ? { ...u, role: res.data.role } : u)
      }));
      return { ok: true, data: res.data };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  },

  deleteUser: async (id) => {
    try {
      const { token } = useAuthStore.getState();
      await axios.delete(`${API_URL}/users/${id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      set(state => ({
        users: state.users.filter(u => u._id !== id)
      }));
      return { ok: true };
    } catch (err) {
      return { ok: false, error: err.response?.data?.error || err.message };
    }
  }
}));
