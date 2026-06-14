import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import VegBadge from '../components/VegBadge';
import { LayoutDashboard, Store, Utensils, ShoppingBag, Users, Plus, Edit2, Trash2, X, Upload, Sparkles } from 'lucide-react';

const AdminFoodItems = () => {
  const { setLoading, showToast } = useApp();
  
  const [restaurants, setRestaurants] = useState([]);
  const [foodItems, setFoodItems] = useState([]);
  const [selectedRestId, setSelectedRestId] = useState(''); // Filter foods by restaurant

  // Modal / Form States
  const [modalOpen, setModalOpen] = useState(false);
  const [editId, setEditId] = useState(null);

  const [restaurantId, setRestaurantId] = useState('');
  const [name, setName] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(150);
  const [category, setCategory] = useState('Main Course');
  const [type, setType] = useState('veg');
  const [rating, setRating] = useState(4.0);

  // File Upload / AI Generation States
  const [uploadingFile, setUploadingFile] = useState(false);
  const [generatingDesc, setGeneratingDesc] = useState(false);

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch restaurants for the select options
      const restRes = await axios.get('/api/restaurants');
      if (restRes.data.success) {
        setRestaurants(restRes.data.data);
        if (restRes.data.data.length > 0 && !selectedRestId) {
          setSelectedRestId(restRes.data.data[0]._id);
        }
      }
    } catch (error) {
      showToast('Error loading restaurants', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchFoodItems = async () => {
    if (!selectedRestId) return;
    setLoading(true);
    try {
      const response = await axios.get(`/api/fooditems/restaurant/${selectedRestId}`);
      if (response.data.success) {
        setFoodItems(response.data.data);
      }
    } catch (error) {
      showToast('Failed to load menu items', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    fetchFoodItems();
  }, [selectedRestId]);

  const handleOpenAdd = () => {
    setEditId(null);
    setRestaurantId(selectedRestId || (restaurants[0]?._id || ''));
    setName('');
    setImage('');
    setDescription('');
    setPrice(150);
    setCategory('Main Course');
    setType('veg');
    setRating(4.0);
    setModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditId(item._id);
    setRestaurantId(item.restaurantId);
    setName(item.name);
    setImage(item.image);
    setDescription(item.description);
    setPrice(item.price);
    setCategory(item.category);
    setType(item.type);
    setRating(item.rating);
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
        showToast('Food image uploaded successfully!');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Upload failed';
      showToast(msg, 'error');
    } finally {
      setUploadingFile(false);
    }
  };

  // AI Description Generator Trigger
  const handleGenerateAIDescription = async () => {
    if (!name) {
      showToast('Please enter a food name first to generate a description', 'error');
      return;
    }

    setGeneratingDesc(true);
    try {
      const response = await axios.post('/api/ai/describe', { foodName: name });
      if (response.data.success) {
        setDescription(response.data.description);
        showToast('AI description generated successfully!');
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to generate description';
      showToast(msg, 'error');
    } finally {
      setGeneratingDesc(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!restaurantId || !name || !image || !description || !price || !category) {
      showToast('Please fill out all required details', 'error');
      return;
    }

    const payload = {
      restaurantId,
      name,
      image,
      description,
      price: parseInt(price),
      category,
      type,
      rating: parseFloat(rating),
    };

    setLoading(true);
    try {
      if (editId) {
        // Edit Mode
        const response = await axios.put(`/api/fooditems/${editId}`, payload);
        if (response.data.success) {
          showToast('Menu item updated!');
          fetchFoodItems();
          setModalOpen(false);
        }
      } else {
        // Add Mode
        const response = await axios.post('/api/fooditems', payload);
        if (response.data.success) {
          showToast('Menu item added successfully!');
          // Switch display restaurant to the one we added it to, to see it
          setSelectedRestId(restaurantId);
          fetchFoodItems();
          setModalOpen(false);
        }
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to save menu item';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this food item?')) {
      return;
    }

    setLoading(true);
    try {
      const response = await axios.delete(`/api/fooditems/${id}`);
      if (response.data.success) {
        showToast('Menu item deleted');
        fetchFoodItems();
      }
    } catch (error) {
      showToast('Error deleting item', 'error');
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
          <div className="admin-menu-item active">
            <Utensils size={18} />
            <span>Food Items</span>
          </div>
          <Link to="/admin/orders" className="admin-menu-item">
            <ShoppingBag size={18} />
            <span>Orders</span>
          </Link>
          <Link to="/admin/users" className="admin-menu-item">
            <Users size={18} />
            <span>Users</span>
          </Link>
        </aside>

        {/* Food Items Content */}
        <main>
          <div style={styles.headerRow}>
            <h2>Manage Food Items</h2>
            <button className="btn btn-primary" onClick={handleOpenAdd}>
              <Plus size={16} />
              <span>Add Food Item</span>
            </button>
          </div>

          {/* Restaurant Filter Dropdown */}
          <div className="card" style={{ padding: '16px 20px', marginBottom: '24px', backgroundColor: 'var(--bg-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <label style={{ fontWeight: '700', fontSize: '14px', color: 'var(--text-secondary)' }}>Select Restaurant Menu:</label>
              <select
                value={selectedRestId}
                onChange={(e) => setSelectedRestId(e.target.value)}
                className="filter-select"
                style={{ minWidth: '220px' }}
              >
                <option value="" disabled>Choose a restaurant...</option>
                {restaurants.map(rest => (
                  <option key={rest._id} value={rest._id}>{rest.name}</option>
                ))}
              </select>
            </div>
          </div>

          {/* Food Items Table */}
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Name</th>
                  <th>Category</th>
                  <th>Type</th>
                  <th>Price</th>
                  <th>Rating</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {foodItems.length > 0 ? (
                  foodItems.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <img
                          src={item.image}
                          alt={item.name}
                          style={styles.tableImg}
                          onError={(e) => {
                            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=600&auto=format&fit=crop&q=60';
                          }}
                        />
                      </td>
                      <td style={{ fontWeight: 'bold' }}>{item.name}</td>
                      <td>{item.category}</td>
                      <td>
                        <VegBadge type={item.type} />
                      </td>
                      <td>₹{item.price}</td>
                      <td>★ {item.rating.toFixed(1)}</td>
                      <td>
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button
                            className="btn btn-secondary btn-icon"
                            onClick={() => handleOpenEdit(item)}
                            title="Edit Item"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            className="btn btn-danger btn-icon"
                            onClick={() => handleDelete(item._id)}
                            title="Delete Item"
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
                      No dishes listed in this menu yet. Click Add Food Item to begin.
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
              <h3>{editId ? 'Edit Menu Item' : 'Add New Food Item'}</h3>
              <button className="btn-icon" onClick={() => setModalOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} style={styles.modalForm}>
              <div style={styles.formRow}>
                {/* Choose Restaurant */}
                <div className="form-group" style={{ flex: 1.2 }}>
                  <label>Assign to Restaurant</label>
                  <select
                    value={restaurantId}
                    onChange={(e) => setRestaurantId(e.target.value)}
                    className="form-control"
                    required
                  >
                    <option value="" disabled>Select restaurant</option>
                    {restaurants.map(rest => (
                      <option key={rest._id} value={rest._id}>{rest.name}</option>
                    ))}
                  </select>
                </div>

                {/* Food Name */}
                <div className="form-group" style={{ flex: 1.5 }}>
                  <label>Food Item Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="e.g. Garlic Naan / Chilly Chicken"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
              </div>

              {/* Upload Image Section */}
              <div className="form-group">
                <label>Food Image URL / Upload</label>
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
                      id="food-image-file"
                      onChange={handleFileUpload}
                      style={{ display: 'none' }}
                      accept="image/*"
                    />
                    <label htmlFor="food-image-file" className="btn btn-secondary" style={{ cursor: 'pointer' }}>
                      <Upload size={14} />
                      <span>{uploadingFile ? 'Uploading...' : 'Upload'}</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Description & AI Generator */}
              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label>Food Description</label>
                  <button
                    type="button"
                    onClick={handleGenerateAIDescription}
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '12px', gap: '4px' }}
                    disabled={generatingDesc}
                  >
                    <Sparkles size={12} color="var(--accent-orange)" />
                    <span>{generatingDesc ? 'Generating...' : 'AI Generate Description'}</span>
                  </button>
                </div>
                <textarea
                  rows={4}
                  className="form-control"
                  placeholder="Describe ingredients, taste, seasoning, and texture..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>

              <div style={styles.formRow}>
                {/* Category selection */}
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="form-control"
                    required
                  >
                    <option value="Starter">Starter / Appetizer</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Bread">Bread / Roti</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>

                {/* Veg / Non-veg */}
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Food Type</label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="form-control"
                    required
                  >
                    <option value="veg">Vegetarian</option>
                    <option value="non-veg">Non-Vegetarian</option>
                  </select>
                </div>

                {/* Price */}
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Price (₹)</label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    required
                  />
                </div>

                {/* Initial Rating */}
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Rating (0-5)</label>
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
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }}>
                {editId ? 'Save Changes' : 'Add Menu Item'}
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
    maxWidth: '680px',
    maxHeight: '92vh',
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

export default AdminFoodItems;
