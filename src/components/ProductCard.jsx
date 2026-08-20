import React, { useContext } from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { WishlistContext } from '../context/AppContext';
import { useCart } from '../hooks/useCart';

export const ProductCard = ({ product, onProductAdded }) => {
  const { wishlist, toggleWishlist } = useContext(WishlistContext);
  const { addToCart } = useCart();

  const isWishlisted = wishlist.includes(product.id);
  const formatPrice = (price) => `Rs. ${price.toLocaleString('en-IN')}`;

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    
    // Add to cart with default color selection if available
    const defaultColor = product.colors && product.colors.length > 0 ? product.colors[0] : '';
    addToCart(product, 1, defaultColor);
    
    if (onProductAdded) {
      onProductAdded(`${product.name} added to your bag`);
    }
  };

  const handleWishlistToggle = (e) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist(product.id);
    
    if (onProductAdded) {
      onProductAdded(isWishlisted ? 'Removed from wishlist' : 'Saved to wishlist');
    }
  };

  return (
    <article className="product-card">
      <Link to={`/product/${product.slug}`}>
        <div className="product-image">
          <img src={product.images[0]} alt={product.name} loading="lazy" />
          
          {product.onSale && (
            <span className="sale-tag">-{product.salePercentage}%</span>
          )}
          
          <button 
            className={`wish-button ${isWishlisted ? 'is-active' : ''}`} 
            aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
            onClick={handleWishlistToggle}
          >
            <Heart size={18} fill={isWishlisted ? 'currentColor' : 'none'} />
          </button>
          
          <button className="quick-add" onClick={handleQuickAdd}>
            Quick Add
          </button>
        </div>
      </Link>

      <div className="product-info">
        <div>
          <p className="product-category">{product.category}</p>
          <Link to={`/product/${product.slug}`}>
            <h3>{product.name}</h3>
          </Link>
        </div>
        <div className="price">
          {product.onSale && (
            <del>{formatPrice(product.price)}</del>
          )}
          <strong>{formatPrice(product.effectivePrice)}</strong>
        </div>
      </div>
    </article>
  );
};

export default ProductCard;
