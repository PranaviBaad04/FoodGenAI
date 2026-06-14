import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { LayoutDashboard, Store, Utensils, ShoppingBag, Users, Clock, ShieldAlert, CheckSquare } from 'lucide-react';

const AdminOrders = () => {
  const { setLoading, showToast } = useApp();
  const [orders, setOrders] = useState([]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/orders');
      if (response.data.success) {
        setOrders(response.data.data);
      }
    } catch (error) {
      showToast('Error loading orders list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleStatusChange = async (orderId, newStatus) => {
    setLoading(true);
    try {
      const response = await axios.put(`/api/orders/${orderId}/status`, { status: newStatus });
      if (response.data.success) {
        showToast('Order status updated successfully');
        
        // Update local state directly
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order._id === orderId ? { ...order, status: newStatus } : order
          )
        );
      }
    } catch (error) {
      showToast('Failed to update status', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'Pending':
        return 'badge-rating';
      case 'Preparing':
        return 'badge-veg';
      case 'Out For Delivery':
        return 'badge-nonveg';
      case 'Delivered':
        return 'badge-veg';
      default:
        return '';
    }
  };

  return (
    <div className="container" style={{ paddingBottom: '80px' }}>
      <h1 style={{ marginTop: '32px', fontSize: '28px', fontWeight: '800' }}>Admin Control Center</h1>
      <p style={{ color: 'var(--text-secondary)' }}>Manage restaurant entries and food menus</p>

      <div className="admin-grid">
        {/* Sidebar Nav */}
        <aside className="admin-sidebar">
          <Link to="/admin" className="admin-menu-item">
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </Link>
          <Link to="/admin/restaurants" className="admin-menu-item">
            <Store size={18} />
            <span>Restaurants</span>
          </Link>
          <Link to="/admin/fooditems" className="admin-menu-item">
            <Utensils size={18} />
            <span>Food Items</span>
          </Link>
          <div className="admin-menu-item active">
            <ShoppingBag size={18} />
            <span>Orders</span>
          </div>
          <Link to="/admin/users" className="admin-menu-item">
            <Users size={18} />
            <span>Users</span>
          </Link>
        </aside>

        {/* Orders Content */}
        <main>
          <h2>Manage Orders</h2>

          <div className="table-responsive" style={{ marginTop: '20px' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Customer</th>
                  <th>Dishes Ordered</th>
                  <th>Amount</th>
                  <th>Address</th>
                  <th>Status</th>
                  <th>Update Status</th>
                </tr>
              </thead>
              <tbody>
                {orders.length > 0 ? (
                  orders.map((order) => (
                    <tr key={order._id}>
                      <td style={{ fontWeight: 'bold' }}>
                        #{order._id.substring(order._id.length - 8).toUpperCase()}
                      </td>
                      <td>
                        <div style={{ fontWeight: '600' }}>{order.userId?.name || 'Customer'}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{order.userId?.email}</div>
                        <div style={{ fontSize: '11px', color: 'var(--text-secondary)' }}>{order.userId?.mobile}</div>
                      </td>
                      <td>
                        <div style={styles.orderedItems}>
                          {order.items.map((item, idx) => (
                            <div key={idx} style={{ fontSize: '13px' }}>
                              • {item.name} <strong style={{ color: 'var(--accent-orange)' }}>x{item.quantity}</strong>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td style={{ fontWeight: '700', color: 'var(--text-primary)' }}>
                        ₹{order.totalAmount}
                      </td>
                      <td style={{ fontSize: '12px', maxWidth: '200px', lineHeight: '1.4' }}>
                        <strong>{order.address.fullName}</strong> ({order.address.mobile})<br />
                        {order.address.street}, {order.address.city}, {order.address.state} - {order.address.pincode}
                      </td>
                      <td>
                        <span className={`badge ${getStatusClass(order.status)}`} style={{ fontSize: '12px' }}>
                          {order.status}
                        </span>
                      </td>
                      <td>
                        <select
                          value={order.status}
                          onChange={(e) => handleStatusChange(order._id, e.target.value)}
                          className="filter-select"
                          style={{ padding: '6px 10px', fontSize: '13px' }}
                        >
                          <option value="Pending">Pending</option>
                          <option value="Preparing">Preparing</option>
                          <option value="Out For Delivery">Out For Delivery</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)' }}>
                      No orders placed on the platform yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
};

const styles = {
  orderedItems: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px',
  },
};

export default AdminOrders;
