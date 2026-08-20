import React, { useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, Search, ShoppingBag, ChevronDown } from 'lucide-react';
import { useCart } from '../hooks/useCart';

export const Navbar = ({ setCartOpen, searchQuery, setSearchQuery }) => {
  const { cart } = useCart();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const totalCartQty = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    // Forward user to catalog page if searching from elsewhere
    if (location.pathname !== '/shop' && location.pathname !== '/sale') {
      navigate('/shop');
    }
  };

  const isCollectionActive = location.pathname === '/shop' || location.pathname === '/sale';

  return (
    <header className="site-header">
      <button 
        className="icon-button mobile-menu" 
        aria-label="Open menu" 
        onClick={() => setMenuOpen(!menuOpen)}
      >
        <Menu size={21} />
      </button>

      <Link className="brand" to="/">PV Traders<span>.</span></Link>

      <nav className={menuOpen ? 'nav-links is-open' : 'nav-links'}>
        <NavLink 
          to="/" 
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) => isActive ? 'active' : ''}
          end
        >
          Home
        </NavLink>
        
        {/* Collection Dropdown Navigation */}
        <div className={`nav-dropdown ${isCollectionActive ? 'active' : ''}`}>
          <Link 
            to="/shop" 
            className="nav-dropdown-trigger"
            onClick={() => setMenuOpen(false)}
          >
            Collection <ChevronDown size={11} style={{ marginLeft: '4px' }} />
          </Link>
          <div className="dropdown-menu">
            <Link 
              to="/shop" 
              className="dropdown-item"
              onClick={() => setMenuOpen(false)}
            >
              All Pieces
            </Link>
            <Link 
              to="/shop?filter=latest" 
              className="dropdown-item"
              onClick={() => setMenuOpen(false)}
            >
              Latest Arrivals
            </Link>
            <Link 
              to="/shop?filter=bestseller" 
              className="dropdown-item"
              onClick={() => setMenuOpen(false)}
            >
              Best Sellers
            </Link>
            <Link 
              to="/sale" 
              className="dropdown-item"
              style={{ color: 'var(--accent)', fontWeight: '600' }}
              onClick={() => setMenuOpen(false)}
            >
              Sale Reductions
            </Link>
          </div>
        </div>

        <NavLink 
          to="/admin" 
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) => isActive ? 'active' : ''}
        >
          Admin
        </NavLink>
      </nav>

      <div className="header-actions">
        <label className="search-box">
          <Search size={17} />
          <input 
            aria-label="Search products" 
            value={searchQuery} 
            onChange={handleSearchChange} 
            placeholder="Search" 
          />
        </label>

        <button 
          className="bag-button" 
          onClick={() => setCartOpen(true)} 
          aria-label="Open shopping bag"
        >
          <ShoppingBag size={19} />
          {totalCartQty > 0 && <span>{totalCartQty}</span>}
        </button>
      </div>
    </header>
  );
};

export default Navbar;
