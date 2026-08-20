import React, { useState } from 'react';
import { NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, Search, ShoppingBag } from 'lucide-react';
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
    if (location.pathname !== '/shop') {
      navigate('/shop');
    }
  };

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
        <NavLink 
          to="/shop" 
          onClick={() => setMenuOpen(false)}
          className={({ isActive }) => isActive ? 'active' : ''}
        >
          Collection
        </NavLink>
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
