import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import RestaurantCard from '../components/RestaurantCard';
import { Search, SlidersHorizontal, Sparkles } from 'lucide-react';

const Home = () => {
  const { setLoading } = useApp();
  const [restaurants, setRestaurants] = useState([]);
  const [search, setSearch] = useState('');
  const [type, setType] = useState(''); // 'veg' or 'non-veg'
  const [rating, setRating] = useState(''); // minimum rating
  const [priceRange, setPriceRange] = useState(''); // 'under-200', '200-500', 'over-500'
  const [sort, setSort] = useState('rating'); // 'rating', 'price', 'deliveryTime'

  const fetchRestaurants = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (type) params.type = type;
      if (rating) params.rating = rating;
      if (priceRange) params.priceRange = priceRange;
      if (sort) params.sort = sort;

      const response = await axios.get('/api/restaurants', { params });
      if (response.data.success) {
        setRestaurants(response.data.data);
      }
    } catch (error) {
      console.error('Error loading restaurants:', error.message);
    } finally {
      setLoading(false);
    }
  };

  // Fetch whenever filters/sorting parameters change
  useEffect(() => {
    fetchRestaurants();
  }, [type, rating, priceRange, sort]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchRestaurants();
  };

  const handleResetFilters = () => {
    setSearch('');
    setType('');
    setRating('');
    setPriceRange('');
    setSort('rating');
  };

  return (
    <div className="container" style={{ paddingBottom: '60px' }}>
      {/* Premium Hero Banner */}
      <div style={styles.hero} className="card">
        <div style={styles.heroContent}>
          <div style={styles.heroBadge}>
            <Sparkles size={16} color="var(--accent-orange)" />
            <span>AI-Driven Personalization</span>
          </div>
          <h1 style={styles.heroTitle}>
            Discover <span className="text-gradient">Flavorful</span> Moments
          </h1>
          <p style={styles.heroSubtitle}>
            Order food from top-rated kitchens or get custom smart food recommendations powered by Groq AI based on your mood.
          </p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="search-filter-section">
        {/* Search Form */}
        <form onSubmit={handleSearchSubmit} className="search-wrapper">
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={20} style={styles.searchIcon} />
            <input
              type="text"
              placeholder="Search by restaurant name, cuisine, or specific dishes..."
              className="form-control"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={styles.searchInput}
            />
          </div>
          <button type="submit" className="btn btn-primary">
            Search
          </button>
        </form>

        {/* Filter Bar */}
        <div className="filter-bar">
          <div className="filters-group">
            <SlidersHorizontal size={16} color="var(--text-secondary)" />
            
            {/* Veg / Non-Veg */}
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="filter-select"
            >
              <option value="">All Food Types</option>
              <option value="veg">Vegetarian</option>
              <option value="non-veg">Non-Vegetarian</option>
            </select>

            {/* Ratings */}
            <select
              value={rating}
              onChange={(e) => setRating(e.target.value)}
              className="filter-select"
            >
              <option value="">All Ratings</option>
              <option value="4.5">★ 4.5 & Above</option>
              <option value="4.0">★ 4.0 & Above</option>
              <option value="3.5">★ 3.5 & Above</option>
            </select>

            {/* Price Ranges */}
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              className="filter-select"
            >
              <option value="">All Budgets</option>
              <option value="under-200">Under ₹200 avg</option>
              <option value="200-500">₹200 - ₹500 avg</option>
              <option value="over-500">Over ₹500 avg</option>
            </select>
          </div>

          {/* Sorting and Reset */}
          <div className="filters-group">
            <span style={{ fontSize: '13px', fontWeight: '600', color: 'var(--text-secondary)' }}>Sort By:</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="filter-select"
            >
              <option value="rating">Rating: High to Low</option>
              <option value="price">Price: Low to High</option>
              <option value="deliveryTime">Delivery Time</option>
            </select>

            <button 
              onClick={handleResetFilters} 
              className="btn btn-secondary" 
              style={{ padding: '8px 12px', fontSize: '13px' }}
            >
              Reset
            </button>
          </div>
        </div>
      </div>

      {/* Restaurant Listing Grid */}
      {restaurants.length > 0 ? (
        <div className="grid-3">
          {restaurants.map((restaurant) => (
            <RestaurantCard key={restaurant._id} restaurant={restaurant} />
          ))}
        </div>
      ) : (
        <div style={styles.noResults} className="card flex-center">
          <h3>No restaurants found matching your criteria.</h3>
          <p style={{ color: 'var(--text-secondary)', marginTop: '8px' }}>
            Try searching for something else or clearing your filters.
          </p>
        </div>
      )}
    </div>
  );
};

const styles = {
  hero: {
    marginTop: '32px',
    background: 'linear-gradient(135deg, rgba(249, 115, 22, 0.08) 0%, rgba(236, 72, 153, 0.08) 50%, rgba(139, 92, 246, 0.08) 100%)',
    border: '1px solid var(--border-color)',
    padding: '48px',
    borderRadius: 'var(--radius-lg)',
    boxShadow: 'var(--shadow-md)',
  },
  heroContent: {
    maxWidth: '640px',
  },
  heroBadge: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '6px',
    backgroundColor: 'rgba(249, 115, 22, 0.12)',
    color: 'var(--accent-orange)',
    padding: '6px 12px',
    borderRadius: 'var(--radius-full)',
    fontSize: '12px',
    fontWeight: '700',
    marginBottom: '20px',
    border: '1.5px solid rgba(249, 115, 22, 0.2)',
  },
  heroTitle: {
    fontSize: '44px',
    fontWeight: '800',
    letterSpacing: '-1px',
    marginBottom: '16px',
    lineHeight: '1.1',
  },
  heroSubtitle: {
    fontSize: '16px',
    color: 'var(--text-secondary)',
    lineHeight: '1.6',
  },
  searchIcon: {
    position: 'absolute',
    left: '16px',
    top: '50%',
    transform: 'translateY(-50%)',
    color: 'var(--text-muted)',
  },
  searchInput: {
    paddingLeft: '48px',
  },
  noResults: {
    padding: '80px 40px',
    textAlign: 'center',
    flexDirection: 'column',
  },
};

export default Home;
