import React, { createContext, useState, useEffect } from 'react';
import { getStorage, setStorage, removeStorage } from '../utils/storage';
import { INITIAL_PRODUCTS, INITIAL_CONTENT, INITIAL_SALES } from '../utils/seedData';
import { 
  collection, 
  doc, 
  setDoc, 
  onSnapshot, 
  updateDoc, 
  deleteDoc 
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../firebase';

// Create all Contexts
export const ProductContext = createContext();
export const CartContext = createContext();
export const WishlistContext = createContext();
export const AdminContext = createContext();
export const OrderContext = createContext();
export const ContentContext = createContext();
export const SalesContext = createContext();

// Predefined Admin Credentials
const ADMIN_CREDENTIALS = {
  email: "admin@example.com",
  password: "Admin@12345"
};

export const AppProvider = ({ children }) => {
  // 1. PRODUCTS STATE
  const [products, setProducts] = useState(() => {
    return getStorage('furniture_products', INITIAL_PRODUCTS);
  });

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setStorage('furniture_products', products);
    }
  }, [products]);

  // 2. SALES STATE
  const [sales, setSales] = useState(() => {
    return getStorage('furniture_sales', INITIAL_SALES);
  });

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setStorage('furniture_sales', sales);
    }
  }, [sales]);

  // 3. WISHLIST STATE (Local to browser client)
  const [wishlist, setWishlist] = useState(() => {
    return getStorage('furniture_wishlist', []);
  });

  useEffect(() => {
    setStorage('furniture_wishlist', wishlist);
  }, [wishlist]);

  // 4. CART STATE (Local to browser client)
  const [cart, setCart] = useState(() => {
    return getStorage('furniture_cart', []);
  });

  useEffect(() => {
    setStorage('furniture_cart', cart);
  }, [cart]);

  // 5. ORDERS STATE
  const [orders, setOrders] = useState(() => {
    return getStorage('furniture_orders', []);
  });

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setStorage('furniture_orders', orders);
    }
  }, [orders]);

  // 6. CONTENT EDIT STATE (Homepage dynamic blocks)
  const [siteContent, setSiteContent] = useState(() => {
    return getStorage('furniture_site_content', INITIAL_CONTENT);
  });

  useEffect(() => {
    if (!isFirebaseConfigured) {
      setStorage('furniture_site_content', siteContent);
    }
  }, [siteContent]);

  // Firebase Real-time Synchronization Listeners
  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;

    // A. Sync Products
    const unsubscribeProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      if (snapshot.empty) {
        console.log("Seeding Firestore products collection...");
        INITIAL_PRODUCTS.forEach((item) => {
          setDoc(doc(db, 'products', item.id), item);
        });
      } else {
        const loadedProducts = [];
        snapshot.forEach((d) => loadedProducts.push(d.data()));
        setProducts(loadedProducts);
      }
    });

    // B. Sync Sales configuration
    const unsubscribeSales = onSnapshot(doc(db, 'settings', 'sales'), (d) => {
      if (!d.exists()) {
        console.log("Seeding Firestore sales configuration...");
        setDoc(doc(db, 'settings', 'sales'), INITIAL_SALES);
      } else {
        setSales(d.data());
      }
    });

    // C. Sync Site Content configuration
    const unsubscribeContent = onSnapshot(doc(db, 'settings', 'siteContent'), (d) => {
      if (!d.exists()) {
        console.log("Seeding Firestore site content config...");
        setDoc(doc(db, 'settings', 'siteContent'), INITIAL_CONTENT);
      } else {
        setSiteContent(d.data());
      }
    });

    // D. Sync Orders
    const unsubscribeOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      const loadedOrders = [];
      snapshot.forEach((d) => loadedOrders.push(d.data()));
      // Sort orders descending by date
      loadedOrders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      setOrders(loadedOrders);
    });

    return () => {
      unsubscribeProducts();
      unsubscribeSales();
      unsubscribeContent();
      unsubscribeOrders();
    };
  }, [isFirebaseConfigured]);

  // Dynamic helper to compute product prices based on active sales
  const getProductDetails = (product) => {
    const isGlobalSaleActive = sales.active;
    const isIncludedInGlobalSale = sales.includedProductIds.includes(product.id);
    
    let onSale = product.onSale;
    let salePercentage = product.salePercentage;
    let price = product.price;
    let salePrice = product.salePrice;

    if (isGlobalSaleActive && isIncludedInGlobalSale) {
      onSale = true;
      salePercentage = sales.discountPercentage;
      salePrice = Math.round(price * (1 - sales.discountPercentage / 100));
    }

    return {
      ...product,
      onSale,
      salePercentage,
      salePrice,
      effectivePrice: onSale ? salePrice : price
    };
  };

  const activeProducts = products.map(getProductDetails);

  // CRUD Actions
  const addProduct = (newProduct) => {
    if (isFirebaseConfigured && db) {
      setDoc(doc(db, 'products', newProduct.id), newProduct);
    } else {
      setProducts(prev => [newProduct, ...prev]);
    }
  };

  const updateProduct = (updatedProduct) => {
    if (isFirebaseConfigured && db) {
      setDoc(doc(db, 'products', updatedProduct.id), updatedProduct);
    } else {
      setProducts(prev => prev.map(p => p.id === updatedProduct.id ? updatedProduct : p));
    }
  };

  const deleteProduct = (productId) => {
    if (isFirebaseConfigured && db) {
      deleteDoc(doc(db, 'products', productId));
    } else {
      setProducts(prev => prev.filter(p => p.id !== productId));
    }
  };

  const toggleWishlist = (productId) => {
    setWishlist(prev => {
      if (prev.includes(productId)) {
        return prev.filter(id => id !== productId);
      } else {
        return [...prev, productId];
      }
    });
  };

  const addToCart = (product, quantity = 1, color = '') => {
    setCart(prev => {
      const existingIndex = prev.findIndex(item => item.product.id === product.id && item.selectedColor === color);
      if (existingIndex > -1) {
        const updated = [...prev];
        const newQty = updated[existingIndex].quantity + quantity;
        const maxStock = product.stock || 10;
        updated[existingIndex].quantity = Math.min(newQty, maxStock);
        return updated;
      } else {
        return [...prev, { product, quantity, selectedColor: color || (product.colors && product.colors[0]) || '' }];
      }
    });
  };

  const removeFromCart = (productId, color = '') => {
    setCart(prev => prev.filter(item => !(item.product.id === productId && item.selectedColor === color)));
  };

  const updateCartQty = (productId, color, quantity) => {
    if (quantity <= 0) {
      removeFromCart(productId, color);
      return;
    }
    setCart(prev => prev.map(item => {
      if (item.product.id === productId && item.selectedColor === color) {
        const maxStock = item.product.stock || 10;
        return { ...item, quantity: Math.min(quantity, maxStock) };
      }
      return item;
    }));
  };

  const clearCart = () => {
    setCart([]);
  };

  // Cart Calculations
  const cartSubtotal = cart.reduce((sum, item) => {
    const currentProduct = activeProducts.find(p => p.id === item.product.id) || item.product;
    return sum + (currentProduct.price * item.quantity);
  }, 0);

  const cartTotal = cart.reduce((sum, item) => {
    const currentProduct = activeProducts.find(p => p.id === item.product.id) || item.product;
    const finalPrice = currentProduct.effectivePrice || currentProduct.salePrice || currentProduct.price;
    return sum + (finalPrice * item.quantity);
  }, 0);

  const cartDiscount = cartSubtotal - cartTotal;

  // Admin Session
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState(() => {
    return getStorage('furniture_admin_session', false);
  });

  const adminLogin = (email, password) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (email.toLowerCase() === ADMIN_CREDENTIALS.email.toLowerCase() && password === ADMIN_CREDENTIALS.password) {
          setIsAdminAuthenticated(true);
          setStorage('furniture_admin_session', true);
          resolve(true);
        } else {
          reject(new Error("Invalid email or password."));
        }
      }, 800);
    });
  };

  const adminLogout = () => {
    setIsAdminAuthenticated(false);
    removeStorage('furniture_admin_session');
  };

  // Orders Actions
  const addOrder = (orderData) => {
    const newOrder = {
      id: `ORD-${Math.floor(100000 + Math.random() * 900000)}`,
      status: "pending",
      createdAt: new Date().toISOString(),
      ...orderData
    };
    if (isFirebaseConfigured && db) {
      setDoc(doc(db, 'orders', newOrder.id), newOrder);
    } else {
      setOrders(prev => [newOrder, ...prev]);
    }
    return newOrder;
  };

  const updateOrderStatus = (orderId, newStatus) => {
    if (isFirebaseConfigured && db) {
      updateDoc(doc(db, 'orders', orderId), { status: newStatus });
    } else {
      setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
    }
  };

  const updateOrder = (updatedOrder) => {
    if (isFirebaseConfigured && db) {
      setDoc(doc(db, 'orders', updatedOrder.id), updatedOrder);
    } else {
      setOrders(prev => prev.map(o => o.id === updatedOrder.id ? updatedOrder : o));
    }
  };

  const updateSiteContent = (updatedContent) => {
    if (isFirebaseConfigured && db) {
      setDoc(doc(db, 'settings', 'siteContent'), updatedContent);
    } else {
      setSiteContent(updatedContent);
    }
  };

  const updateSales = (updatedSales) => {
    if (isFirebaseConfigured && db) {
      setDoc(doc(db, 'settings', 'sales'), updatedSales);
    } else {
      setSales(updatedSales);
    }
  };

  // Export/Import State Backups
  const exportAppState = () => {
    return JSON.stringify({
      furniture_products: products,
      furniture_orders: orders,
      furniture_sales: sales,
      furniture_site_content: siteContent,
      furniture_wishlist: wishlist
    }, null, 2);
  };

  const importAppState = async (jsonString) => {
    try {
      const parsed = JSON.parse(jsonString);
      if (isFirebaseConfigured && db) {
        if (parsed.furniture_products) {
          for (const item of parsed.furniture_products) {
            await setDoc(doc(db, 'products', item.id), item);
          }
        }
        if (parsed.furniture_orders) {
          for (const item of parsed.furniture_orders) {
            await setDoc(doc(db, 'orders', item.id), item);
          }
        }
        if (parsed.furniture_sales) {
          await setDoc(doc(db, 'settings', 'sales'), parsed.furniture_sales);
        }
        if (parsed.furniture_site_content) {
          await setDoc(doc(db, 'settings', 'siteContent'), parsed.furniture_site_content);
        }
        if (parsed.furniture_wishlist) {
          setWishlist(parsed.furniture_wishlist);
        }
      } else {
        if (parsed.furniture_products) setProducts(parsed.furniture_products);
        if (parsed.furniture_orders) setOrders(parsed.furniture_orders);
        if (parsed.furniture_sales) setSales(parsed.furniture_sales);
        if (parsed.furniture_site_content) setSiteContent(parsed.furniture_site_content);
        if (parsed.furniture_wishlist) setWishlist(parsed.furniture_wishlist);
      }
      return { success: true };
    } catch (e) {
      console.error("Failed to import back up JSON:", e);
      return { success: false, error: e.message };
    }
  };

  return (
    <ProductContext.Provider value={{ products: activeProducts, rawProducts: products, addProduct, updateProduct, deleteProduct, getProductDetails }}>
      <SalesContext.Provider value={{ sales, setSales: updateSales }}>
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateCartQty, clearCart, cartSubtotal, cartTotal, cartDiscount }}>
          <WishlistContext.Provider value={{ wishlist, toggleWishlist }}>
            <AdminContext.Provider value={{ isAdminAuthenticated, adminLogin, adminLogout, ADMIN_CREDENTIALS }}>
              <OrderContext.Provider value={{ orders, addOrder, updateOrderStatus, updateOrder }}>
                <ContentContext.Provider value={{ siteContent, updateSiteContent, exportAppState, importAppState }}>
                  {children}
                </ContentContext.Provider>
              </OrderContext.Provider>
            </AdminContext.Provider>
          </WishlistContext.Provider>
        </CartContext.Provider>
      </SalesContext.Provider>
    </ProductContext.Provider>
  );
};
