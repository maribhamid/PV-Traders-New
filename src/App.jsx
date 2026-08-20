import React, { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useCart } from './hooks/useCart';

// Reusable Components
import Navbar from './components/Navbar';

// Page Components
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetail from './pages/ProductDetail';
import Checkout from './pages/Checkout';
import Admin from './pages/Admin';

import './App.css';

function App() {
  const { cart, updateCartQty, removeFromCart, cartTotal } = useCart();
  const [cartOpen, setCartOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notice, setNotice] = useState('');
  const navigate = useNavigate();

  const formatPrice = (price) => `Rs. ${price.toLocaleString('en-IN')}`;

  const showNotice = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 2200);
  };

  const handleProceedToCheckout = () => {
    setCartOpen(false);
    navigate('/checkout');
  };

  return (
    <div className="app-shell">
      {/* Upper Announcement Bar */}
      <div className="announcement">Complimentary delivery on orders over Rs. 50,000</div>
      
      {/* Global Header Navigation */}
      <Navbar 
        setCartOpen={setCartOpen} 
        searchQuery={searchQuery} 
        setSearchQuery={setSearchQuery} 
      />

      {/* Pages Routes */}
      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home onProductAdded={showNotice} />} />
          <Route 
            path="/shop" 
            element={
              <Shop 
                searchQuery={searchQuery} 
                setSearchQuery={setSearchQuery} 
                onProductAdded={showNotice} 
              />
            } 
          />
          <Route 
            path="/sale" 
            element={
              <Shop 
                searchQuery={searchQuery} 
                setSearchQuery={setSearchQuery} 
                onProductAdded={showNotice} 
              />
            } 
          />
          <Route path="/product/:slug" element={<ProductDetail onProductAdded={showNotice} />} />
          <Route path="/checkout" element={<Checkout onProductAdded={showNotice} />} />
          <Route path="/admin" element={<Admin onProductAdded={showNotice} />} />
        </Routes>
      </main>

      {/* Global Footer */}
      <footer id="journal">
        <div>
          <div className="brand footer-brand">PV Traders<span>.</span></div>
          <p>Objects with a sense of place.</p>
        </div>
        <span>© 2026 PV Traders Home</span>
      </footer>

      {/* Toast Notice System */}
      {notice && <div className="toast">{notice}</div>}

      {/* Global Cart Sidebar Drawer */}
      {cartOpen && (
        <div className="drawer-backdrop" onClick={() => setCartOpen(false)}>
          <aside className="cart-drawer" onClick={(event) => event.stopPropagation()}>
            <div className="drawer-heading">
              <div>
                <p className="eyebrow">Your selection</p>
                <h2>Shopping bag</h2>
              </div>
              <button 
                className="icon-button" 
                aria-label="Close shopping bag" 
                onClick={() => setCartOpen(false)}
              >
                <X size={20} />
              </button>
            </div>

            {cart.length === 0 ? (
              <div className="empty-bag">
                <ShoppingBag size={30} />
                <p>Your bag is waiting for something beautiful.</p>
              </div>
            ) : (
              <>
                <div className="cart-items">
                  {cart.map((item) => {
                    const finalPrice = item.product.effectivePrice || item.product.price;
                    return (
                      <div className="cart-item" key={`${item.product.id}-${item.selectedColor}`}>
                        <img src={item.product.images[0]} alt={item.product.name} />
                        <div>
                          <h3>{item.product.name}</h3>
                          {item.selectedColor && (
                            <div className="item-meta">Color: {item.selectedColor}</div>
                          )}
                          <p>{formatPrice(finalPrice)}</p>
                          <div className="quantity">
                            <button 
                              onClick={() => updateCartQty(item.product.id, item.selectedColor, item.quantity - 1)}
                              aria-label="Decrease quantity"
                            >
                              <Minus size={13} />
                            </button>
                            <span>{item.quantity}</span>
                            <button 
                              onClick={() => updateCartQty(item.product.id, item.selectedColor, item.quantity + 1)}
                              aria-label="Increase quantity"
                            >
                              <Plus size={13} />
                            </button>
                            <button 
                              className="remove" 
                              onClick={() => removeFromCart(item.product.id, item.selectedColor)}
                            >
                              Remove
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="cart-total">
                  <span>Subtotal</span>
                  <strong>{formatPrice(cartTotal)}</strong>
                </div>

                <button className="dark-button full-width" onClick={handleProceedToCheckout}>
                  Proceed to checkout <ArrowRight size={16} />
                </button>
              </>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}

export default App;
