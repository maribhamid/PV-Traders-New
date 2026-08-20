import React, { useMemo, useState } from 'react';
import { useSearchParams, useLocation } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import ProductCard from '../components/ProductCard';

export const Shop = ({ searchQuery, setSearchQuery, onProductAdded }) => {
  const { products } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const location = useLocation();

  // Get active category and custom filter parameters from URL
  const activeCategory = searchParams.get('category') || 'All';
  const activeFilter = searchParams.get('filter') || 'all'; // 'all', 'latest', 'bestseller'
  const [sortBy, setSortBy] = useState('featured');

  // Check if we are browsing the dedicated sale route
  const isSalePage = location.pathname === '/sale' || activeFilter === 'sale';

  // Compute unique categories list
  const categories = useMemo(() => {
    return ['All', ...new Set(products.map((p) => p.category))];
  }, [products]);

  // Set category filter in URL
  const handleCategoryChange = (categoryName) => {
    if (categoryName === 'All') {
      searchParams.delete('category');
    } else {
      searchParams.set('category', categoryName);
    }
    setSearchParams(searchParams);
  };

  // Clear query parameter filter
  const handleClearSpecialFilter = () => {
    searchParams.delete('filter');
    setSearchParams(searchParams);
  };

  // Filter and sort products based on user selections
  const processedProducts = useMemo(() => {
    let filtered = products;

    // 1. Filter by sale if on dedicated sale page
    if (isSalePage) {
      filtered = filtered.filter((product) => product.onSale);
    }

    // 2. Filter by category
    filtered = filtered.filter((product) => {
      return activeCategory === 'All' || product.category === activeCategory;
    });

    // 3. Filter by special tags (latest / bestseller)
    if (activeFilter === 'latest') {
      filtered = filtered.filter((product) => product.latest);
    } else if (activeFilter === 'bestseller') {
      filtered = filtered.filter((product) => product.bestSeller);
    }

    // 4. Filter by search query
    if (searchQuery.trim() !== '') {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter((product) => {
        return (
          product.name.toLowerCase().includes(query) ||
          product.category.toLowerCase().includes(query) ||
          (product.description && product.description.toLowerCase().includes(query))
        );
      });
    }

    // 5. Sort products
    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-low') {
        return a.effectivePrice - b.effectivePrice;
      }
      if (sortBy === 'price-high') {
        return b.effectivePrice - a.effectivePrice;
      }
      if (sortBy === 'newest') {
        return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      }
      // 'featured' sorting
      if (sortBy === 'featured') {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return a.name.localeCompare(b.name);
      }
      return 0;
    });
  }, [products, activeCategory, activeFilter, searchQuery, sortBy, isSalePage]);

  return (
    <div className="shop-page">
      <div className="shop-header">
        <div>
          <p className="eyebrow">{isSalePage ? 'Limited Offers' : 'The collection'}</p>
          <h1>
            {isSalePage && 'Sale Reductions'}
            {!isSalePage && activeFilter === 'latest' && 'Latest Arrivals'}
            {!isSalePage && activeFilter === 'bestseller' && 'Best Sellers'}
            {!isSalePage && activeFilter === 'all' && 'Browse Pieces'}
          </h1>
        </div>
        
        <div className="shop-filters">
          <select 
            className="sort-select" 
            value={sortBy} 
            onChange={(e) => setSortBy(e.target.value)}
            aria-label="Sort products by"
          >
            <option value="featured">Sort: Featured</option>
            <option value="price-low">Price: Low to High</option>
            <option value="price-high">Price: High to Low</option>
            <option value="newest">Sort: Newest</option>
          </select>
        </div>
      </div>

      {/* Categories select row toolbar */}
      <div className="collection-toolbar" style={{ marginTop: '0' }}>
        <div className="category-list">
          {categories.map((item) => (
            <button 
              className={activeCategory === item ? 'active' : ''} 
              key={item} 
              onClick={() => handleCategoryChange(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <span>
          {isSalePage && (
            <strong style={{ textTransform: 'uppercase', fontSize: '10px', color: 'var(--accent)', marginRight: '8px' }}>
              Reductions Active | 
            </strong>
          )}
          {!isSalePage && activeFilter !== 'all' && (
            <strong style={{ textTransform: 'uppercase', fontSize: '10px', color: 'var(--accent)', marginRight: '8px' }}>
              {activeFilter === 'latest' ? 'Latest' : 'Popular'} Filter Active | 
            </strong>
          )}
          {processedProducts.length} pieces found
        </span>
      </div>

      {/* Special filter clear button */}
      {(searchParams.get('filter') || searchQuery) && (
        <div style={{ marginBottom: '30px', display: 'flex', gap: '12px' }}>
          {searchParams.get('filter') && (
            <button 
              onClick={handleClearSpecialFilter}
              className="secondary-btn"
              style={{ padding: '6px 12px', fontSize: '10px' }}
            >
              Clear Filter: {activeFilter === 'latest' ? 'Latest Arrivals' : 'Best Sellers'} ×
            </button>
          )}
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="secondary-btn"
              style={{ padding: '6px 12px', fontSize: '10px' }}
            >
              Clear Search: "{searchQuery}" ×
            </button>
          )}
        </div>
      )}

      {/* Catalog items display */}
      {processedProducts.length === 0 ? (
        <div className="no-results">
          <p>No furniture matches your filter criteria.</p>
        </div>
      ) : (
        <div className="product-grid">
          {processedProducts.map((product) => (
            <ProductCard 
              key={product.id} 
              product={product} 
              onProductAdded={onProductAdded} 
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default Shop;
