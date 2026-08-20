import React, { useState, useContext, useMemo } from 'react';
import { jsPDF } from 'jspdf';
import { 
  LogOut, PlusCircle, Trash2, Edit, Check, Eye, Package, 
  TrendingUp, DollarSign, ListOrdered, FileEdit, Percent, Database, Clipboard, LayoutGrid
} from 'lucide-react';
import { useAdmin } from '../hooks/useAdmin';
import { useProducts } from '../hooks/useProducts';
import { useOrders } from '../hooks/useOrders';
import { useSiteContent } from '../hooks/useSiteContent';
import { useSales } from '../hooks/useSales';
import { ProductContext } from '../context/AppContext';

// Helper to convert image URL to base64 for PDF rendering
const getBase64Image = (imgUrl) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.crossOrigin = 'Anonymous';
    img.src = imgUrl;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width || 200;
      canvas.height = img.height || 200;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0);
      try {
        const dataURL = canvas.toDataURL('image/jpeg');
        resolve(dataURL);
      } catch (e) {
        resolve(null);
      }
    };
    img.onerror = () => {
      resolve(null);
    };
  });
};

const generateInvoicePDF = async (order) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const primaryColor = [28, 28, 28];
  const secondaryColor = [140, 140, 140];
  const accentColor = [220, 38, 38];

  // Header Logo
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('PV TRADERS', 20, 25);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.text('Fine Furniture & Craftsmanship', 20, 30);
  doc.text('Support: support@pvtraders.com', 20, 34);

  // Invoice Label info
  doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.text('INVOICE', 140, 25);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Invoice No: ${order.id}`, 140, 31);
  doc.text(`Date: ${new Date(order.createdAt).toLocaleDateString()}`, 140, 36);
  doc.text(`Order Status: ${order.status.toUpperCase()}`, 140, 41);

  // Horizontal line
  doc.setDrawColor(220, 220, 220);
  doc.setLineWidth(0.5);
  doc.line(20, 46, 190, 46);

  // Customer billing info
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('BILL TO:', 20, 54);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(`Name: ${order.customer.name}`, 20, 60);
  doc.text(`Phone: ${order.customer.phone}`, 20, 65);
  doc.text(`Email: ${order.customer.email}`, 20, 70);

  doc.setFont('helvetica', 'bold');
  doc.text('Shipping Address:', 110, 54);
  doc.setFont('helvetica', 'normal');
  const splitAddress = doc.splitTextToSize(order.customer.address || '', 80);
  doc.text(splitAddress, 110, 60);

  // Line before items
  doc.setLineWidth(0.3);
  doc.line(20, 80, 190, 80);

  // Columns headers
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.text('Item Description', 50, 86);
  doc.text('Qty', 125, 86);
  doc.text('Price', 145, 86);
  doc.text('Total', 170, 86);

  doc.line(20, 89, 190, 89);

  let y = 97;
  doc.setFont('helvetica', 'normal');

  for (let i = 0; i < order.items.length; i++) {
    const item = order.items[i];
    
    // Draw preview image if possible
    let imgDrawn = false;
    if (item.image) {
      const base64 = await getBase64Image(item.image);
      if (base64) {
        try {
          doc.addImage(base64, 'JPEG', 20, y - 6, 12, 12);
          imgDrawn = true;
        } catch (e) {
          // ignore error
        }
      }
    }
    
    if (!imgDrawn) {
      doc.setDrawColor(230, 230, 230);
      doc.setFillColor(250, 250, 250);
      doc.rect(20, y - 6, 12, 12, 'FD');
      doc.setDrawColor(220, 220, 220);
    }

    doc.setFont('helvetica', 'bold');
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.text(item.name, 50, y - 1);
    
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
    doc.text(`Selection: ${item.color || 'Default'}`, 50, y + 4);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);

    doc.text(String(item.quantity), 125, y + 1);
    doc.text(`Rs. ${item.price.toLocaleString()}`, 145, y + 1);
    doc.text(`Rs. ${(item.price * item.quantity).toLocaleString()}`, 170, y + 1);

    doc.line(20, y + 8, 190, y + 8);
    y += 18;
  }

  // Summary total calculation
  y += 4;
  doc.setFont('helvetica', 'normal');
  doc.text('Subtotal:', 130, y);
  doc.text(`Rs. ${order.subtotal.toLocaleString()}`, 170, y);

  if (order.discount > 0) {
    y += 6;
    doc.setTextColor(accentColor[0], accentColor[1], accentColor[2]);
    doc.text('Promo Discount:', 130, y);
    doc.text(`- Rs. ${order.discount.toLocaleString()}`, 170, y);
    doc.setTextColor(primaryColor[0], primaryColor[1], primaryColor[2]);
  }

  y += 8;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.text('Grand Total:', 130, y);
  doc.text(`Rs. ${order.total.toLocaleString()}`, 170, y);

  y += 20;
  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(secondaryColor[0], secondaryColor[1], secondaryColor[2]);
  doc.text('This is an official invoice generated by PV Traders.', 20, y);

  doc.save(`invoice_${order.id}.pdf`);
};

export const Admin = ({ onProductAdded }) => {
  const { isAdminAuthenticated, adminLogin, adminLogout, ADMIN_CREDENTIALS } = useAdmin();
  const { products, addProduct, updateProduct, deleteProduct } = useProducts();
  const { orders, updateOrderStatus, updateOrder } = useOrders();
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

  // Invoice Modal State
  const [invoiceOrder, setInvoiceOrder] = useState(null);
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);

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

    const successfulOrders = orders.filter(o => o.status === 'delivered').length;
    const failedOrders = orders.filter(o => o.status === 'cancelled').length;

    return {
      revenue,
      totalOrders: orders.length,
      productCount: products.length,
      activeSalePercent: sales.active ? sales.discountPercentage : 0,
      successfulOrders,
      failedOrders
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
      careInstructions: 'Vacuum clean using a soft brush attachment.',
      latest: true,
      bestSeller: false,
      onSale: false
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
      careInstructions: rawProd.careInstructions || '',
      latest: rawProd.latest || false,
      bestSeller: rawProd.bestSeller || false,
      onSale: rawProd.onSale || false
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
      latest: productForm.latest !== undefined ? !!productForm.latest : true,
      bestSeller: !!productForm.bestSeller,
      onSale: !!productForm.onSale,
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
        <button className={`admin-tab-btn ${activeTab === 'sections' ? 'active' : ''}`} onClick={() => setActiveTab('sections')}>
          <LayoutGrid size={14} style={{ marginRight: '6px', verticalAlign: 'middle' }} /> Sections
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

            <div className="metric-card" style={{ borderLeft: '4px solid #10b981' }}>
              <div className="metric-icon" style={{ color: '#10b981' }}><Check size={22} /></div>
              <div className="metric-info">
                <h3>Successful Orders</h3>
                <strong>{stats.successfulOrders} Delivered</strong>
              </div>
            </div>

            <div className="metric-card" style={{ borderLeft: '4px solid #ef4444' }}>
              <div className="metric-icon" style={{ color: '#ef4444' }}><Trash2 size={22} /></div>
              <div className="metric-info">
                <h3>Failed Orders</h3>
                <strong>{stats.failedOrders} Cancelled</strong>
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
        <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
          
          {/* Section 1: Active Orders */}
          <div className="content-section-box" style={{ background: 'white', padding: '30px' }}>
            <h2 className="tab-title" style={{ marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Active Orders Ledger</span>
              <span className="badge" style={{ background: '#f59e0b', color: 'white', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'normal' }}>
                {orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length} Active
              </span>
            </h2>
            {orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').length === 0 ? (
              <div className="no-results" style={{ padding: '30px 10px' }}>
                No active orders are currently in queue.
              </div>
            ) : (
              <div className="admin-table-container" style={{ border: 'none' }}>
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
                      <th>Invoice</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.filter(o => o.status !== 'delivered' && o.status !== 'cancelled').map((order) => (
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
                          {['processing', 'shipped', 'delivered'].includes(order.status) ? (
                            order.invoiceSent ? (
                              <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                                <span style={{ color: '#10b981', fontSize: '11px', fontWeight: '600' }}>Invoice Sent ✓</span>
                                <button 
                                  className="secondary-btn" 
                                  style={{ padding: '2px 6px', fontSize: '9px', textTransform: 'none', border: 'none', background: 'transparent', textDecoration: 'underline', cursor: 'pointer' }}
                                  onClick={() => {
                                    setInvoiceOrder(order);
                                    setInvoiceModalOpen(true);
                                  }}
                                >
                                  Resend
                                </button>
                              </div>
                            ) : (
                              <button 
                                className="icon-btn" 
                                style={{ padding: '5px 10px', fontSize: '10px', background: 'var(--ink)', color: 'white' }}
                                onClick={() => {
                                  setInvoiceOrder(order);
                                  setInvoiceModalOpen(true);
                                }}
                              >
                                Send Invoice
                              </button>
                            )
                          ) : (
                            <span style={{ fontSize: '11px', color: 'var(--muted)' }}>N/A (Pending)</span>
                          )}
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

          {/* Section 2: Successful Orders */}
          <div className="content-section-box" style={{ background: 'white', padding: '30px' }}>
            <h2 className="tab-title" style={{ marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Successful Orders (Delivered)</span>
              <span className="badge" style={{ background: '#10b981', color: 'white', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'normal' }}>
                {orders.filter(o => o.status === 'delivered').length} Successful
              </span>
            </h2>
            {orders.filter(o => o.status === 'delivered').length === 0 ? (
              <div className="no-results" style={{ padding: '30px 10px' }}>
                No successful orders are currently in database logs.
              </div>
            ) : (
              <div className="admin-table-container" style={{ border: 'none' }}>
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
                      <th>Invoice</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.filter(o => o.status === 'delivered').map((order) => (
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
                          {order.invoiceSent ? (
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px', alignItems: 'center' }}>
                              <span style={{ color: '#10b981', fontSize: '11px', fontWeight: '600' }}>Invoice Sent ✓</span>
                              <button 
                                className="secondary-btn" 
                                style={{ padding: '2px 6px', fontSize: '9px', textTransform: 'none', border: 'none', background: 'transparent', textDecoration: 'underline', cursor: 'pointer' }}
                                onClick={() => {
                                  setInvoiceOrder(order);
                                  setInvoiceModalOpen(true);
                                }}
                              >
                                Resend
                              </button>
                            </div>
                          ) : (
                            <button 
                              className="icon-btn" 
                              style={{ padding: '5px 10px', fontSize: '10px', background: 'var(--ink)', color: 'white' }}
                              onClick={() => {
                                setInvoiceOrder(order);
                                setInvoiceModalOpen(true);
                              }}
                            >
                              Send Invoice
                            </button>
                          )}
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

          {/* Section 3: Failed Orders */}
          <div className="content-section-box" style={{ background: 'white', padding: '30px' }}>
            <h2 className="tab-title" style={{ marginBottom: '15px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Failed Orders (Cancelled)</span>
              <span className="badge" style={{ background: '#ef4444', color: 'white', padding: '4px 10px', borderRadius: '12px', fontSize: '11px', fontWeight: 'normal' }}>
                {orders.filter(o => o.status === 'cancelled').length} Failed
              </span>
            </h2>
            {orders.filter(o => o.status === 'cancelled').length === 0 ? (
              <div className="no-results" style={{ padding: '30px 10px' }}>
                No cancelled orders are currently in database logs.
              </div>
            ) : (
              <div className="admin-table-container" style={{ border: 'none' }}>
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
                      <th>Invoice</th>
                      <th>Details</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.filter(o => o.status === 'cancelled').map((order) => (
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
                          <span style={{ fontSize: '11px', color: 'var(--muted)' }}>N/A (Cancelled)</span>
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
         TAB PANEL: SECTIONS MANAGEMENT
         ========================================== */}
      {activeTab === 'sections' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '40px' }}>
          
          {/* Section 1: Latest Arrivals */}
          <div className="content-section-box" style={{ background: 'white', padding: '30px' }}>
            <div className="tab-action-row" style={{ borderBottom: '1px solid var(--line)', paddingBottom: '15px', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>Latest Arrivals Section</h3>
                <p style={{ margin: '5px 0 0', fontSize: '12px', color: 'var(--muted)' }}>
                  Products visible under the "Latest Arrivals" carousel on the homepage.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <select 
                  id="add-latest-select"
                  className="sort-select"
                  defaultValue=""
                  style={{ minWidth: '200px' }}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val) {
                      const prod = rawProducts.find(p => p.id === val);
                      if (prod) {
                        updateProduct({ ...prod, latest: true });
                        if (onProductAdded) onProductAdded(`${prod.name} added to Latest Arrivals`);
                      }
                      e.target.value = "";
                    }
                  }}
                >
                  <option value="" disabled>Add product to Latest...</option>
                  {rawProducts.filter(p => !p.latest).map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {rawProducts.filter(p => p.latest).length === 0 ? (
              <div className="no-results" style={{ padding: '30px 10px' }}>
                No products are currently assigned to the Latest Arrivals section.
              </div>
            ) : (
              <div className="admin-table-container" style={{ border: 'none' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Preview</th>
                      <th>Product Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rawProducts.filter(p => p.latest).map((prod) => (
                      <tr key={prod.id}>
                        <td><img src={prod.images[0]} alt="" style={{ width: '36px', height: '36px' }} /></td>
                        <td>
                          <strong>{prod.name}</strong>
                          <span style={{ display: 'block', fontSize: '10px', color: 'var(--muted)' }}>ID: {prod.id}</span>
                        </td>
                        <td><span className="prod-cat">{prod.category}</span></td>
                        <td>{formatPrice(prod.price)}</td>
                        <td>
                          <div className="row-actions">
                            <button className="wish-button" style={{ position: 'static', color: 'var(--ink)' }} onClick={() => openEditProductModal(prod)}>
                              <Edit size={14} />
                            </button>
                            <button 
                              className="danger-btn" 
                              style={{ padding: '6px 12px', fontSize: '10px' }}
                              onClick={() => {
                                updateProduct({ ...prod, latest: false });
                                if (onProductAdded) onProductAdded(`${prod.name} removed from Latest Arrivals`);
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Section 2: Best Sellers */}
          <div className="content-section-box" style={{ background: 'white', padding: '30px' }}>
            <div className="tab-action-row" style={{ borderBottom: '1px solid var(--line)', paddingBottom: '15px', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>Best Sellers Section</h3>
                <p style={{ margin: '5px 0 0', fontSize: '12px', color: 'var(--muted)' }}>
                  Products visible under the "Best Sellers" carousel on the homepage.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <select 
                  id="add-bestseller-select"
                  className="sort-select"
                  defaultValue=""
                  style={{ minWidth: '200px' }}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val) {
                      const prod = rawProducts.find(p => p.id === val);
                      if (prod) {
                        updateProduct({ ...prod, bestSeller: true });
                        if (onProductAdded) onProductAdded(`${prod.name} added to Best Sellers`);
                      }
                      e.target.value = "";
                    }
                  }}
                >
                  <option value="" disabled>Add product to Best Sellers...</option>
                  {rawProducts.filter(p => !p.bestSeller).map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {rawProducts.filter(p => p.bestSeller).length === 0 ? (
              <div className="no-results" style={{ padding: '30px 10px' }}>
                No products are currently assigned to the Best Sellers section.
              </div>
            ) : (
              <div className="admin-table-container" style={{ border: 'none' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Preview</th>
                      <th>Product Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rawProducts.filter(p => p.bestSeller).map((prod) => (
                      <tr key={prod.id}>
                        <td><img src={prod.images[0]} alt="" style={{ width: '36px', height: '36px' }} /></td>
                        <td>
                          <strong>{prod.name}</strong>
                          <span style={{ display: 'block', fontSize: '10px', color: 'var(--muted)' }}>ID: {prod.id}</span>
                        </td>
                        <td><span className="prod-cat">{prod.category}</span></td>
                        <td>{formatPrice(prod.price)}</td>
                        <td>
                          <div className="row-actions">
                            <button className="wish-button" style={{ position: 'static', color: 'var(--ink)' }} onClick={() => openEditProductModal(prod)}>
                              <Edit size={14} />
                            </button>
                            <button 
                              className="danger-btn" 
                              style={{ padding: '6px 12px', fontSize: '10px' }}
                              onClick={() => {
                                updateProduct({ ...prod, bestSeller: false });
                                if (onProductAdded) onProductAdded(`${prod.name} removed from Best Sellers`);
                              }}
                            >
                              Remove
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Section 3: Seasonal Price Drops */}
          <div className="content-section-box" style={{ background: 'white', padding: '30px' }}>
            <div className="tab-action-row" style={{ borderBottom: '1px solid var(--line)', paddingBottom: '15px', marginBottom: '20px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '600' }}>Seasonal Price Drops Section</h3>
                <p style={{ margin: '5px 0 0', fontSize: '12px', color: 'var(--muted)' }}>
                  Products visible under the "Seasonal Price Drops" carousel on the homepage and the "/sale" link.
                </p>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <select 
                  id="add-onsale-select"
                  className="sort-select"
                  defaultValue=""
                  style={{ minWidth: '200px' }}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val) {
                      const prod = rawProducts.find(p => p.id === val);
                      if (prod) {
                        const updatedSalePrice = prod.salePrice < prod.price ? prod.salePrice : Math.round(prod.price * 0.85);
                        updateProduct({ ...prod, onSale: true, salePrice: updatedSalePrice });
                        if (onProductAdded) onProductAdded(`${prod.name} added to Seasonal Price Drops`);
                      }
                      e.target.value = "";
                    }
                  }}
                >
                  <option value="" disabled>Add product to Price Drops...</option>
                  {rawProducts.filter(p => !p.onSale).map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {rawProducts.filter(p => p.onSale).length === 0 ? (
              <div className="no-results" style={{ padding: '30px 10px' }}>
                No products are currently assigned to the Seasonal Price Drops section.
              </div>
            ) : (
              <div className="admin-table-container" style={{ border: 'none' }}>
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Preview</th>
                      <th>Product Name</th>
                      <th>Category</th>
                      <th>Price</th>
                      <th>Sale Price</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rawProducts.filter(p => p.onSale).map((prod) => (
                      <tr key={prod.id}>
                        <td><img src={prod.images[0]} alt="" style={{ width: '36px', height: '36px' }} /></td>
                        <td>
                          <strong>{prod.name}</strong>
                          <span style={{ display: 'block', fontSize: '10px', color: 'var(--muted)' }}>ID: {prod.id}</span>
                        </td>
                        <td><span className="prod-cat">{prod.category}</span></td>
                        <td>{formatPrice(prod.price)}</td>
                        <td>{formatPrice(prod.salePrice)}</td>
                        <td>
                          <div className="row-actions">
                            <button className="wish-button" style={{ position: 'static', color: 'var(--ink)' }} onClick={() => openEditProductModal(prod)}>
                              <Edit size={14} />
                            </button>
                            <button 
                              className="danger-btn" 
                              style={{ padding: '6px 12px', fontSize: '10px' }}
                              onClick={() => {
                                updateProduct({ ...prod, onSale: false, salePrice: prod.price });
                                if (onProductAdded) onProductAdded(`${prod.name} removed from Seasonal Price Drops`);
                              }}
                            >
                              Remove
                            </button>
                          </div>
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

                <div className="form-group full-width">
                  <label>Homepage Section Assignments</label>
                  <div style={{ display: 'flex', gap: '24px', marginTop: '10px', flexWrap: 'wrap' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}>
                      <input 
                        type="checkbox" 
                        checked={!!productForm.latest} 
                        onChange={(e) => setProductForm({ ...productForm, latest: e.target.checked })} 
                        style={{ width: '16px', height: '16px' }}
                      />
                      Latest Arrivals
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}>
                      <input 
                        type="checkbox" 
                        checked={!!productForm.bestSeller} 
                        onChange={(e) => setProductForm({ ...productForm, bestSeller: e.target.checked })} 
                        style={{ width: '16px', height: '16px' }}
                      />
                      Best Sellers
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '12px', fontWeight: '500' }}>
                      <input 
                        type="checkbox" 
                        checked={!!productForm.onSale} 
                        onChange={(e) => setProductForm({ ...productForm, onSale: e.target.checked })} 
                        style={{ width: '16px', height: '16px' }}
                      />
                      Seasonal Price Drops
                    </label>
                  </div>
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

      {invoiceModalOpen && invoiceOrder && (
        <div className="modal-backdrop" onClick={() => setInvoiceModalOpen(false)}>
          <div className="admin-modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px' }}>
            <div className="modal-header">
              <h2>Invoice Workspace: {invoiceOrder.id}</h2>
              <button className="icon-button" style={{ fontSize: '20px' }} onClick={() => setInvoiceModalOpen(false)}>×</button>
            </div>

            <div className="modal-body">
              <div style={{ background: '#faf9f7', border: '1px solid var(--line)', padding: '24px', borderRadius: '4px', marginBottom: '25px', fontFamily: 'monospace', fontSize: '12px', lineHeight: '1.6' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1.5px solid var(--ink)', paddingBottom: '10px', marginBottom: '15px' }}>
                  <div>
                    <strong style={{ fontSize: '16px', letterSpacing: '1px' }}>PV TRADERS</strong>
                    <div>Fine Furniture & Woodwork</div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <strong>INVOICE PREVIEW</strong>
                    <div>Order: {invoiceOrder.id}</div>
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px' }}>
                  <div>
                    <strong>BILL TO:</strong>
                    <div>{invoiceOrder.customer.name}</div>
                    <div>{invoiceOrder.customer.phone}</div>
                    <div>{invoiceOrder.customer.email}</div>
                  </div>
                  <div style={{ textAlign: 'right', maxWidth: '250px' }}>
                    <strong>SHIPPING ADDRESS:</strong>
                    <div style={{ whiteSpace: 'pre-wrap' }}>{invoiceOrder.customer.address}</div>
                  </div>
                </div>

                <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
                  <thead>
                    <tr style={{ borderBottom: '1px solid var(--line)' }}>
                      <th style={{ textAlign: 'left', padding: '6px 0' }}>Item Description</th>
                      <th style={{ textAlign: 'center' }}>Qty</th>
                      <th style={{ textAlign: 'right' }}>Price</th>
                      <th style={{ textAlign: 'right' }}>Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {invoiceOrder.items.map((item, idx) => (
                      <tr key={idx} style={{ borderBottom: '1px solid #eee' }}>
                        <td style={{ padding: '6px 0' }}>
                          <strong>{item.name}</strong>
                          <span style={{ display: 'block', fontSize: '10px', color: 'var(--muted)' }}>Selection: {item.color || 'Default'}</span>
                        </td>
                        <td style={{ textAlign: 'center' }}>{item.quantity}</td>
                        <td style={{ textAlign: 'right' }}>{formatPrice(item.price)}</td>
                        <td style={{ textAlign: 'right', fontWeight: 'bold' }}>{formatPrice(item.price * item.quantity)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', marginTop: '15px', gap: '4px' }}>
                  <div>Subtotal: {formatPrice(invoiceOrder.subtotal)}</div>
                  {invoiceOrder.discount > 0 && (
                    <div style={{ color: 'var(--accent)' }}>Promo Discount: -{formatPrice(invoiceOrder.discount)}</div>
                  )}
                  <div style={{ borderTop: '1px solid var(--ink)', paddingTop: '6px', marginTop: '4px', fontWeight: 'bold', fontSize: '14px' }}>
                    Grand Total: {formatPrice(invoiceOrder.total)}
                  </div>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button 
                  className="icon-btn" 
                  style={{ width: '100%', justifyContent: 'center', background: '#1c1c1c', color: 'white', padding: '12px' }}
                  onClick={() => generateInvoicePDF(invoiceOrder)}
                >
                  <Database size={15} style={{ marginRight: '8px' }} /> Download Invoice PDF
                </button>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <button 
                    className="secondary-btn" 
                    style={{ padding: '12px', borderColor: '#25d366', color: '#128c7e', fontWeight: '600' }}
                    onClick={() => {
                      const waText = encodeURIComponent(`Dear *${invoiceOrder.customer.name}*, here is your invoice for Order *${invoiceOrder.id}* from PV Traders.\n\n*Order Details*:\n- Date: ${new Date(invoiceOrder.createdAt).toLocaleDateString()}\n- Total Items: ${invoiceOrder.items.reduce((sum, item) => sum + item.quantity, 0)}\n- Total Amount: *Rs. ${invoiceOrder.total.toLocaleString()}*\n\nThank you for choosing PV Traders!`);
                      window.open(`https://wa.me/${invoiceOrder.customer.phone.replace(/[^0-9]/g, '')}?text=${waText}`);
                      updateOrder({ ...invoiceOrder, invoiceSent: true });
                      setInvoiceModalOpen(false);
                    }}
                  >
                    Send via WhatsApp
                  </button>
                  <button 
                    className="secondary-btn" 
                    style={{ padding: '12px', borderColor: 'var(--ink)', color: 'var(--ink)', fontWeight: '600' }}
                    onClick={() => {
                      const subject = encodeURIComponent(`Invoice for Order ${invoiceOrder.id} - PV Traders`);
                      const body = encodeURIComponent(`Dear ${invoiceOrder.customer.name},\n\nThank you for shopping with PV Traders.\n\nWe have generated your invoice for Order ID: ${invoiceOrder.id}.\nTotal Amount: Rs. ${invoiceOrder.total.toLocaleString()}\n\nYou can access or receive the detailed invoice PDF via WhatsApp or download it in your portal.\n\nWarm regards,\nPV Traders`);
                      window.open(`mailto:${invoiceOrder.customer.email}?subject=${subject}&body=${body}`);
                      updateOrder({ ...invoiceOrder, invoiceSent: true });
                      setInvoiceModalOpen(false);
                    }}
                  >
                    Send via Email
                  </button>
                </div>
              </div>
            </div>

            <div className="modal-footer">
              <button className="secondary-btn" onClick={() => setInvoiceModalOpen(false)}>Close Workspace</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Admin;
