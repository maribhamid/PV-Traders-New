import React, { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useProducts } from '../hooks/useProducts';
import ProductCard from '../components/ProductCard';

export const Shop = ({ searchQuery, setSearchQuery, onProductAdded }) => {
  const { products } = useProducts();
  const [searchParams, setSearchParams] = useSearchParams();

  // Get active category from URL query parameters (e.g. /shop?category=Sofas) or local state
  const activeCategory = searchParams.get('category') || 'All';
  const [sortBy, setSortBy] = useState('featured');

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

  // Filter and sort products based on user selections
  const processedProducts = useMemo(() => {
    // 1. Filter by category
    let filtered = products.filter((product) => {
      return activeCategory === 'All' || product.category === activeCategory;
    });

    // 2. Filter by search query (match name, category, or description)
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

    // 3. Sort products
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
      // 'featured' sorting: featured items first, then by name
      if (sortBy === 'featured') {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return a.name.localeCompare(b.name);
      }
      return 0;
    });
  }, [products, activeCategory, searchQuery, sortBy]);

  return (
    <div className="shop-page">
      <div className="shop-header">
        <div>
          <p className="eyebrow">The collection</p>
          <h1>Browse Pieces</h1>
        </div>
        
        <div className="shop-filters">
          {/* Sorting drop down */}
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
        <span>{processedProducts.length} pieces found</span>
      </div>

      {/* Catalog items display */}
      {processedProducts.length === 0 ? (
        <div className="no-results">
          <p>No furniture matches your filter criteria.</p>
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="text-link"
              style={{ marginTop: '15px', textDecoration: 'underline', border: '0', background: 'none' }}
            >
              Clear Search Query
            </button>
          )}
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
