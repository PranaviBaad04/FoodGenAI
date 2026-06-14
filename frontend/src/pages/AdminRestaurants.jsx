import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { LayoutDashboard, Store, Utensils, ShoppingBag, Users, Plus, Edit2, Trash2, X, Upload } from 'lucide-react';

const AdminRestaurants = () => {
  const { setLoading, showToast } = useApp();
  const [restaurants, setRestaurants] = useState([]);
  
  // Modal / Form States
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null); // If editing, set restaurant ID

  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [address, setAddress] = useState('');
  const [cuisine, setCuisine] = useState('');
  const [rating, setRating] = useState(4.0);
  const [deliveryCharge, setDeliveryCharge] = useState(30);
  const [deliveryTime, setDeliveryTime] = useState(30);

  // File Upload State
  const [uploadingFile, setUploadingFile] = useState(false);

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/restaurants');
      if (response.data.success) {
        setRestaurants(response.data.data);
      }
    } catch (error) {
      showToast('Failed to load restaurants list', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const handleOpenAdd = () => {
    setEditId(null);
    setName('');
    setImage('');
    setAddress('');
    setCuisine('');
    setRating(4.0);
    setDeliveryCharge(30);
    setDeliveryTime(30);
    setModalOpen(true);
  };

  const handleOpenEdit = (rest) => {
    setEditId(rest._id);
    setName(rest.name);
    setImage(rest.image);
    setAddress(rest.address);
    setCuisine(rest.cuisine);
    setRating(rest.rating);
    setDeliveryCharge(rest.deliveryCharge);
    setDeliveryTime(rest.deliveryTime);
    setModalOpen(true);
  };

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('image', file);

    setUploadingFile(true);
    try {
      const response = await axios.post('/api/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (response.data.success) {
        setImage(response.data.url);
        showToast('Image uploaded successfully!');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Upload failed';
      showToast(msg, 'error');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!name || !image || !address || !cuisine) {
      showToast('Please fill all required fields', 'error');
      return;
    }

    const payload = {
      name,
      image,
      address,
      cuisine,
      rating: parseFloat(rating),
      deliveryCharge: parseInt(deliveryCharge),
      deliveryTime: parseInt(deliveryTime),
    };

    setLoading(true);
    try {
      if (editId) {
        // Edit Mode
        const response = await axios.put(`/api/restaurants/${editId}`, payload);
        if (response.data.success) {
          showToast('Restaurant updated successfully!');
          fetchRestaurants();
          setModalOpen(false);
        }
      } else {
        // Add Mode
        const response = await axios.post('/api/restaurants', payload);
        if (response.data.success) {
          showToast('Restaurant added successfully!');
          fetchRestaurants();
          setModalOpen(false);
        }
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to save restaurant details';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this restaurant and all its menus? This action is irreversible.')) {
      return;
    }

    setLoading(true);
    try {
      const response = await axios.delete(`/api/restaurants/${id}`);
      if (response.data.success) {
        showToast('Restaurant deleted successfully');
        fetchRestaurants();
      }
    } catch (error) {
      showToast('Error deleting restaurant', 'error');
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
          <div className="admin-menu-item active">
            <Store size={18} />
            <span>Restaurants</span>
          </div>
          <Link to="/admin/fooditems" className="admin-menu-item">
            <Utensils size={18} />
            <span>Food Items</span>
          </Link>
          <Link to="/admin/orders" className="admin-menu-item">
            <ShoppingBag size={18} />
            <span>Orders</span>
          </Link>
          <Link to="/admin/users" className="admin-menu-item">
            <Users size={18} />
            <span>Users</span>
          </Link>
        </aside>

        {/* Restaurants Content */}
        <main>
          <div style={styles.headerRow}>
            <h2>Manage Restaurants</h2>
            <button className="btn btn-primary" onClick={handleOpenAdd}>
              <Plus size={16} />
              <span>Add Restaurant</span>
            </button>
          </div>

          <div className="table-responsive" style={{ marginTop: '20px' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Cuisine</th>
                  <th>Rating</th>
                  <th>Delivery Fee</th>
                  <th>Delivery Time</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {restaurants.length > 0 ? (
                  restaurants.map((rest) => (
                    <tr key={rest._id}>
                      <td>
                        <img
                          src={rest.image}
                          alt={rest.name}
                          style={styles.tableImg}
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=60';
                          }}
                        />
                      </td>
                      <td style={{ fontWeight: 'bold' }}>{rest.name}</td>
                      <td>{rest.cuisine}</td>
                      <td>★ {rest.rating.toFixed(1)}</td>
                      <td>₹{rest.deliveryCharge}</td>
                      <td>{rest.deliveryTime} mins</td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            className="btn btn-secondary btn-icon"
                            onClick={() => handleOpenEdit(rest)}
                            title="Edit Restaurant"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            className="btn btn-danger btn-icon"
                            onClick={() => handleDelete(rest._id)}
                            title="Delete Restaurant"
                            style={{ color: '#ffffff' }}
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" style={{ textAlign: 'center', padding: '24px', color: 'var(--text-secondary)' }}>
                      No restaurants found in database. Click Add Restaurant to create one.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </main>
      </div>

      {/* Modal Popup */}
      {modalOpen && (
        <div style={styles.modalOverlay}>
          <div style={styles.modalContent} className="card">
            <div style={styles.modalHeader}>
              <h3>{editId ? 'Edit Restaurant Details' : 'Add New Restaurant'}</h3>
              <button className="btn-icon" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={styles.modalForm}>
              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Restaurant Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Spice Villa"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Cuisine Type</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. North Indian, Tandoori"
                    value={cuisine}
                    onChange={(e) => setCuisine(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Restaurant Address</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. 12, Indiranagar, Bangalore"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  required
                />
              </div>

              {/* Upload Image Section */}
              <div className="form-group">
                <label>Restaurant Image URL / Upload</label>
                <div style={{ display: 'flex', gap: '12px' }}>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Image URL https://..."
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    required
                  />
                  <div style={styles.fileInputWrapper}>
                    <input
                      type="file"
                      id="rest-image-file"
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                      accept="image/*"
                    />
                    <label htmlFor="rest-image-file" className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                      <Upload size={14} />
                      <span>{uploadingFile ? 'Uploading...' : 'Upload'}</span>
                    </label>
                  </div>
                </div>
              </div>

              <div style={styles.formRow}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Initial Rating (0-5)</label>
                  <input
                    type="number"
                    min="0"
                    max="5"
                    step="0.1"
                    className="form-control"
                    value={rating}
                    onChange={(e) => setRating(e.target.value)}
                  />
                </div>
                
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Delivery Fee (₹)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={deliveryCharge}
                    onChange={(e) => setDeliveryCharge(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label>Delivery Duration (mins)</label>
                  <input
                    type="number"
                    className="form-control"
                    value={deliveryTime}
                    onChange={(e) => setDeliveryTime(e.target.value)}
                  />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }}>
                {editId ? 'Save Changes' : 'Create Restaurant'}
              </button>
            </form>
          </div>
        </div>
      )}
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
  tableImg: {
    width: '48px',
    height: '48px',
    borderRadius: 'var(--radius-sm)',
    objectFit: 'cover',
  },
  modalOverlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    width: '100vw',
    height: '100vh',
    backgroundColor: 'rgba(11, 15, 25, 0.75)',
    backdropFilter: 'blur(5px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1500,
  },
  modalContent: {
    width: '100%',
    maxWidth: '650px',
    maxHeight: '90vh',
    overflowY: 'auto',
    backgroundColor: 'var(--bg-secondary)',
    border: '1px solid var(--border-color)',
    padding: '32px',
  },
  modalHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottom: '1px solid var(--border-color)',
    paddingBottom: '16px',
    marginBottom: '20px',
  },
  modalForm: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  formRow: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
  },
  fileInputWrapper: {
    display: 'flex',
    alignItems: 'center',
  },
};

export default AdminRestaurants;
