import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowLeft, Check } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { useOrders } from '../hooks/useOrders';

export const Checkout = ({ onProductAdded }) => {
  const { cart, clearCart, cartSubtotal, cartTotal, cartDiscount } = useCart();
  const { addOrder } = useOrders();

  // Form Fields
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
    notes: ''
  });
  
  const [formErrors, setFormErrors] = useState({});
  const [placedOrder, setPlacedOrder] = useState(null);
  const [whatsappLink, setWhatsappLink] = useState('');

  const formatPrice = (price) => `Rs. ${price.toLocaleString('en-IN')}`;

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (formErrors[name]) {
      setFormErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    if (!formData.name.trim()) errors.name = 'Full name is required';
    if (!formData.phone.trim()) errors.phone = 'Phone number is required';
    if (!formData.email.trim()) {
      errors.email = 'Email address is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      errors.email = 'Invalid email address';
    }
    if (!formData.address.trim()) errors.address = 'Shipping address is required';
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validateForm()) {
      if (onProductAdded) onProductAdded('Please correct form errors');
      return;
    }

    // 1. Construct the WhatsApp Markdown message text
    let messageText = `*New Order from PV Traders*\n`;
    messageText += `========================\n\n`;
    messageText += `*Customer Info:*\n`;
    messageText += `• Name: ${formData.name}\n`;
    messageText += `• Phone: ${formData.phone}\n`;
    messageText += `• Email: ${formData.email}\n`;
    messageText += `• Shipping Address: ${formData.address}\n`;
    if (formData.notes.trim()) {
      messageText += `• Notes: ${formData.notes}\n`;
    }
    messageText += `\n*Items Ordered:*\n`;

    const orderItems = cart.map((item) => {
      const finalPrice = item.product.effectivePrice || item.product.price;
      messageText += `- ${item.product.name} [Color: ${item.selectedColor || 'Default'}] x${item.quantity} - ${formatPrice(finalPrice * item.quantity)}\n`;
      
      return {
        productId: item.product.id,
        name: item.product.name,
        image: item.product.images[0],
        color: item.selectedColor,
        quantity: item.quantity,
        price: finalPrice
      };
    });

    messageText += `\n------------------------\n`;
    messageText += `*Subtotal:* ${formatPrice(cartSubtotal)}\n`;
    if (cartDiscount > 0) {
      messageText += `*Discount:* -${formatPrice(cartDiscount)}\n`;
    }
    messageText += `*Total Order Amount:* ${formatPrice(cartTotal)}\n\n`;
    messageText += `========================\n`;
    messageText += `Please send me order confirmations and bank payment detail guidelines. Thank you!`;

    // Encode text and create WhatsApp API URL
    // Standard default admin contact number (can be customizable)
    const adminWhatsAppNumber = '923001234567'; 
    const encodedMessage = encodeURIComponent(messageText);
    const waUrl = `https://api.whatsapp.com/send?phone=${adminWhatsAppNumber}&text=${encodedMessage}`;

    // 2. Add Order to local state Context
    const orderData = {
      customer: formData,
      items: orderItems,
      subtotal: cartSubtotal,
      discount: cartDiscount,
      total: cartTotal
    };
    const createdOrder = addOrder(orderData);

    // 3. Clear shopping cart and save to success screen state
    setPlacedOrder(createdOrder);
    setWhatsappLink(waUrl);
    clearCart();

    // 4. Trigger redirect in new tab
    window.open(waUrl, '_blank');
  };

  // Render Success Screen
  if (placedOrder) {
    return (
      <div className="order-success-screen">
        <div className="success-icon">
          <Check size={30} />
        </div>
        <h1>Order Confirmed!</h1>
        <p>
          Your order <strong>{placedOrder.id}</strong> has been registered locally. 
          To complete your order, please click the button below to message our sales representative on WhatsApp.
        </p>
        
        <a 
          href={whatsappLink} 
          target="_blank" 
          rel="noopener noreferrer" 
          className="whatsapp-manual-btn"
        >
          Send Order via WhatsApp
        </a>

        <div>
          <Link className="text-link" to="/" style={{ textDecoration: 'underline', marginTop: '10px' }}>
            Return to Homepage
          </Link>
        </div>
      </div>
    );
  }

  // Render Empty Cart Screen
  if (cart.length === 0) {
    return (
      <div className="empty-bag" style={{ padding: '150px 20px' }}>
        <ShoppingBag size={40} />
        <h2>Your Bag is Empty</h2>
        <p style={{ margin: '15px 0' }}>Please select some premium furniture items to checkout.</p>
        <Link className="dark-button" to="/shop">
          Return to Shop
        </Link>
      </div>
    );
  }

  return (
    <div className="checkout-page">
      <Link to="/shop" className="text-link" style={{ marginBottom: '30px', display: 'inline-flex' }}>
        <ArrowLeft size={14} /> Back to Catalog
      </Link>

      <h1>Secure Checkout</h1>

      <div className="checkout-layout">
        {/* Left Column: Form Details */}
        <form className="checkout-form-container" onSubmit={handleSubmit}>
          <h2>Delivery details</h2>
          
          <div className="form-grid">
            <div className="form-group full-width">
              <label htmlFor="name">Full Name</label>
              <input 
                type="text" 
                id="name" 
                name="name" 
                value={formData.name} 
                onChange={handleInputChange} 
                placeholder="e.g. John Doe"
                className={formErrors.name ? 'error' : ''}
              />
              {formErrors.name && <span style={{ color: 'var(--accent)', fontSize: '11px', marginTop: '5px' }}>{formErrors.name}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input 
                type="tel" 
                id="phone" 
                name="phone" 
                value={formData.phone} 
                onChange={handleInputChange} 
                placeholder="e.g. +92 300 1234567"
                className={formErrors.phone ? 'error' : ''}
              />
              {formErrors.phone && <span style={{ color: 'var(--accent)', fontSize: '11px', marginTop: '5px' }}>{formErrors.phone}</span>}
            </div>

            <div className="form-group">
              <label htmlFor="email">Email Address</label>
              <input 
                type="email" 
                id="email" 
                name="email" 
                value={formData.email} 
                onChange={handleInputChange} 
                placeholder="e.g. johndoe@example.com"
                className={formErrors.email ? 'error' : ''}
              />
              {formErrors.email && <span style={{ color: 'var(--accent)', fontSize: '11px', marginTop: '5px' }}>{formErrors.email}</span>}
            </div>

            <div className="form-group full-width">
              <label htmlFor="address">Shipping Address</label>
              <textarea 
                id="address" 
                name="address" 
                value={formData.address} 
                onChange={handleInputChange} 
                placeholder="Street address, Apartment, City, Postal Code"
                className={formErrors.address ? 'error' : ''}
              />
              {formErrors.address && <span style={{ color: 'var(--accent)', fontSize: '11px', marginTop: '5px' }}>{formErrors.address}</span>}
            </div>

            <div className="form-group full-width">
              <label htmlFor="notes">Order Notes (Optional)</label>
              <textarea 
                id="notes" 
                name="notes" 
                value={formData.notes} 
                onChange={handleInputChange} 
                placeholder="Special delivery instructions, custom requests..."
              />
            </div>
          </div>

          <button type="submit" className="order-place-btn">
            Place Order & Open WhatsApp
          </button>
        </form>

        {/* Right Column: Order Summary */}
        <div className="order-summary-container">
          <h2>Order Summary</h2>

          <div className="summary-items">
            {cart.map((item) => {
              const finalPrice = item.product.effectivePrice || item.product.price;
              return (
                <div className="summary-item" key={`${item.product.id}-${item.selectedColor}`}>
                  <div className="item-details">
                    <img src={item.product.images[0]} alt="" />
                    <div>
                      <h3>{item.product.name}</h3>
                      <p>
                        Qty: {item.quantity} 
                        {item.selectedColor && ` | Color: ${item.selectedColor}`}
                      </p>
                    </div>
                  </div>
                  <span className="item-total-price">
                    {formatPrice(finalPrice * item.quantity)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="summary-row">
            <span>Subtotal</span>
            <span>{formatPrice(cartSubtotal)}</span>
          </div>

          {cartDiscount > 0 && (
            <div className="summary-row discount">
              <span>Promo Sale Discount</span>
              <span>-{formatPrice(cartDiscount)}</span>
            </div>
          )}

          <div className="summary-row">
            <span>Shipping</span>
            <span style={{ fontStyle: 'italic' }}>Complimentary</span>
          </div>

          <div className="summary-row total">
            <span>Total</span>
            <span>{formatPrice(cartTotal)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
