import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { LayoutDashboard, Store, Utensils, ShoppingBag, Users, Trash2, Search } from 'lucide-react';

const AdminUsers = () => {
  const { setLoading, showToast } = useApp();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;

      const response = await axios.get('/api/auth/users', { params });
      if (response.data.success) {
        setUsers(response.data.data);
      }
    } catch (error) {
      showToast('Error loading users list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [search]); // Re-fetch on typing search queries

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this user profile? All order history and cart items associated with this user will remain in system records but the user profile will be permanently deleted.')) {
      return;
    }

    setLoading(true);
    try {
      const response = await axios.delete(`/api/auth/users/${id}`);
      if (response.data.success) {
        showToast('User deleted successfully');
        fetchUsers();
      }
    } catch (error) {
      showToast('Failed to delete user', 'error');
    } finally {
      setLoading(false);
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
          <Link to="/admin/orders" className="admin-menu-item">
            <ShoppingBag size={18} />
            <span>Orders</span>
          </Link>
          <div className="admin-menu-item active">
            <Users size={18} />
            <span>Users</span>
          </div>
        </aside>

        {/* Users Content */}
        <main>
          <div style={styles.headerRow}>
            <h2>Manage Users</h2>
            
            {/* Search Input */}
            <div style={{ position: 'relative', width: '260px' }}>
              <Search size={16} style={styles.searchIcon} />
              <input
                type="text"
                placeholder="Search user name or email..."
                className="form-control"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                style={{ paddingLeft: '38px', paddingRight: '12px', paddingTop: '8px', paddingBottom: '8px', fontSize: '13px' }}
              />
            </div>
          </div>

          <div className="table-responsive" style={{ marginTop: '20px' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>User Name</th>
                  <th>Email</th>
                  <th>Mobile</th>
                  <th>Address</th>
                  <th>Registered On</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.length > 0 ? (
                  users.map((u) => (
                    <tr key={u._id}>
                      <td style={{ fontWeight: 'bold' }}>{u.name}</td>
                      <td>{u.email}</td>
                      <td>{u.mobile}</td>
                      <td style={{ fontSize: '12px', maxWidth: '240px', lineHeight: '1.4' }}>
                        {u.address?.street ? (
                          <span>
                            {u.address.street}, {u.address.city}, {u.address.state} - {u.address.pincode}
                          </span>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontStyle: 'italic' }}>No address listed</span>
                        )}
                      </td>
                      <td>
                        {new Date(u.createdAt).toLocaleDateString(undefined, {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </td>
                      <td>
                        <button
                          className="btn btn-danger btn-icon"
                          onClick={() => handleDelete(u._id)}
                          title="Delete User Account"
                          style={{ color: '#ffffff' }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)' }}>
                      No user accounts found matching your query.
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
  headerRow: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  searchIcon: {
    position: 'absolute',
    left: '12px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
  },
};

export default AdminUsers;
