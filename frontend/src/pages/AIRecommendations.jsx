import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { Sparkles, History, DollarSign, Smile, Utensils, Award, BookOpen } from 'lucide-react';

const AIRecommendations = () => {
  const { setLoading, showToast } = useApp();
  const [mood, setMood] = useState('Happy');
  const [budget, setBudget] = useState(300);
  const [foodType, setFoodType] = useState('Main Course');
  const [preference, setPreference] = useState('Veg');
  const [cuisine, setCuisine] = useState('North Indian');

  const [recommendation, setRecommendation] = useState('');
  const [history, setHistory] = useState([]);

  const fetchHistory = async () => {
    try {
      const response = await axios.get('/api/ai/recommend/history');
      if (response.data.success) {
        setHistory(response.data.data);
      }
    } catch (err) {
      console.error('Error fetching history:', err.message);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setRecommendation('');

    try {
      const response = await axios.post('/api/ai/recommend', {
        mood,
        budget,
        foodType,
        preference,
        cuisine,
      });

      if (response.data.success) {
        setRecommendation(response.data.recommendation);
        showToast('AI recommendation generated!');
        fetchHistory(); // Refresh history
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to generate recommendation';
      showToast(msg, 'error');
    } finally {
      setLoading(false);
    }
  };

  const selectHistoryItem = (item) => {
    setMood(item.mood);
    setBudget(item.budget);
    setFoodType(item.foodType);
    setPreference(item.preference);
    setCuisine(item.cuisine);
    setRecommendation(item.recommendation);
  };

  return (
    <div className="container" style={{ paddingBottom: '80px' }}>
      <h1 style={{ marginTop: '32px', fontSize: '28px', fontWeight: '800', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Sparkles size={28} fill="var(--accent-orange)" color="var(--accent-orange)" />
        <span className="text-gradient">Smart AI Food Recommendations</span>
      </h1>
      <p style={{ color: 'var(--text-secondary)', marginBottom: '32px' }}>
        Tell us how you feel and your preferences, and our Groq-powered assistant will suggest the perfect meal.
      </p>

      <div style={styles.grid}>
        {/* Left Side: Form */}
        <div style={{ flex: '1.2 1 450px' }}>
          <div className="card">
            <h2 style={{ fontSize: '18px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Smile size={18} color="var(--accent-orange)" />
              <span>Personalize Preferences</span>
            </h2>

            <form onSubmit={handleSubmit}>
              {/* Mood Select */}
              <div className="form-group">
                <label>What is your current mood?</label>
                <div style={styles.badgeRow}>
                  {['Happy 😃', 'Sad 😔', 'Tired 😴', 'Excited 🤩', 'Working Late 👨‍💻'].map((item) => {
                    const val = item.split(' ')[0];
                    const active = mood.startsWith(val);
                    return (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setMood(val)}
                        style={active ? styles.badgeActive : styles.badgeInactive}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Preference Veg/Non-veg */}
              <div style={styles.row}>
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Food Preference</label>
                  <select
                    value={preference}
                    onChange={(e) => setPreference(e.target.value)}
                    className="form-control"
                  >
                    <option value="Veg">Vegetarian Only</option>
                    <option value="Non-Veg">Vegetarian & Non-Vegetarian</option>
                  </select>
                </div>

                <div className="form-group" style={{ flex: 1 }}>
                  <label>Food Category</label>
                  <select
                    value={foodType}
                    onChange={(e) => setFoodType(e.target.value)}
                    className="form-control"
                  >
                    <option value="Starter">Starter / Appetizer</option>
                    <option value="Main Course">Main Course</option>
                    <option value="Dessert">Dessert</option>
                    <option value="Beverages">Beverages</option>
                  </select>
                </div>
              </div>

              <div style={styles.row}>
                {/* Budget Slider */}
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Max Budget: ₹{budget}</label>
                  <input
                    type="range"
                    min="100"
                    max="1000"
                    step="50"
                    value={budget}
                    onChange={(e) => setBudget(parseInt(e.target.value))}
                    style={styles.slider}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--text-secondary)' }}>
                    <span>₹100</span>
                    <span>₹500</span>
                    <span>₹1000</span>
                  </div>
                </div>

                {/* Cuisine Type */}
                <div className="form-group" style={{ flex: 1 }}>
                  <label>Cuisine Preference</label>
                  <select
                    value={cuisine}
                    onChange={(e) => setCuisine(e.target.value)}
                    className="form-control"
                  >
                    <option value="North Indian">North Indian</option>
                    <option value="South Indian">South Indian</option>
                    <option value="Chinese">Chinese</option>
                    <option value="Italian">Italian</option>
                    <option value="Continental">Continental</option>
                    <option value="Desserts">Desserts / Sweet</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: '16px' }}>
                <Sparkles size={16} />
                <span>Get AI Recommendation</span>
              </button>
            </form>
          </div>

          {/* AI Recommendation Result Panel */}
          {recommendation && (
            <div className="recommendation-result">
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', color: 'var(--accent-orange)' }}>
                <Sparkles size={22} fill="var(--accent-orange)" />
                <h3 style={{ fontSize: '20px', fontWeight: '800' }}>AI Suggestion</h3>
              </div>
              <p style={{ whiteSpace: 'pre-line', fontSize: '15px', lineHeight: '1.7', color: 'var(--text-primary)' }}>
                {recommendation}
              </p>
            </div>
          )}
        </div>

        {/* Right Side: History Log */}
        <div style={{ flex: '0.8 1 350px' }}>
          <div className="card" style={{ height: '100%', maxHeight: '600px', display: 'flex', flexDirection: 'column' }}>
            <h2 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-primary)' }}>
              <History size={18} color="var(--accent-purple)" />
              <span>Recommendation History</span>
            </h2>

            {history.length > 0 ? (
              <div style={styles.historyList}>
                {history.map((item) => (
                  <div
                    key={item._id}
                    onClick={() => selectHistoryItem(item)}
                    style={styles.historyCard}
                    className="card"
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: '600', color: 'var(--accent-orange)' }}>
                      <span>{item.mood} Mood</span>
                      <span>₹{item.budget} budget</span>
                    </div>
                    <p style={styles.historySummary}>
                      {item.recommendation.split('\n')[0].replace('1. Recommended Food: ', '') || 'Suggestion'}
                    </p>
                    <span style={styles.historyDate}>
                      {new Date(item.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flex: 1, padding: '32px', textAlign: 'center' }}>
                <BookOpen size={32} color="var(--text-muted)" style={{ marginBottom: '12px' }} />
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)' }}>No previous recommendation history found.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const styles = {
  grid: {
    display: 'flex',
    gap: '32px',
    flexWrap: 'wrap',
  },
  row: {
    display: 'flex',
    gap: '16px',
    flexWrap: 'wrap',
  },
  badgeRow: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    marginTop: '6px',
  },
  badgeActive: {
    padding: '8px 14px',
    borderRadius: 'var(--radius-full)',
    border: '1.5px solid var(--accent-orange)',
    backgroundColor: 'rgba(249, 115, 22, 0.12)',
    color: 'var(--accent-orange)',
    fontSize: '13px',
    fontWeight: '700',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  badgeInactive: {
    padding: '8px 14px',
    borderRadius: 'var(--radius-full)',
    border: '1.5px solid var(--border-color)',
    backgroundColor: 'var(--bg-secondary)',
    color: 'var(--text-secondary)',
    fontSize: '13px',
    fontWeight: '500',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  slider: {
    width: '100%',
    cursor: 'pointer',
    accentColor: 'var(--accent-orange)',
    marginTop: '8px',
  },
  historyList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    overflowY: 'auto',
    flex: 1,
  },
  historyCard: {
    padding: '12px 16px',
    backgroundColor: 'var(--bg-tertiary)',
    border: '1px solid var(--border-color)',
    cursor: 'pointer',
    transition: 'all 0.2s',
    marginBottom: '4px',
  },
  historySummary: {
    fontSize: '13px',
    fontWeight: '700',
    color: 'var(--text-primary)',
    marginTop: '6px',
    whiteSpace: 'nowrap',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
  },
  historyDate: {
    fontSize: '10px',
    color: 'var(--text-muted)',
    display: 'block',
    marginTop: '4px',
    textAlign: 'right',
  },
};

export default AIRecommendations;
