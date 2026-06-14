import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useApp } from '../context/AppContext';
import { Minus, Plus, Trash2, ArrowRight, ShoppingBag, Bike } from 'lucide-react';

const Cart = () => {
  const { user, cart, fetchCart, updateCartItem, removeFromCart, showToast } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchCart();
    }
  }, [user]);

  const handleQuantityChange = async (foodItemId, currentQty, amount) => {
    const newQty = currentQty + amount;
    await updateCartItem(foodItemId, newQty);
  };

  const handleRemove = async (foodItemId) => {
    await removeFromCart(foodItemId);
  };

  // Calculations
  const subtotal = cart?.items?.reduce((sum, item) => {
    return sum + (item.foodItemId?.price || 0) * item.quantity;
  }, 0) || 0;

  // Determine delivery charge (based on the restaurant of the first item, or 40 standard if empty)
  const deliveryCharge = cart?.items?.length > 0 
    ? (cart.items[0].foodItemId?.restaurantId?.deliveryCharge || 0) 
    : 0;

  const gst = Math.round(subtotal * 0.05); // 5% GST
  const grandTotal = subtotal + deliveryCharge + gst;

  if (!user) {
    return (
      <div className="container flex-center" style={{ minHeight: 'calc(100vh - 200px)', flexDirection: 'column', textAlign: 'center' }}>
        <ShoppingBag size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
        <h2>Your shopping cart is waiting</h2>
        <p style={{ color: 'var(--text-secondary)', margin: '8px 0 24px 0' }}>
          Please log in to add delicious items and view your cart.
        </p>
        <Link to="/login" className="btn btn-primary">
          Log In to Continue
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ paddingBottom: '80px' }}>
      <h1 style={{ marginTop: '32px', fontSize: '28px', fontWeight: '800' }}>Your Shopping Cart</h1>

      {cart.items.length > 0 ? (
        <div className="cart-container">
          {/* Left: Items list */}
          <div>
            <div className="card" style={{ padding: 0 }}>
              {cart.items.map((item) => {
                const food = item.foodItemId;
                if (!food) return null;

                return (
                  <div key={item._id} className="cart-item-row">
                    <img
                      src={food.image}
                      alt={food.name}
                      style={styles.itemImg}
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=60';
                      }}
                    />
                    
                    <div style={{ flex: 1 }}>
                      <h3 style={styles.itemName}>{food.name}</h3>
                      <p style={styles.restaurantName}>
                        from {food.restaurantId?.name || 'Restaurant'}
                      </p>
                      <span style={styles.itemPrice}>₹{food.price}</span>
                    </div>

                    {/* Quantity controls */}
                    <div className="quantity-controls">
                      <button
                        className="qty-btn"
                        onClick={() => handleQuantityChange(food._id, item.quantity, -1)}
                      >
                        <Minus size={14} />
                      </button>
                      <span style={{ fontWeight: 'bold', width: '20px', textAlign: 'center' }}>
                        {item.quantity}
                      </span>
                      <button
                        className="qty-btn"
                        onClick={() => handleQuantityChange(food._id, item.quantity, 1)}
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    {/* Line total price */}
                    <span style={styles.linePrice}>
                      ₹{food.price * item.quantity}
                    </span>

                    {/* Remove button */}
                    <button
                      className="btn-icon"
                      onClick={() => handleRemove(food._id)}
                      style={{ color: 'var(--accent-red)' }}
                      title="Remove Item"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                );
              })}
            </div>

            <div style={{ marginTop: '24px', display: 'flex', justifyContent: 'space-between' }}>
              <Link to="/" className="btn btn-secondary">
                Add More Items
              </Link>
            </div>
          </div>

          {/* Right: Price Breakdown */}
          <div>
            <div className="card price-summary">
              <h2 style={{ fontSize: '18px', borderBottom: '1px solid var(--border-color)', paddingBottom: '12px' }}>
                Bill Details
              </h2>

              <div className="price-row">
                <span>Item Subtotal</span>
                <span>₹{subtotal}</span>
              </div>
              
              <div className="price-row">
                <span>Delivery Partner Fee</span>
                <span>₹{deliveryCharge}</span>
              </div>

              <div className="price-row">
                <span>Taxes & GST (5%)</span>
                <span>₹{gst}</span>
              </div>

              <div className="price-total">
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span>To Pay</span>
                  <span style={{ color: 'var(--accent-orange)' }}>₹{grandTotal}</span>
                </div>
              </div>

              <button
                className="btn btn-primary"
                onClick={() => navigate('/checkout')}
                style={{ width: '100%', marginTop: '16px' }}
              >
                <span>Proceed to Checkout</span>
                <ArrowRight size={16} />
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="card flex-center" style={{ padding: '80px 40px', textAlign: 'center', marginTop: '24px', flexDirection: 'column' }}>
          <ShoppingBag size={48} color="var(--text-muted)" style={{ marginBottom: '16px' }} />
          <h3>Your cart is empty</h3>
          <p style={{ color: 'var(--text-secondary)', margin: '8px 0 20px 0' }}>
            Browse restaurants and add items to your cart.
          </p>
          <Link to="/" className="btn btn-primary">
            Explore Restaurants
          </Link>
        </div>
      )}
    </div>
  );
};

const styles = {
  itemImg: {
    width: '72px',
    height: '72px',
    borderRadius: 'var(--radius-sm)',
    objectFit: 'cover',
  },
  itemName: {
    fontSize: '15px',
    fontWeight: '700',
    color: 'var(--text-primary)',
    lineHeight: '1.2',
  },
  restaurantName: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    margin: '2px 0 4px 0',
  },
  itemPrice: {
    fontSize: '14px',
    fontWeight: '600',
    color: 'var(--text-secondary)',
  },
  linePrice: {
    fontSize: '16px',
    fontWeight: '700',
    minWidth: '70px',
    textAlign: 'right',
  },
};

export default Cart;
