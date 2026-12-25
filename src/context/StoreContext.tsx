import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  SEED_ACTIVITIES,
  SEED_BANNERS,
  SEED_CATEGORIES,
  SEED_ORDERS,
  SEED_PRODUCTS,
  SEED_REVIEWS,
  SEED_STORES,
  SEED_USERS,
} from '../data/seed';
import { getTranslation } from '../i18n/translations';
import {
  ActivityLog,
  Banner,
  CartItem,
  Category,
  DeliveryAddress,
  DeliveryMethodId,
  Language,
  Order,
  OrderStatus,
  PaymentMethodId,
  Product,
  Review,
  Store,
  StoreStatus,
  ToastMessage,
  UserAccount,
  UserRole,
} from '../types';
import { DELIVERY_FEES } from '../utils/format';

const STORAGE_KEY = 'marketflow_demo_state_v1';

interface PersistedState {
  lang: Language;
  stores: Store[];
  categories: Category[];
  products: Product[];
  reviews: Review[];
  banners: Banner[];
  users: UserAccount[];
  orders: Order[];
  activities: ActivityLog[];
  cart: CartItem[];
  wishlist: string[];
  commissionRate: number;
  activeSellerStoreId: string;
}

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed.stores && parsed.products && parsed.categories) {
        return {
          lang: parsed.lang === 'bn' ? 'bn' : 'en',
          stores: parsed.stores,
          categories: parsed.categories,
          products: parsed.products,
          reviews: parsed.reviews ?? SEED_REVIEWS,
          banners: parsed.banners ?? SEED_BANNERS,
          users: parsed.users ?? SEED_USERS,
          orders: parsed.orders ?? SEED_ORDERS,
          activities: parsed.activities ?? SEED_ACTIVITIES,
          cart: parsed.cart ?? [],
          wishlist: parsed.wishlist ?? ['prod-1', 'prod-4'],
          commissionRate: typeof parsed.commissionRate === 'number' ? parsed.commissionRate : 10,
          activeSellerStoreId: parsed.activeSellerStoreId ?? SEED_STORES[0].id,
        };
      }
    }
  } catch {
    // Fallback cleanly to seed data if storage is blocked or malformed
  }

  return {
    lang: 'en',
    stores: SEED_STORES,
    categories: SEED_CATEGORIES,
    products: SEED_PRODUCTS,
    reviews: SEED_REVIEWS,
    banners: SEED_BANNERS,
    users: SEED_USERS,
    orders: SEED_ORDERS,
    activities: SEED_ACTIVITIES,
    cart: [
      { productId: 'prod-1', storeId: 'store-fashion', quantity: 1, selectedOption: 'L' },
      { productId: 'prod-2', storeId: 'store-electronics', quantity: 1, selectedOption: 'Midnight Navy' },
    ],
    wishlist: ['prod-3', 'prod-4'],
    commissionRate: 10,
    activeSellerStoreId: SEED_STORES[0].id,
  };
}

interface StoreContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  t: ReturnType<typeof getTranslation>;
  role: UserRole;
  setRole: (role: UserRole) => void;
  stores: Store[];
  categories: Category[];
  products: Product[];
  reviews: Review[];
  banners: Banner[];
  users: UserAccount[];
  orders: Order[];
  activities: ActivityLog[];
  cart: CartItem[];
  wishlist: string[];
  commissionRate: number;
  activeSellerStoreId: string;
  setActiveSellerStoreId: (id: string) => void;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  notify: (message: string, type?: ToastMessage['type']) => void;
  cartCount: number;
  addToCart: (productId: string, quantity?: number, selectedOption?: string) => void;
  updateCartQuantity: (productId: string, selectedOption: string | undefined, delta: number) => void;
  removeFromCart: (productId: string, selectedOption?: string) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  placeMultiVendorOrder: (
    address: DeliveryAddress,
    deliveryMethod: DeliveryMethodId,
    paymentMethod: PaymentMethodId
  ) => Order[];
  addReview: (productId: string, author: string, location: string, rating: number, comment: string) => void;
  addProduct: (product: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'createdAt'>) => void;
  updateProduct: (productId: string, patch: Partial<Product>) => void;
  deleteProduct: (productId: string) => void;
  updateStock: (productId: string, stock: number) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus, actorRole?: UserRole) => void;
  updateStoreProfile: (storeId: string, patch: Partial<Store>) => void;
  updateStoreStatus: (storeId: string, status: StoreStatus) => void;
  toggleUserStatus: (userId: string) => void;
  addCategory: (nameEn: string, nameBn: string, descEn?: string, descBn?: string) => void;
  deleteCategory: (categoryId: string) => void;
  addBanner: (banner: Omit<Banner, 'id'>) => void;
  toggleBannerActive: (bannerId: string) => void;
  deleteBanner: (bannerId: string) => void;
  setCommissionRate: (rate: number) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadInitialState());
  const [role, setRoleState] = useState<UserRole>('customer');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const t = useMemo(() => getTranslation(state.lang), [state.lang]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  }, [state]);

  const notify = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((item) => item.id !== id));
    }, 3200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const pushActivity = useCallback(
    (actor: string, actorRole: UserRole, actionEn: string, actionBn: string, storeId?: string) => {
      const log: ActivityLog = {
        id: `act-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        actor,
        role: actorRole,
        action: { en: actionEn, bn: actionBn },
        timestamp: new Date().toISOString(),
        storeId,
      };
      setState((prev) => ({
        ...prev,
        activities: [log, ...prev.activities].slice(0, 60),
      }));
    },
    []
  );

  const setLang = useCallback((lang: Language) => {
    setState((prev) => ({ ...prev, lang }));
  }, []);

  const setRole = useCallback((nextRole: UserRole) => {
    setRoleState(nextRole);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const setActiveSellerStoreId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeSellerStoreId: id }));
  }, []);

  const addToCart = useCallback(
    (productId: string, quantity = 1, selectedOption?: string) => {
      setState((prev) => {
        const product = prev.products.find((p) => p.id === productId);
        if (!product || product.stock <= 0) return prev;
        const resolvedOption = selectedOption ?? product.variant?.options[0];
        const existingIndex = prev.cart.findIndex(
          (item) => item.productId === productId && item.selectedOption === resolvedOption
        );
        const nextCart = [...prev.cart];
        if (existingIndex >= 0) {
          const updatedQty = Math.min(product.stock, nextCart[existingIndex].quantity + quantity);
          nextCart[existingIndex] = { ...nextCart[existingIndex], quantity: updatedQty };
        } else {
          nextCart.push({
            productId,
            storeId: product.storeId,
            quantity: Math.min(product.stock, quantity),
            selectedOption: resolvedOption,
          });
        }
        return { ...prev, cart: nextCart };
      });
      notify(t.catalog.addedToBag, 'success');
    },
    [notify, t.catalog.addedToBag]
  );

  const updateCartQuantity = useCallback(
    (productId: string, selectedOption: string | undefined, delta: number) => {
      setState((prev) => {
        const product = prev.products.find((p) => p.id === productId);
        if (!product) return prev;
        const nextCart = prev.cart
          .map((item) => {
            if (item.productId === productId && item.selectedOption === selectedOption) {
              const nextQty = item.quantity + delta;
              if (nextQty <= 0) return null;
              return { ...item, quantity: Math.min(product.stock, nextQty) };
            }
            return item;
          })
          .filter(Boolean) as CartItem[];
        return { ...prev, cart: nextCart };
      });
    },
    []
  );

  const removeFromCart = useCallback((productId: string, selectedOption?: string) => {
    setState((prev) => ({
      ...prev,
      cart: prev.cart.filter(
        (item) => !(item.productId === productId && item.selectedOption === selectedOption)
      ),
    }));
  }, []);

  const clearCart = useCallback(() => {
    setState((prev) => ({ ...prev, cart: [] }));
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setState((prev) => {
        const exists = prev.wishlist.includes(productId);
        return {
          ...prev,
          wishlist: exists
            ? prev.wishlist.filter((id) => id !== productId)
            : [...prev.wishlist, productId],
        };
      });
    },
    []
  );

  const placeMultiVendorOrder = useCallback(
    (
      address: DeliveryAddress,
      deliveryMethod: DeliveryMethodId,
      paymentMethod: PaymentMethodId
    ): Order[] => {
      const grouped = new Map<string, CartItem[]>();
      state.cart.forEach((item) => {
        const list = grouped.get(item.storeId) ?? [];
        list.push(item);
        grouped.set(item.storeId, list);
      });

      const orderNumber = 1042 + state.orders.length;
      const groupId = `GRP-2026-${orderNumber}`;
      const createdOrders: Order[] = [];
      const shippingPerStore = DELIVERY_FEES[deliveryMethod];
      const nowIso = new Date().toISOString();

      let idx = 0;
      grouped.forEach((items, storeId) => {
        const suffix = String.fromCharCode(65 + idx);
        idx += 1;
        const orderItems = items
          .map((ci) => {
            const product = state.products.find((p) => p.id === ci.productId);
            if (!product) return null;
            return {
              productId: product.id,
              productName: product.name,
              sku: product.sku,
              image: product.images[0],
              price: product.price,
              quantity: ci.quantity,
              selectedOption: ci.selectedOption,
            };
          })
          .filter(Boolean) as Order['items'];

        if (orderItems.length === 0) return;

        const subtotal = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
        const commissionAmount = Math.round((subtotal * state.commissionRate) / 100);
        const order: Order = {
          id: `MF-2026-${orderNumber}-${suffix}`,
          parentOrderGroupId: groupId,
          storeId,
          customerName: address.fullName,
          customerPhone: address.phone,
          deliveryAddress: address,
          deliveryMethod,
          paymentMethod,
          items: orderItems,
          subtotal,
          shippingFee: shippingPerStore,
          total: subtotal + shippingPerStore,
          commissionAmount,
          status: paymentMethod === 'cod' ? 'pending' : 'confirmed',
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        createdOrders.push(order);
      });

      if (createdOrders.length === 0) return [];

      setState((prev) => {
        // Deduct ordered stock
        const nextProducts = prev.products.map((product) => {
          const orderedQty = prev.cart
            .filter((ci) => ci.productId === product.id)
            .reduce((sum, ci) => sum + ci.quantity, 0);
          if (orderedQty > 0) {
            return { ...product, stock: Math.max(0, product.stock - orderedQty) };
          }
          return product;
        });

        const newLogs: ActivityLog[] = createdOrders.map((order) => {
          const store = prev.stores.find((s) => s.id === order.storeId);
          return {
            id: `act-${Date.now()}-${order.id}`,
            actor: address.fullName,
            role: 'customer',
            action: {
              en: `Placed split order ${order.id} at ${store?.name.en ?? order.storeId} (৳${order.total}).`,
              bn: `${store?.name.bn ?? order.storeId}-এ বিভক্ত অর্ডার ${order.id} সম্পন্ন হয়েছে (৳${order.total})।`,
            },
            timestamp: nowIso,
            storeId: order.storeId,
          };
        });

        return {
          ...prev,
          products: nextProducts,
          orders: [...createdOrders, ...prev.orders],
          cart: [],
          activities: [...newLogs, ...prev.activities].slice(0, 60),
        };
      });

      notify(t.checkout.confirmedTitle, 'success');
      return createdOrders;
    },
    [notify, state.cart, state.commissionRate, state.orders.length, state.products, t.checkout.confirmedTitle]
  );

  const addReview = useCallback(
    (productId: string, author: string, location: string, rating: number, comment: string) => {
      const review: Review = {
        id: `rev-${Date.now()}`,
        productId,
        author: author.trim(),
        location: location.trim() || 'Dhaka',
        rating,
        comment: comment.trim(),
        createdAt: new Date().toISOString(),
        verified: true,
      };
      setState((prev) => {
        const nextReviews = [review, ...prev.reviews];
        const productReviews = nextReviews.filter((r) => r.productId === productId);
        const avgRating =
          productReviews.reduce((acc, item) => acc + item.rating, 0) / productReviews.length;
        const nextProducts = prev.products.map((p) =>
          p.id === productId
            ? {
                ...p,
                rating: Number(avgRating.toFixed(1)),
                reviewCount: p.reviewCount + 1,
              }
            : p
        );
        return { ...prev, reviews: nextReviews, products: nextProducts };
      });
      notify(t.productDetail.reviewSubmitted, 'success');
    },
    [notify, t.productDetail.reviewSubmitted]
  );

  const addProduct = useCallback(
    (payload: Omit<Product, 'id' | 'rating' | 'reviewCount' | 'createdAt'>) => {
      const newProduct: Product = {
        ...payload,
        id: `prod-${Date.now()}`,
        rating: 5.0,
        reviewCount: 0,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        products: [newProduct, ...prev.products],
      }));
      pushActivity(
        'Seller',
        'seller',
        `Added product "${payload.name.en}" (${payload.sku}).`,
        `নতুন পণ্য যুক্ত করা হয়েছে: "${payload.name.bn}" (${payload.sku})।`,
        payload.storeId
      );
      notify(t.seller.productSaved, 'success');
    },
    [notify, pushActivity, t.seller.productSaved]
  );

  const updateProduct = useCallback(
    (productId: string, patch: Partial<Product>) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? { ...p, ...patch } : p)),
      }));
      notify(t.seller.productSaved, 'success');
    },
    [notify, t.seller.productSaved]
  );

  const deleteProduct = useCallback(
    (productId: string) => {
      setState((prev) => ({
        ...prev,
        products: prev.products.filter((p) => p.id !== productId),
        cart: prev.cart.filter((item) => item.productId !== productId),
        wishlist: prev.wishlist.filter((id) => id !== productId),
      }));
      notify(t.seller.productDeleted, 'info');
    },
    [notify, t.seller.productDeleted]
  );

  const updateStock = useCallback(
    (productId: string, stock: number) => {
      const safeStock = Math.max(0, Math.floor(stock));
      setState((prev) => ({
        ...prev,
        products: prev.products.map((p) => (p.id === productId ? { ...p, stock: safeStock } : p)),
      }));
      notify(t.seller.stockUpdated, 'info');
    },
    [notify, t.seller.stockUpdated]
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus, actorRole: UserRole = 'seller') => {
      const target = state.orders.find((o) => o.id === orderId);
      setState((prev) => ({
        ...prev,
        orders: prev.orders.map((order) =>
          order.id === orderId
            ? { ...order, status, updatedAt: new Date().toISOString() }
            : order
        ),
      }));
      pushActivity(
        actorRole === 'admin' ? 'Super Admin' : 'Seller',
        actorRole,
        `Updated order ${orderId} status to ${status}.`,
        `অর্ডার ${orderId}-এর স্ট্যাটাস "${status}" করা হয়েছে।`,
        target?.storeId
      );
      notify(t.seller.orderUpdated, 'success');
    },
    [notify, pushActivity, state.orders, t.seller.orderUpdated]
  );

  const updateStoreProfile = useCallback(
    (storeId: string, patch: Partial<Store>) => {
      setState((prev) => ({
        ...prev,
        stores: prev.stores.map((store) => (store.id === storeId ? { ...store, ...patch } : store)),
      }));
      pushActivity(
        'Seller',
        'seller',
        `Updated store branding and contact profile.`,
        `স্টোরের প্রোফাইল ও যোগাযোগের তথ্য হালনাগাদ করা হয়েছে।`,
        storeId
      );
      notify(t.seller.profileSaved, 'success');
    },
    [notify, pushActivity, t.seller.profileSaved]
  );

  const updateStoreStatus = useCallback(
    (storeId: string, status: StoreStatus) => {
      const target = state.stores.find((s) => s.id === storeId);
      setState((prev) => ({
        ...prev,
        stores: prev.stores.map((s) => (s.id === storeId ? { ...s, status } : s)),
      }));
      pushActivity(
        'Super Admin',
        'admin',
        `Changed store "${target?.name.en ?? storeId}" status to ${status}.`,
        `স্টোর "${target?.name.bn ?? storeId}"-এর স্ট্যাটাস ${status} করা হয়েছে।`,
        storeId
      );
      notify(t.admin.storeUpdated, 'success');
    },
    [notify, pushActivity, state.stores, t.admin.storeUpdated]
  );

  const toggleUserStatus = useCallback(
    (userId: string) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === userId ? { ...u, status: u.status === 'active' ? 'suspended' : 'active' } : u
        ),
      }));
      notify(t.admin.storeUpdated, 'info');
    },
    [notify, t.admin.storeUpdated]
  );

  const addCategory = useCallback(
    (nameEn: string, nameBn: string, descEn = '', descBn = '') => {
      const slug = nameEn.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const category: Category = {
        id: `cat-${Date.now()}`,
        slug,
        name: { en: nameEn.trim(), bn: nameBn.trim() || nameEn.trim() },
        description: { en: descEn.trim(), bn: descBn.trim() },
      };
      setState((prev) => ({ ...prev, categories: [...prev.categories, category] }));
      pushActivity(
        'Super Admin',
        'admin',
        `Created category "${category.name.en}".`,
        `নতুন ক্যাটাগরি "${category.name.bn}" তৈরি করা হয়েছে।`
      );
      notify('Category added.', 'success');
    },
    [notify, pushActivity]
  );

  const deleteCategory = useCallback((categoryId: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.filter((c) => c.id !== categoryId),
    }));
  }, []);

  const addBanner = useCallback(
    (banner: Omit<Banner, 'id'>) => {
      const newBanner: Banner = { ...banner, id: `banner-${Date.now()}` };
      setState((prev) => ({ ...prev, banners: [newBanner, ...prev.banners] }));
      pushActivity(
        'Super Admin',
        'admin',
        `Published homepage banner "${banner.title.en}".`,
        `হোমপেজ ব্যানার "${banner.title.bn}" যুক্ত করা হয়েছে।`
      );
      notify('Banner created.', 'success');
    },
    [notify, pushActivity]
  );

  const toggleBannerActive = useCallback((bannerId: string) => {
    setState((prev) => ({
      ...prev,
      banners: prev.banners.map((b) => (b.id === bannerId ? { ...b, active: !b.active } : b)),
    }));
  }, []);

  const deleteBanner = useCallback((bannerId: string) => {
    setState((prev) => ({
      ...prev,
      banners: prev.banners.filter((b) => b.id !== bannerId),
    }));
  }, []);

  const setCommissionRate = useCallback(
    (rate: number) => {
      const safeRate = Math.max(0, Math.min(40, rate));
      setState((prev) => ({
        ...prev,
        commissionRate: safeRate,
        orders: prev.orders.map((order) => ({
          ...order,
          commissionAmount: Math.round((order.subtotal * safeRate) / 100),
        })),
      }));
      pushActivity(
        'Super Admin',
        'admin',
        `Updated platform commission rate to ${safeRate}%.`,
        `প্ল্যাটফর্ম কমিশন হার ${safeRate}% করা হয়েছে।`
      );
      notify(t.admin.commissionUpdated, 'success');
    },
    [notify, pushActivity, t.admin.commissionUpdated]
  );

  const resetDemoData = useCallback(() => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    setState({
      lang: state.lang,
      stores: SEED_STORES,
      categories: SEED_CATEGORIES,
      products: SEED_PRODUCTS,
      reviews: SEED_REVIEWS,
      banners: SEED_BANNERS,
      users: SEED_USERS,
      orders: SEED_ORDERS,
      activities: SEED_ACTIVITIES,
      cart: [
        { productId: 'prod-1', storeId: 'store-fashion', quantity: 1, selectedOption: 'L' },
        { productId: 'prod-2', storeId: 'store-electronics', quantity: 1, selectedOption: 'Midnight Navy' },
      ],
      wishlist: ['prod-3', 'prod-4'],
      commissionRate: 10,
      activeSellerStoreId: SEED_STORES[0].id,
    });
    notify(t.demoResetDone, 'info');
  }, [notify, state.lang, t.demoResetDone]);

  const cartCount = useMemo(
    () => state.cart.reduce((sum, item) => sum + item.quantity, 0),
    [state.cart]
  );

  const value: StoreContextValue = {
    lang: state.lang,
    setLang,
    t,
    role,
    setRole,
    stores: state.stores,
    categories: state.categories,
    products: state.products,
    reviews: state.reviews,
    banners: state.banners,
    users: state.users,
    orders: state.orders,
    activities: state.activities,
    cart: state.cart,
    wishlist: state.wishlist,
    commissionRate: state.commissionRate,
    activeSellerStoreId: state.activeSellerStoreId,
    setActiveSellerStoreId,
    toasts,
    dismissToast,
    notify,
    cartCount,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
    toggleWishlist,
    placeMultiVendorOrder,
    addReview,
    addProduct,
    updateProduct,
    deleteProduct,
    updateStock,
    updateOrderStatus,
    updateStoreProfile,
    updateStoreStatus,
    toggleUserStatus,
    addCategory,
    deleteCategory,
    addBanner,
    toggleBannerActive,
    deleteBanner,
    setCommissionRate,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
