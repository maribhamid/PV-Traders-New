import React, { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, ArrowLeft, ChevronDown, ChevronUp } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useCart } from '../hooks/useCart';
import ProductCard from '../components/ProductCard';

export const ProductDetail = ({ onProductAdded }) => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { products } = useProducts();
  const { addToCart } = useCart();

  // Find target product
  const product = useMemo(() => {
    return products.find((p) => p.slug === slug);
  }, [slug, products]);

  // States
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState('');
  const [quantity, setQuantity] = useState(1);
  
  // Accordion states
  const [openAccordion, setOpenAccordion] = useState('description');

  // Reset page states when product slug changes
  useEffect(() => {
    if (product) {
      setActiveImageIndex(0);
      setSelectedColor(product.colors && product.colors.length > 0 ? product.colors[0] : '');
      setQuantity(1);
      window.scrollTo(0, 0);
    }
  }, [product]);

  // If product not found
  if (!product) {
    return (
      <div className="no-results" style={{ padding: '150px 20px' }}>
        <h2>Product Not Found</h2>
        <p style={{ margin: '15px 0' }}>The piece you are looking for does not exist or has been removed.</p>
        <Link className="dark-button" to="/shop">
          Return to Catalog
        </Link>
      </div>
    );
  }

  const formatPrice = (price) => `Rs. ${price.toLocaleString('en-IN')}`;

  const handleQtyChange = (val) => {
    const maxStock = product.stock || 10;
    const nextQty = Math.max(1, Math.min(val, maxStock));
    setQuantity(nextQty);
  };

  const handleAddToBag = () => {
    addToCart(product, quantity, selectedColor);
    if (onProductAdded) {
      onProductAdded(`${quantity}x ${product.name} (${selectedColor || 'Default'}) added to bag`);
    }
  };

  const toggleAccordion = (section) => {
    setOpenAccordion(openAccordion === section ? null : section);
  };

  // Find 4 related products in same category (excluding current)
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  return (
    <div className="product-detail-page">
      {/* Back link */}
      <div style={{ gridColumn: 'span 2', marginBottom: '20px' }}>
        <button 
          onClick={() => navigate(-1)} 
          className="text-link" 
          style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer' }}
        >
          <ArrowLeft size={14} /> Back
        </button>
      </div>

      {/* Gallery Section */}
      <div className="detail-gallery">
        {product.images.length > 1 && (
          <div className="thumbnail-list">
            {product.images.map((img, idx) => (
              <button 
                key={idx}
                className={`thumbnail-btn ${activeImageIndex === idx ? 'active' : ''}`}
                onClick={() => setActiveImageIndex(idx)}
                aria-label={`View image ${idx + 1}`}
              >
                <img src={img} alt="" />
              </button>
            ))}
          </div>
        )}
        
        <div className="main-image">
          <img src={product.images[activeImageIndex]} alt={product.name} />
        </div>
      </div>

      {/* Details Section */}
      <div className="detail-info">
        <span className="category">{product.category}</span>
        <h1>{product.name}</h1>

        <div className="price-row">
          {product.onSale ? (
            <>
              <del>{formatPrice(product.price)}</del>
              <strong>{formatPrice(product.effectivePrice)}</strong>
              <span className="sale-percent">-{product.salePercentage}% OFF</span>
            </>
          ) : (
            <strong>{formatPrice(product.price)}</strong>
          )}
        </div>

        <p className="description">{product.description}</p>

        {/* Color selections options */}
        {product.colors && product.colors.length > 0 && (
          <div>
            <h3 className="product-option-title">Select Color</h3>
            <div className="swatches">
              {product.colors.map((color) => (
                <button
                  key={color}
                  className={`swatch-btn ${selectedColor === color ? 'active' : ''}`}
                  onClick={() => setSelectedColor(color)}
                >
                  {color}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Purchase Controls */}
        <div className="purchase-row">
          <div className="qty-box">
            <button 
              onClick={() => handleQtyChange(quantity - 1)}
              aria-label="Decrease quantity"
            >
              <Minus size={14} />
            </button>
            <span>{quantity}</span>
            <button 
              onClick={() => handleQtyChange(quantity + 1)}
              aria-label="Increase quantity"
            >
              <Plus size={14} />
            </button>
          </div>

          <button 
            className="add-to-bag-btn"
            onClick={handleAddToBag}
            disabled={product.stock === 0}
          >
            <ShoppingBag size={16} />
            {product.stock === 0 ? 'Out of Stock' : 'Add to Bag'}
          </button>
        </div>

        {/* Accordions Details */}
        <div className="detail-accordions">
          {/* Detailed Info */}
          <div className="accordion-item">
            <button className="accordion-header" onClick={() => toggleAccordion('description')}>
              Product Description
              {openAccordion === 'description' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {openAccordion === 'description' && (
              <div className="accordion-content">
                <p>{product.description}</p>
              </div>
            )}
          </div>

          {/* Material & Care */}
          <div className="accordion-item">
            <button className="accordion-header" onClick={() => toggleAccordion('material')}>
              Material & Care
              {openAccordion === 'material' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
            </button>
            {openAccordion === 'material' && (
              <div className="accordion-content">
                <p><strong>Material:</strong> {product.material || 'Premium selected timber/fabric blend'}</p>
                <p style={{ marginTop: '10px' }}><strong>Care Instructions:</strong> {product.careInstructions || 'Vacuum clean or use specialized soft wiping cloth. Keep out of direct moisture exposure.'}</p>
              </div>
            )}
          </div>

          {/* Dimensions */}
          {product.dimensions && (
            <div className="accordion-item">
              <button className="accordion-header" onClick={() => toggleAccordion('dimensions')}>
                Dimensions
                {openAccordion === 'dimensions' ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
              </button>
              {openAccordion === 'dimensions' && (
                <div className="accordion-content">
                  <p><strong>Width:</strong> {product.dimensions.width || 'N/A'}</p>
                  <p><strong>Height:</strong> {product.dimensions.height || 'N/A'}</p>
                  <p><strong>Depth:</strong> {product.dimensions.depth || 'N/A'}</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Related Products Grid */}
      {relatedProducts.length > 0 && (
        <section className="related-section">
          <h2>You may also like</h2>
          <div className="product-grid">
            {relatedProducts.map((p) => (
              <ProductCard 
                key={p.id} 
                product={p} 
                onProductAdded={onProductAdded} 
              />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};

export default ProductDetail;
