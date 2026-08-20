import React, { useState, useContext, useMemo } from 'react';
import { 
  LogOut, PlusCircle, Trash2, Edit, Check, Eye, Package, 
  TrendingUp, DollarSign, ListOrdered, FileEdit, Percent, Database, Clipboard 
} from 'lucide-react';
import { useAdmin } from '../hooks/useAdmin';
import { useProducts } from '../hooks/useProducts';
import { useOrders } from '../hooks/useOrders';
import { useSiteContent } from '../hooks/useSiteContent';
import { useSales } from '../hooks/useSales';
import { ProductContext } from '../context/AppContext';

export const Admin = ({ onProductAdded }) => {
  const { isAdminAuthenticated, adminLogin, adminLogout, ADMIN_CREDENTIALS } = useAdmin();
  const { products, addProduct, updateProduct, deleteProduct } = useProducts();
  const { orders, updateOrderStatus } = useOrders();
  const { siteContent, updateSiteContent, exportAppState, importAppState } = useSiteContent();
  const { sales, setSales } = useSales();
  const { rawProducts } = useContext(ProductContext); // Original unmodified prices for forms

  // 1. Auth States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState('');

  // 2. Active Tab State
  const [activeTab, setActiveTab] = useState('overview');

  // 3. Modal / Form States
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [currentProduct, setCurrentProduct] = useState(null); // null means adding new product
  const [productForm, setProductForm] = useState({
    name: '',
    category: '',
    price: 0,
    salePrice: 0,
    stock: 0,
    colors: '',
    description: '',
    images: '',
    width: '',
    height: '',
    depth: '',
    material: '',
    careInstructions: ''
  });

  // Selected Order Detail Modal State
  const [selectedOrder, setSelectedOrder] = useState(null);

  // Content Edit state
  const [contentForm, setContentForm] = useState({ ...siteContent });

  // Sale Edit State
  const [saleForm, setSaleForm] = useState({
    title: sales.title || 'Sale',
    discountPercentage: sales.discountPercentage || 0,
    active: sales.active || false,
    includedProductIds: sales.includedProductIds || []
  });

  // Backup Import State
  const [importJson, setImportJson] = useState('');

  // ==========================================
  // AUTH PROCEDURES
  // ==========================================
  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setLoginError('');
    setLoginLoading(true);

    try {
      await adminLogin(email, password);
      if (onProductAdded) onProductAdded('Login successful');
    } catch (err) {
      setLoginError(err.message || 'Invalid credentials');
    } finally {
      setLoginLoading(false);
    }
  };

  // ==========================================
  // METRICS CALCULATIONS
  // ==========================================
  const stats = useMemo(() => {
    // Total Revenue (excluding cancelled orders)
    const revenue = orders
      .filter(o => o.status !== 'cancelled')
      .reduce((sum, o) => sum + o.total, 0);

    return {
      revenue,
      totalOrders: orders.length,
      productCount: products.length,
      activeSalePercent: sales.active ? sales.discountPercentage : 0
    };
  }, [orders, products, sales]);

  // ==========================================
  // PRODUCT MANAGEMENT ACTIONS
  // ==========================================
  const openAddProductModal = () => {
    setCurrentProduct(null);
    setProductForm({
      name: '',
      category: 'Chairs',
      price: 15000,
      salePrice: 15000,
      stock: 10,
      colors: 'Off-White, Slate, Oatmeal',
      description: '',
      images: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=800&q=80',
      width: '70 cm',
      height: '80 cm',
      depth: '75 cm',
      material: 'Solid Oak Frame, Bouclé',
      careInstructions: 'Vacuum clean using a soft brush attachment.'
    });
    setProductModalOpen(true);
  };

  const openEditProductModal = (prod) => {
    const rawProd = rawProducts.find(p => p.id === prod.id) || prod;
    setCurrentProduct(rawProd);
    setProductForm({
      name: rawProd.name,
      category: rawProd.category,
      price: rawProd.price,
      salePrice: rawProd.salePrice || rawProd.price,
      stock: rawProd.stock || 10,
      colors: rawProd.colors ? rawProd.colors.join(', ') : '',
      description: rawProd.description || '',
      images: rawProd.images ? rawProd.images.join('\n') : '',
      width: rawProd.dimensions?.width || '',
      height: rawProd.dimensions?.height || '',
      depth: rawProd.dimensions?.depth || '',
      material: rawProd.material || '',
      careInstructions: rawProd.careInstructions || ''
    });
    setProductModalOpen(true);
  };

  const handleProductFormSubmit = (e) => {
    e.preventDefault();
    if (!productForm.name.trim()) return;

    const colorsArray = productForm.colors
      .split(',')
      .map(c => c.trim())
      .filter(c => c.length > 0);

    const imagesArray = productForm.images
      .split('\n')
      .map(img => img.trim())
      .filter(img => img.length > 0);

    const productPayload = {
      name: productForm.name,
      slug: productForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, ''),
      category: productForm.category,
      price: Number(productForm.price),
      salePrice: Number(productForm.salePrice),
      stock: Number(productForm.stock),
      colors: colorsArray,
      description: productForm.description,
      images: imagesArray.length > 0 ? imagesArray : ['https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?auto=format&fit=crop&w=800&q=80'],
      featured: currentProduct ? currentProduct.featured : false,
      latest: currentProduct ? currentProduct.latest : true,
      bestSeller: currentProduct ? currentProduct.bestSeller : false,
      onSale: Number(productForm.salePrice) < Number(productForm.price),
      salePercentage: Number(productForm.price) > 0 ? Math.round(((Number(productForm.price) - Number(productForm.salePrice)) / Number(productForm.price)) * 100) : 0,
      dimensions: {
        width: productForm.width,
        height: productForm.height,
        depth: productForm.depth
      },
      material: productForm.material,
      careInstructions: productForm.careInstructions,
      createdAt: currentProduct ? currentProduct.createdAt : new Date().toISOString()
    };

    if (currentProduct) {
      // Edit Product
      updateProduct({ ...productPayload, id: currentProduct.id });
      if (onProductAdded) onProductAdded(`${productForm.name} updated successfully`);
    } else {
      // Add Product
      const newId = `prod-${Math.floor(1000 + Math.random() * 9000)}`;
      addProduct({ ...productPayload, id: newId });
      if (onProductAdded) onProductAdded(`${productForm.name} created successfully`);
    }

    setProductModalOpen(false);
  };

  const handleProductDelete = (prodId, prodName) => {
    if (window.confirm(`Are you sure you want to delete "${prodName}"?`)) {
      deleteProduct(prodId);
      if (onProductAdded) onProductAdded(`${prodName} deleted`);
    }
  };

  // ==========================================
  // CONTENT EDIT SAVING
  // ==========================================
  const handleContentSave = (e) => {
    e.preventDefault();
    updateSiteContent(contentForm);
    if (onProductAdded) onProductAdded('Site content saved successfully');
  };

  const handleContentFieldChange = (section, field, value) => {
    setContentForm(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  // ==========================================
  // SALES PROMOTIONS SAVING
  // ==========================================
  const handleSaleFormSubmit = (e) => {
    e.preventDefault();
    setSales(saleForm);
    if (onProductAdded) onProductAdded('Promotions updated successfully');
  };

  const toggleProductInSale = (prodId) => {
    setSaleForm(prev => {
      const exists = prev.includedProductIds.includes(prodId);
      if (exists) {
        return {
          ...prev,
          includedProductIds: prev.includedProductIds.filter(id => id !== prodId)
        };
      } else {
        return {
          ...prev,
          includedProductIds: [...prev.includedProductIds, prodId]
        };
      }
    });
  };

  // ==========================================
  // BACKUP EXPORT & IMPORT ACTIONS
  // ==========================================
  const handleCopyBackup = () => {
    const backupJsonStr = exportAppState();
    navigator.clipboard.writeText(backupJsonStr);
    if (onProductAdded) onProductAdded('Backup JSON copied to clipboard');
  };

  const handleImportBackup = () => {
    if (!importJson.trim()) return;
    const result = importAppState(importJson);
    if (result.success) {
      if (onProductAdded) onProductAdded('State restored successfully');
      setImportJson('');
    } else {
      alert(`Import failed: ${result.error}`);
    }
  };

  const formatPrice = (price) => `Rs. ${price.toLocaleString('en-IN')}`;

  // ==========================================
  // CONDITIONAL RENDER: LOGIN CARD
  // ==========================================
  if (!isAdminAuthenticated) {
    return (
      <div className="admin-login-container">
        <form className="admin-login-card" onSubmit={handleLoginSubmit}>
          <h1>Admin Access</h1>
          
          {loginError && <div className="admin-error-banner">{loginError}</div>}
          
          <div className="form-group" style={{ marginBottom: '20px' }}>
            <label htmlFor="admin-email">Admin Email</label>
            <input 
              type="email" 
              id="admin-email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g. admin@example.com"
              required 
            />
          </div>

          <div className="form-group" style={{ marginBottom: '30px' }}>
            <label htmlFor="admin-pass">Password</label>
            <input 
              type="password" 
              id="admin-pass" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              required 
            />
          </div>

          <button type="submit" className="order-place-btn" disabled={loginLoading} style={{ marginTop: 0 }}>
            {loginLoading ? 'Verifying session...' : 'Log In'}
          </button>

          <p style={{ marginTop: '20px', fontSize: '11px', color: 'var(--muted)', textAlign: 'center', lineHeight: '1.4' }}>
            Testing credentials:<br />
            Email: <code>{ADMIN_CREDENTIALS.email}</code><br />
            Password: <code>{ADMIN_CREDENTIALS.password}</code>
          </p>
        </form>
      </div>
    );
  }

  // ==========================================
  // RENDER: ADMIN DASHBOARD
  // ==========================================
  return (
    <div className="admin-dashboard">
      {/* Dashboard Top Header */}
      <div className="admin-header">
        <div>
          <p className="eyebrow">Store control</p>
          <h1>Management Portal</h1>
        </div>
        
        <div className="admin-header-actions">
          <span className="admin-email-tag">Active Session: {ADMIN_CREDENTIALS.email}</span>
          <button className="logout-btn" onClick={adminLogout}>
            <LogOut size={13} /> Log Out
          </button>
        </div>
      </div>

      {/* Tabs navigation list */}
      <div className="admin-tabs">
        <button className={`admin-tab-btn ${activeTab === 'overview' ? 'active' : ''}`} onClick={() => setActiveTab('overview')}>
          <TrendingUp size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Overview
        </button>
        <button className={`admin-tab-btn ${activeTab === 'products' ? 'active' : ''}`} onClick={() => setActiveTab('products')}>
          <Package size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Products ({products.length})
        </button>
        <button className={`admin-tab-btn ${activeTab === 'orders' ? 'active' : ''}`} onClick={() => setActiveTab('orders')}>
          <ListOrdered size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Orders ({orders.length})
        </button>
        <button className={`admin-tab-btn ${activeTab === 'content' ? 'active' : ''}`} onClick={() => setActiveTab('content')}>
          <FileEdit size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Content Editor
        </button>
        <button className={`admin-tab-btn ${activeTab === 'promotions' ? 'active' : ''}`} onClick={() => setActiveTab('promotions')}>
          <Percent size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Promotions
        </button>
        <button className={`admin-tab-btn ${activeTab === 'backup' ? 'active' : ''}`} onClick={() => setActiveTab('backup')}>
          <Database size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Backup / Restore
        </button>
      </div>

      {/* ==========================================
         TAB PANEL: OVERVIEW
         ========================================== */}
      {activeTab === 'overview' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <div className="metrics-grid">
            <div className="metric-card">
              <div className="metric-icon"><DollarSign size={22} /></div>
              <div className="metric-info">
                <h3>Total Revenue</h3>
                <strong>{formatPrice(stats.revenue)}</strong>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon"><ListOrdered size={22} /></div>
              <div className="metric-info">
                <h3>Total Orders</h3>
                <strong>{stats.totalOrders}</strong>
              </div>
            </div>

            <div className="metric-card">
              <div className="metric-icon"><Package size={22} /></div>
              <div className="metric-info">
                <h3>Active Inventory</h3>
                <strong>{stats.productCount} Items</strong>
              </div>
            </div>

            <div className="metric-card active-sale">
              <div className="metric-icon"><Percent size={22} /></div>
              <div className="metric-info">
                <h3>Promo Discount</h3>
                <strong>{stats.activeSalePercent > 0 ? `${stats.activeSalePercent}% OFF` : 'Inactive'}</strong>
              </div>
            </div>
          </div>

          {/* Recent Orders List */}
          <div>
            <h2 className="tab-title" style={{ marginBottom: '20px' }}>Recent Order Submissions</h2>
            {orders.length === 0 ? (
              <div className="no-results" style={{ background: 'white', border: '1px solid var(--line)', padding: '50px 20px' }}>
                No orders have been submitted yet.
              </div>
            ) : (
              <div className="admin-table-container">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Customer</th>
                      <th>Contact</th>
                      <th>Total</th>
                      <th>Status</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.slice(0, 5).map((order) => (
                      <tr key={order.id}>
                        <td><strong>{order.id}</strong></td>
                        <td>{order.customer.name}</td>
                        <td>{order.customer.phone}</td>
                        <td>{formatPrice(order.total)}</td>
                        <td>
                          <span className={`status-badge ${order.status}`}>
                            {order.status}
                          </span>
                        </td>
                        <td>
                          <button className="secondary-btn" style={{ padding: '5px 10px', fontSize: '10px' }} onClick={() => setSelectedOrder(order)}>
                            Details
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ==========================================
         TAB PANEL: PRODUCTS
         ========================================== */}
      {activeTab === 'products' && (
        <div>
          <div className="tab-action-row">
            <h2 className="tab-title">Inventory Registry</h2>
            <button className="icon-btn" onClick={openAddProductModal}>
              <PlusCircle size={15} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Add New Product
            </button>
          </div>

          <div className="admin-table-container">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Preview</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Base Price</th>
                  <th>Promo Price</th>
                  <th>Stock</th>
                  <th>Colors</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((prod) => {
                  const rawProd = rawProducts.find(p => p.id === prod.id) || prod;
                  return (
                    <tr key={prod.id}>
                      <td><img src={prod.images[0]} alt="" /></td>
                      <td>
                        <div className="prod-name">{prod.name}</div>
                        <span style={{ fontSize: '10px', color: 'var(--muted)' }}>ID: {prod.id}</span>
                      </td>
                      <td><span className="prod-cat">{prod.category}</span></td>
                      <td>{formatPrice(rawProd.price)}</td>
                      <td>{rawProd.onSale ? formatPrice(rawProd.salePrice) : <span style={{ fontStyle: 'italic', color: 'var(--muted)' }}>No Sale</span>}</td>
                      <td>{prod.stock || 10}</td>
                      <td>
                        <span style={{ fontSize: '11px', color: 'var(--muted)' }}>
                          {prod.colors ? prod.colors.join(', ') : 'N/A'}
                        </span>
                      </td>
                      <td>
                        <div className="row-actions">
                          <button className="wish-button" style={{ position: 'static', color: 'var(--ink)' }} onClick={() => openEditProductModal(prod)} aria-label="Edit product">
                            <Edit size={14} />
                          </button>
                          <button className="danger-btn" onClick={() => handleProductDelete(prod.id, prod.name)} aria-label="Delete product">
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ==========================================
         TAB PANEL: ORDERS
         ========================================== */}
      {activeTab === 'orders' && (
        <div>
          <h2 className="tab-title" style={{ marginBottom: '20px' }}>Placed Customer Orders Ledger</h2>
          {orders.length === 0 ? (
            <div className="no-results" style={{ background: 'white', border: '1px solid var(--line)', padding: '50px 20px' }}>
              No client orders are currently registered in localStorage.
            </div>
          ) : (
            <div className="admin-table-container">
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Date</th>
                    <th>Customer Name</th>
                    <th>Contact Phone</th>
                    <th>Items</th>
                    <th>Total Price</th>
                    <th>Status Action</th>
                    <th>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((order) => (
                    <tr key={order.id}>
                      <td><strong>{order.id}</strong></td>
                      <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                      <td>{order.customer.name}</td>
                      <td>{order.customer.phone}</td>
                      <td>{order.items.reduce((sum, item) => sum + item.quantity, 0)} Items</td>
                      <td>{formatPrice(order.total)}</td>
                      <td>
                        <select 
                          className="status-select" 
                          value={order.status}
                          onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="processing">Processing</option>
                          <option value="shipped">Shipped</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      </td>
                      <td>
                        <button className="secondary-btn" style={{ padding: '5px 10px', fontSize: '10px' }} onClick={() => setSelectedOrder(order)}>
                          View details
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* ==========================================
         TAB PANEL: CONTENT EDITOR
         ========================================== */}
      {activeTab === 'content' && (
        <form onSubmit={handleContentSave}>
          <div className="tab-action-row">
            <h2 className="tab-title">Homepage Text Content blocks</h2>
            <button type="submit" className="icon-btn">
              <Check size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Save Homepage Content
            </button>
          </div>

          <div className="admin-content-grid" style={{ marginTop: '20px' }}>
            {/* Hero controls section */}
            <div className="content-section-box">
              <h3>Homepage Hero Section</h3>
              <div className="form-group">
                <label>Main Headline</label>
                <input 
                  type="text" 
                  value={contentForm.hero.heading}
                  onChange={(e) => handleContentFieldChange('hero', 'heading', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Subtitle description</label>
                <textarea 
                  value={contentForm.hero.subtitle}
                  onChange={(e) => handleContentFieldChange('hero', 'subtitle', e.target.value)}
                  style={{ height: '70px' }}
                />
              </div>
              <div className="form-group">
                <label>Hero Background image URL</label>
                <input 
                  type="text" 
                  value={contentForm.hero.bgImage}
                  onChange={(e) => handleContentFieldChange('hero', 'bgImage', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Button Label Text</label>
                <input 
                  type="text" 
                  value={contentForm.hero.btnText}
                  onChange={(e) => handleContentFieldChange('hero', 'btnText', e.target.value)}
                />
              </div>
            </div>

            {/* Sale stripe banner controls */}
            <div className="content-section-box">
              <h3>Promotional Sale Banner</h3>
              <div className="form-group">
                <label>Promotion Title</label>
                <input 
                  type="text" 
                  value={contentForm.saleBanner.title}
                  onChange={(e) => handleContentFieldChange('saleBanner', 'title', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Banner Details text</label>
                <textarea 
                  value={contentForm.saleBanner.description}
                  onChange={(e) => handleContentFieldChange('saleBanner', 'description', e.target.value)}
                  style={{ height: '70px' }}
                />
              </div>
              <div className="form-group">
                <label>Button Label Text</label>
                <input 
                  type="text" 
                  value={contentForm.saleBanner.btnText}
                  onChange={(e) => handleContentFieldChange('saleBanner', 'btnText', e.target.value)}
                />
              </div>
            </div>

            {/* Editorial brand story section */}
            <div className="content-section-box" style={{ gridColumn: 'span 2' }}>
              <h3>Editorial Brand Story Showcase</h3>
              <div className="form-group">
                <label>Main Headline</label>
                <input 
                  type="text" 
                  value={contentForm.brandStory.heading}
                  onChange={(e) => handleContentFieldChange('brandStory', 'heading', e.target.value)}
                />
              </div>
              
              <div className="admin-content-grid" style={{ gap: '20px', border: 0, padding: 0, boxShadow: 'none' }}>
                <div className="form-group">
                  <label>Paragraph Column 1</label>
                  <textarea 
                    value={contentForm.brandStory.text1}
                    onChange={(e) => handleContentFieldChange('brandStory', 'text1', e.target.value)}
                    style={{ height: '110px' }}
                  />
                </div>
                <div className="form-group">
                  <label>Paragraph Column 2</label>
                  <textarea 
                    value={contentForm.brandStory.text2}
                    onChange={(e) => handleContentFieldChange('brandStory', 'text2', e.target.value)}
                    style={{ height: '110px' }}
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Story Image URL</label>
                <input 
                  type="text" 
                  value={contentForm.brandStory.image}
                  onChange={(e) => handleContentFieldChange('brandStory', 'image', e.target.value)}
                />
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ==========================================
         TAB PANEL: PROMOTIONS
         ========================================== */}
      {activeTab === 'promotions' && (
        <form onSubmit={handleSaleFormSubmit}>
          <div className="tab-action-row">
            <h2 className="tab-title">Sales Promotions Settings</h2>
            <button type="submit" className="icon-btn">
              <Check size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Save Promotions Configuration
            </button>
          </div>

          <div className="sale-setup-box">
            <div className="form-group" style={{ flexDirection: 'row', gap: '10px', alignItems: 'center', marginBottom: '20px' }}>
              <input 
                type="checkbox" 
                id="sale-active-toggle" 
                checked={saleForm.active}
                onChange={(e) => setSaleForm(prev => ({ ...prev, active: e.target.checked }))}
                style={{ width: '18px', height: '18px' }}
              />
              <label htmlFor="sale-active-toggle" style={{ margin: 0, fontSize: '13px', cursor: 'pointer' }}>
                Enable Global Promotional Discount Sale
              </label>
            </div>

            <div className="form-group" style={{ maxWidth: '300px', marginBottom: '25px' }}>
              <label>Promo Discount Percentage (%)</label>
              <input 
                type="number" 
                value={saleForm.discountPercentage}
                onChange={(e) => setSaleForm(prev => ({ ...prev, discountPercentage: Number(e.target.value) }))}
                min="0"
                max="100"
              />
            </div>

            <div className="form-group">
              <label>Select Products to Include in Promotion Sale</label>
              <p style={{ fontSize: '11px', color: 'var(--muted)', marginTop: 0, marginBottom: '10px' }}>
                Products selected below will receive the global discount percentage automatically instead of their individual prices.
              </p>
              
              <div className="sale-product-select-grid">
                {products.map((prod) => {
                  const isChecked = saleForm.includedProductIds.includes(prod.id);
                  return (
                    <label key={prod.id} className="select-option-checkbox">
                      <input 
                        type="checkbox" 
                        checked={isChecked}
                        onChange={() => toggleProductInSale(prod.id)}
                      />
                      <span>{prod.name} ({prod.category})</span>
                    </label>
                  );
                })}
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ==========================================
         TAB PANEL: BACKUP / DATA UTILITY
         ========================================== */}
      {activeTab === 'backup' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '30px' }}>
          <div className="backup-box">
            <h2 className="tab-title" style={{ marginBottom: '15px' }}>Export Store State Data</h2>
            <p style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '15px' }}>
              Copy the complete system configuration, products inventory registry, orders list ledger, and custom content blocks to save as a local JSON file backup.
            </p>
            <textarea 
              readOnly 
              className="backup-textarea" 
              value={exportAppState()} 
            />
            <button className="secondary-btn" onClick={handleCopyBackup}>
              <Clipboard size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Copy Backup JSON Data
            </button>
          </div>

          <div className="backup-box">
            <h2 className="tab-title" style={{ marginBottom: '15px' }}>Restore Store State Data</h2>
            <p style={{ fontSize: '12px', color: 'var(--muted)', marginBottom: '15px' }}>
              Paste a previously exported store state JSON string configuration block to overwrite and restore database contexts.
            </p>
            <textarea 
              className="backup-textarea"
              placeholder="Paste JSON database structure block here..." 
              value={importJson}
              onChange={(e) => setImportJson(e.target.value)}
            />
            <button className="icon-btn" onClick={handleImportBackup}>
              Restore Database State
            </button>
          </div>
        </div>
      )}

      {/* ==========================================
         MODAL OVERLAY: PRODUCT SAVE / EDIT FORM
         ========================================== */}
      {productModalOpen && (
        <div className="modal-backdrop" onClick={() => setProductModalOpen(false)}>
          <form className="admin-modal" onClick={(e) => e.stopPropagation()} onSubmit={handleProductFormSubmit}>
            <div className="modal-header">
              <h2>{currentProduct ? `Modify Piece: ${currentProduct.name}` : 'Register New Furniture Piece'}</h2>
              <button type="button" className="icon-button" style={{ fontSize: '20px' }} onClick={() => setProductModalOpen(false)}>×</button>
            </div>
            
            <div className="modal-body">
              <div className="form-grid">
                <div className="form-group">
                  <label>Product Name</label>
                  <input 
                    type="text" 
                    value={productForm.name} 
                    onChange={(e) => setProductForm({ ...productForm, name: e.target.value })} 
                    placeholder="e.g. Luna Accent Chair"
                    required
                  />
                </div>
                
                <div className="form-group">
                  <label>Category Type</label>
                  <select 
                    value={productForm.category} 
                    onChange={(e) => setProductForm({ ...productForm, category: e.target.value })}
                    style={{ border: '1px solid var(--line)', padding: '12px', background: '#faf9f7' }}
                  >
                    <option value="Chairs">Chairs</option>
                    <option value="Sofas">Sofas</option>
                    <option value="Tables">Tables</option>
                    <option value="Beds">Beds</option>
                    <option value="Storage">Storage</option>
                    <option value="Lighting">Lighting</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Base Price (Rs.)</label>
                  <input 
                    type="number" 
                    value={productForm.price} 
                    onChange={(e) => setProductForm({ ...productForm, price: Number(e.target.value) })}
                    min="0"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Sales Promo Price (Rs. - Leave same if no individual sale)</label>
                  <input 
                    type="number" 
                    value={productForm.salePrice} 
                    onChange={(e) => setProductForm({ ...productForm, salePrice: Number(e.target.value) })}
                    min="0"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Stock Count</label>
                  <input 
                    type="number" 
                    value={productForm.stock} 
                    onChange={(e) => setProductForm({ ...productForm, stock: Number(e.target.value) })}
                    min="0"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Color Options (Comma separated list)</label>
                  <input 
                    type="text" 
                    value={productForm.colors} 
                    onChange={(e) => setProductForm({ ...productForm, colors: e.target.value })}
                    placeholder="e.g. Sage Linen, Sand Velvet, Slate"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Product Images URLs (One URL per line)</label>
                  <textarea 
                    value={productForm.images} 
                    onChange={(e) => setProductForm({ ...productForm, images: e.target.value })}
                    placeholder="e.g. https://images.unsplash.com/photo-1555041469-a586c61ea9bc"
                    style={{ height: '80px' }}
                    required
                  />
                </div>

                <div className="form-group full-width">
                  <label>Brief Description</label>
                  <textarea 
                    value={productForm.description} 
                    onChange={(e) => setProductForm({ ...productForm, description: e.target.value })}
                    placeholder="Provide details about craftsmanship, comfort, materials etc."
                    style={{ height: '70px' }}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Width Dimension</label>
                  <input 
                    type="text" 
                    value={productForm.width} 
                    onChange={(e) => setProductForm({ ...productForm, width: e.target.value })}
                    placeholder="e.g. 70 cm"
                  />
                </div>

                <div className="form-group">
                  <label>Height Dimension</label>
                  <input 
                    type="text" 
                    value={productForm.height} 
                    onChange={(e) => setProductForm({ ...productForm, height: e.target.value })}
                    placeholder="e.g. 80 cm"
                  />
                </div>

                <div className="form-group">
                  <label>Depth Dimension</label>
                  <input 
                    type="text" 
                    value={productForm.depth} 
                    onChange={(e) => setProductForm({ ...productForm, depth: e.target.value })}
                    placeholder="e.g. 75 cm"
                  />
                </div>

                <div className="form-group">
                  <label>Product Materials</label>
                  <input 
                    type="text" 
                    value={productForm.material} 
                    onChange={(e) => setProductForm({ ...productForm, material: e.target.value })}
                    placeholder="e.g. Solid White Oak, Sage Velvet"
                  />
                </div>

                <div className="form-group full-width">
                  <label>Care Instructions</label>
                  <input 
                    type="text" 
                    value={productForm.careInstructions} 
                    onChange={(e) => setProductForm({ ...productForm, careInstructions: e.target.value })}
                    placeholder="e.g. Professional upholstery cleaning recommended."
                  />
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button type="button" className="secondary-btn" onClick={() => setProductModalOpen(false)}>Cancel</button>
              <button type="submit" className="icon-btn" style={{ padding: '10px 22px' }}>Save product</button>
            </div>
          </form>
        </div>
      )}

      {/* ==========================================
         MODAL OVERLAY: CUSTOMER ORDER DETAILS
         ========================================== */}
      {selectedOrder && (
        <div className="modal-backdrop" onClick={() => setSelectedOrder(null)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="modal-header">
              <h2>Order Details: {selectedOrder.id}</h2>
              <button className="icon-button" style={{ fontSize: '20px' }} onClick={() => setSelectedOrder(null)}>×</button>
            </div>

            <div className="modal-body">
              <div className="order-details-meta">
                <div>
                  <p><strong>Customer:</strong> {selectedOrder.customer.name}</p>
                  <p><strong>Phone:</strong> {selectedOrder.customer.phone}</p>
                  <p><strong>Email:</strong> {selectedOrder.customer.email}</p>
                  <p><strong>Order Date:</strong> {new Date(selectedOrder.createdAt).toLocaleString()}</p>
                </div>
                <div>
                  <p><strong>Shipping Address:</strong></p>
                  <p style={{ fontStyle: 'italic', whiteSpace: 'pre-wrap' }}>{selectedOrder.customer.address}</p>
                  {selectedOrder.customer.notes && (
                    <p style={{ marginTop: '10px' }}><strong>Special Notes:</strong> {selectedOrder.customer.notes}</p>
                  )}
                </div>
              </div>

              <h3>Ordered Items Summary</h3>
              <div className="admin-table-container" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Image</th>
                      <th>Item Name</th>
                      <th>Selection</th>
                      <th>Quantity</th>
                      <th>Unit Price</th>
                      <th>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedOrder.items.map((item, idx) => (
                      <tr key={idx}>
                        <td><img src={item.image} alt="" style={{ width: '36px', height: '36px' }} /></td>
                        <td><strong>{item.name}</strong></td>
                        <td><span style={{ fontSize: '11px', color: 'var(--muted)' }}>{item.color || 'Default'}</span></td>
                        <td>{item.quantity}</td>
                        <td>{formatPrice(item.price)}</td>
                        <td><strong>{formatPrice(item.price * item.quantity)}</strong></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginTop: '20px', gap: '8px', fontSize: '13px' }}>
                <div>Subtotal: {formatPrice(selectedOrder.subtotal)}</div>
                {selectedOrder.discount > 0 && (
                  <div style={{ color: 'var(--accent)' }}>Promo Discount: -{formatPrice(selectedOrder.discount)}</div>
                )}
                <div style={{ fontSize: '16px', fontWeight: '600', borderTop: '1px solid var(--line)', paddingTop: '8px', marginTop: '4px' }}>
                  Total Payment Amount: {formatPrice(selectedOrder.total)}
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="secondary-btn" onClick={() => setSelectedOrder(null)}>Close details</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
