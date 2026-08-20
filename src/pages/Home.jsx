import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useProducts } from '../hooks/useProducts';
import { useSiteContent } from '../hooks/useSiteContent';
import ProductCard from '../components/ProductCard';

export const Home = ({ onProductAdded }) => {
  const { products } = useProducts();
  const { siteContent } = useSiteContent();
  const [selectedCategory, setSelectedCategory] = useState('All');

  // Compute all unique categories from products
  const categories = useMemo(() => {
    return ['All', ...new Set(products.map((product) => product.category))];
  }, [products]);

  // Filter products for the catalog grid
  const visibleProducts = useMemo(() => {
    return products.filter((product) => {
      return selectedCategory === 'All' || product.category === selectedCategory;
    });
  }, [selectedCategory, products]);

  return (
    <div className="home-page-container">
      {/* Editorial Hero Section */}
      <section 
        className="hero" 
        style={{ backgroundImage: `url(${siteContent.hero.bgImage || 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1600&q=80'})` }}
      >
        <div className="hero-copy">
          <p className="eyebrow">A considered home</p>
          <h1>{siteContent.hero.heading}</h1>
          <p>{siteContent.hero.subtitle}</p>
          <Link className="dark-button" to="/shop">
            {siteContent.hero.btnText || 'SHOP COLLECTION'}
            <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Sale Strip Banner */}
      <section className="sale-strip">
        <div>
          <p className="eyebrow">Limited time</p>
          <h2>{siteContent.saleBanner.title}</h2>
        </div>
        <p>{siteContent.saleBanner.description}</p>
        <Link className="text-link" to="/shop">
          {siteContent.saleBanner.btnText || 'SHOP SALE'}
          <ArrowRight size={15} />
        </Link>
      </section>

      {/* The Edit: Featured Products Catalog Grid */}
      <section className="collection" id="collection">
        <div className="section-heading">
          <div>
            <p className="eyebrow">The edit</p>
            <h2>Made to be lived with.</h2>
          </div>
          <p>Quiet forms, honest materials, and pieces that become part of your everyday.</p>
        </div>
        
        <div className="collection-toolbar">
          <div className="category-list">
            {categories.map((item) => (
              <button 
                className={selectedCategory === item ? 'active' : ''} 
                key={item} 
                onClick={() => setSelectedCategory(item)}
              >
                {item}
              </button>
            ))}
          </div>
          <span>{visibleProducts.length} pieces</span>
        </div>

        <div className="product-grid">
          {visibleProducts.slice(0, 8).map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onProductAdded={onProductAdded} 
            />
          ))}
        </div>

        {visibleProducts.length > 8 && (
          <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px' }}>
            <Link className="dark-button" to="/shop" style={{ background: 'transparent', color: 'var(--ink)', border: '1px solid var(--ink)' }}>
              View All Products
              <ArrowRight size={16} />
            </Link>
          </div>
        )}
      </section>

      {/* Brand Story Showcase */}
      <section className="story" id="story">
        <img 
          src={siteContent.brandStory.image || 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?auto=format&fit=crop&w=800&q=80'} 
          alt="A calm, warm-toned interior design mockup" 
        />
        <div>
          <p className="eyebrow">The PV Traders way</p>
          <h2>{siteContent.brandStory.heading}</h2>
          <p>{siteContent.brandStory.text1}</p>
          <p>{siteContent.brandStory.text2}</p>
          <Link className="text-link" to="/shop">
            Discover our materials <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
