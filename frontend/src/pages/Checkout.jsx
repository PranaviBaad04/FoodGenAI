import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { Bike, ShieldCheck, CreditCard, Sparkles } from 'lucide-react';

const Checkout = () => {
  const { user, cart, fetchCart, clearCart, showToast, setLoading } = useApp();
  const navigate = useNavigate();

  // Address Form States
  const [fullName, setFullName] = useState(user?.name || '');
  const [mobile, setMobile] = useState(user?.mobile || '');
  const [street, setStreet] = useState(user?.address?.street || '');
  const [city, setCity] = useState(user?.address?.city || '');
  const [state, setState] = useState(user?.address?.state || '');
  const [pincode, setPincode] = useState(user?.address?.pincode || '');

  // Payment Method
  const [paymentMethod, setPaymentMethod] = useState('COD');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (cart.items.length === 0) {
      navigate('/cart');
      return;
    }
  }, [user, cart, navigate]);

  // Calculations
  const subtotal = cart?.items?.reduce((sum, item) => {
    return sum + (item.foodItemId?.price || 0) * item.quantity;
  }, 0) || 0;

  const deliveryCharge = cart?.items?.length > 0 
    ? (cart.items[0].foodItemId?.restaurantId?.deliveryCharge || 0) 
    : 0;

  const gst = Math.round(subtotal * 0.05); // 5% GST
  const grandTotal = subtotal + deliveryCharge + gst;

  const handlePlaceOrder = async (e) => {
    e.preventDefault();

    if (!fullName || !mobile || !street || !city || !state || !pincode) {
      showToast('Please fill out all address details', 'error');
      return;
    }

    setLoading(true);
    try {
      // Snapshot items for the order
      const orderItems = cart.items.map((item) => ({
        foodItemId: item.foodItemId._id,
        name: item.foodItemId.name,
        price: item.foodItemId.price,
        quantity: item.quantity,
        image: item.foodItemId.image,
      }));

      const orderData = {
        items: orderItems,
        totalAmount: grandTotal,
        deliveryCharge: deliveryCharge,
        address: {
          fullName,
          mobile,
          street,
          city,
          state,
          pincode,
        },
        paymentMethod,
      };

      const response = await axios.post('/api/orders', orderData);

      if (response.data.success) {
        showToast('Order placed successfully! 🍔');
        await clearCart(); // Clear local state cart
        navigate('/orders'); // Redirect to order history
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to place order';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '80px' }}>
      <h1 style={{ marginTop: '32px', fontSize: '28px', fontWeight: '800' }}>Checkout Details</h1>

      <div className="cart-container" style={{ marginTop: '24px' }}>
        {/* Left: Address and Payment */}
        <form onSubmit={handlePlaceOrder}>
          <div className="card" style={{ marginBottom: '24px' }}>
            <h2 style={{ fontSize: '18px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Bike size={20} color="var(--accent-orange)" />
              <span>Delivery Address</span>
            </h2>

            <div style={styles.formRow}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>Recipient Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>
              
              <div className="form-group" style={{ flex: 1 }}>
                <label>Contact Number</label>
                <input
                  type="tel"
                  className="form-control"
                  placeholder="Mobile Number"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value)}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label>Street Address</label>
              <input
                type="text"
                className="form-control"
                placeholder="Flat / House No., Area, Landmark"
                value={street}
                onChange={(e) => setStreet(e.target.value)}
                required
              />
            </div>

            <div style={styles.formRow}>
              <div className="form-group" style={{ flex: 1 }}>
                <label>City</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="City"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label>State</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="State"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  required
                />
              </div>

              <div className="form-group" style={{ flex: 1 }}>
                <label>Pincode</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="6-digit Pincode"
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>

          <div className="card">
            <h2 style={{ fontSize: '18px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CreditCard size={20} color="var(--accent-orange)" />
              <span>Payment Option</span>
            </h2>

            <div style={styles.paymentOption}>
              <label style={styles.radioLabel}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="COD"
                  checked={paymentMethod === 'COD'}
                  onChange={() => setPaymentMethod('COD')}
                  style={styles.radioInput}
                />
                <div>
                  <strong style={{ display: 'block' }}>Cash On Delivery (COD)</strong>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Pay cash or scan QR code at delivery.</span>
                </div>
              </label>
            </div>

            <div style={{ ...styles.paymentOption, opacity: 0.6 }}>
              <label style={styles.radioLabelDisabled}>
                <input
                  type="radio"
                  name="paymentMethod"
                  value="ONLINE"
                  disabled
                  style={styles.radioInput}
                />
                <div>
                  <strong style={{ display: 'block' }}>Online UPI / Cards (Future Enhancement)</strong>
                  <span style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>Net Banking, Credit/Debit cards, wallets.</span>
                </div>
              </label>
            </div>
          </div>
        </form>

        {/* Right: Checkout Breakdown */}
        <div>
          <div className="card price-summary">
            <h2 style={{ fontSize: '18px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
              Order Review
            </h2>

            <div style={styles.summaryList}>
              {cart.items.map((item) => (
                <div key={item._id} style={styles.summaryItem}>
                  <span style={{ fontSize: '14px', color: 'var(--text-primary)' }}>
                    {item.foodItemId?.name} <strong style={{ color: 'var(--accent-orange)' }}>x {item.quantity}</strong>
                  </span>
                  <span style={{ fontSize: '14px', fontWeight: '600' }}>
                    ₹{(item.foodItemId?.price || 0) * item.quantity}
                  </span>
                </div>
              ))}
            </div>

            <div className="price-row" style={{ marginTop: '16px' }}>
              <span>Subtotal</span>
              <span>₹{subtotal}</span>
            </div>

            <div className="price-row">
              <span>Delivery Fee</span>
              <span>₹{deliveryCharge}</span>
            </div>

            <div className="price-row">
              <span>GST & Taxes (5%)</span>
              <span>₹{gst}</span>
            </div>

            <div className="price-total">
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span>Grand Total</span>
                <span style={{ color: 'var(--accent-orange)' }}>₹{grandTotal}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              className="btn btn-primary"
              style={{ width: '100%', marginTop: '20px' }}
            >
              <ShieldCheck size={16} />
              <span>Place Order (COD)</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  formRow: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
  },
  paymentOption: {
    border: '1px solid var(--border-color)',
    borderRadius: 'var(--radius-md)',
    padding: '16px',
    marginBottom: '12px',
    backgroundColor: 'var(--bg-secondary)',
  },
  radioLabel: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    cursor: 'pointer',
  },
  radioLabelDisabled: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '12px',
    cursor: 'not-allowed',
  },
  radioInput: {
    marginTop: '4px',
    cursor: 'pointer',
  },
  summaryList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    maxHeight: '180px',
    overflowY: 'auto',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '12px',
  },
  summaryItem: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
};

export default Checkout;
