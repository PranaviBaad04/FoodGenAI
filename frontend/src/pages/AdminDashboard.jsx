import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { LayoutDashboard, Store, Utensils, ShoppingBag, Users, DollarSign, BarChart3, TrendingUp, Sparkles } from 'lucide-react';

const AdminDashboard = () => {
  const { setLoading, showToast } = useApp();
  const navigate = useNavigate();

  const [stats, setStats] = useState({
    totalUsers: 0,
    totalRestaurants: 0,
    totalFoodItems: 0,
    totalOrders: 0,
    totalRevenue: 0,
  });

  const [charts, setCharts] = useState({
    monthly: [],
    topRestaurants: [],
  });

  const fetchStats = async () => {
    setLoading(true);
    try {
      const response = await axios.get('/api/orders/admin/stats');
      if (response.data.success) {
        setStats(response.data.stats);
        setCharts(response.data.charts);
      }
    } catch (error) {
      console.error('Error fetching admin dashboard statistics:', error.message);
      showToast('Error loading dashboard statistics', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  return (
    <div className="container" style={{ paddingBottom: '80px' }}>
      <h1 style={{ marginTop: '32px', fontSize: '28px', fontWeight: '800' }}>Admin Control Center</h1>
      <p style={{ color: 'var(--text-secondary)' }}>Manage platform databases and view analytics summaries</p>

      <div className="admin-grid">
        {/* Sidebar Nav */}
        <aside className="admin-sidebar">
          <div className="admin-menu-item active">
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </div>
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
          <Link to="/admin/users" className="admin-menu-item">
            <Users size={18} />
            <span>Users</span>
          </Link>
        </aside>

        {/* Dashboard Content */}
        <main>
          {/* Stats Cards Row */}
          <div className="stats-card-grid">
            <div className="stat-card">
              <Users size={24} color="var(--accent-purple)" style={{ margin: '0 auto' }} />
              <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '8px', fontWeight: '600' }}>Total Users</div>
              <div className="stat-val text-gradient">{stats.totalUsers}</div>
            </div>

            <div className="stat-card">
              <Store size={24} color="var(--accent-orange)" style={{ margin: '0 auto' }} />
              <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '8px', fontWeight: '600' }}>Restaurants</div>
              <div className="stat-val text-gradient">{stats.totalRestaurants}</div>
            </div>

            <div className="stat-card">
              <Utensils size={24} color="var(--accent-pink)" style={{ margin: '0 auto' }} />
              <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '8px', fontWeight: '600' }}>Food Items</div>
              <div className="stat-val text-gradient">{stats.totalFoodItems}</div>
            </div>

            <div className="stat-card">
              <ShoppingBag size={24} color="var(--accent-green)" style={{ margin: '0 auto' }} />
              <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '8px', fontWeight: '600' }}>Total Orders</div>
              <div className="stat-val text-gradient">{stats.totalOrders}</div>
            </div>

            <div className="stat-card" style={{ gridColumn: 'span 2' }}>
              <DollarSign size={24} color="var(--accent-orange)" style={{ margin: '0 auto' }} />
              <div style={{ color: 'var(--text-secondary)', fontSize: '13px', marginTop: '8px', fontWeight: '600' }}>Total Revenue</div>
              <div className="stat-val" style={{ color: 'var(--accent-green)' }}>₹{stats.totalRevenue}</div>
            </div>
          </div>

          {/* SVG Charts section */}
          <div className="grid-2" style={{ marginTop: '32px' }}>
            {/* Chart 1: Revenue & Orders Bar Chart */}
            <div className="card">
              <h3 style={{ fontSize: '16px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <TrendingUp size={18} color="var(--accent-orange)" />
                <span>Monthly Orders & Revenue Analysis</span>
              </h3>

              {charts.monthly.length > 0 ? (
                <div style={styles.chartWrapper}>
                  {/* We draw a beautiful responsive CSS grid-based SVG Bar Chart */}
                  <svg viewBox="0 0 400 220" width="100%" height="220" style={{ overflow: 'visible' }}>
                    {/* Grid Lines */}
                    <line x1="40" y1="20" x2="380" y2="20" stroke="var(--border-color)" strokeDasharray="4" />
                    <line x1="40" y1="70" x2="380" y2="70" stroke="var(--border-color)" strokeDasharray="4" />
                    <line x1="40" y1="120" x2="380" y2="120" stroke="var(--border-color)" strokeDasharray="4" />
                    <line x1="40" y1="170" x2="380" y2="170" stroke="var(--border-color)" strokeDasharray="4" />

                    {/* Chart Bars */}
                    {charts.monthly.map((monthData, idx) => {
                      const maxVal = Math.max(...charts.monthly.map(m => m.revenue)) || 1000;
                      const height = maxVal > 0 ? (monthData.revenue / maxVal) * 130 : 0;
                      const y = 170 - height;
                      const x = 70 + idx * 60;

                      return (
                        <g key={idx}>
                          {/* Revenue Bar */}
                          <rect
                            x={x}
                            y={y}
                            width="24"
                            height={height}
                            fill="url(#accentGradient)"
                            rx="4"
                            style={{ transition: 'all 0.5s' }}
                          />
                          {/* Label values */}
                          <text x={x + 12} y={y - 8} fontSize="10" fontWeight="bold" fill="var(--text-primary)" textAnchor="middle">
                            ₹{monthData.revenue}
                          </text>
                          {/* X Axis Label */}
                          <text x={x + 12} y="192" fontSize="11" fill="var(--text-secondary)" textAnchor="middle" fontWeight="500">
                            {monthData.month.split(' ')[0]}
                          </text>
                          {/* Orders badge */}
                          <text x={x + 12} y="208" fontSize="10" fill="var(--text-muted)" textAnchor="middle">
                            {monthData.orders} ords
                          </text>
                        </g>
                      );
                    })}

                    {/* Gradients definitions for SVG */}
                    <defs>
                      <linearGradient id="accentGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--accent-orange)" />
                        <stop offset="100%" stopColor="var(--accent-pink)" />
                      </linearGradient>
                    </defs>
                  </svg>
                </div>
              ) : (
                <div style={styles.chartFallback}>No monthly statistics data loaded yet.</div>
              )}
            </div>

            {/* Chart 2: Top Selling Restaurants */}
            <div className="card">
              <h3 style={{ fontSize: '16px', marginBottom: '24px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <BarChart3 size={18} color="var(--accent-purple)" />
                <span>Top Performing Restaurants (Orders)</span>
              </h3>

              {charts.topRestaurants.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {charts.topRestaurants.map((rest, idx) => {
                    const maxOrders = Math.max(...charts.topRestaurants.map(r => r.orders)) || 1;
                    const percentage = (rest.orders / maxOrders) * 100;
                    return (
                      <div key={idx} style={styles.progressRow}>
                        <div style={styles.progressInfo}>
                          <span style={styles.progressName}>{rest.name}</span>
                          <span style={styles.progressVal}>{rest.orders} orders</span>
                        </div>
                        <div style={styles.progressBarBg}>
                          <div 
                            style={{ 
                              ...styles.progressBarFill, 
                              width: `${percentage}%`,
                              background: idx % 2 === 0 ? 'var(--gradient-primary)' : 'linear-gradient(135deg, var(--accent-purple) 0%, var(--accent-pink) 100%)'
                            }} 
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div style={styles.chartFallback}>No restaurant sales figures available yet.</div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

const styles = {
  chartWrapper: {
    padding: '10px 0',
  },
  chartFallback: {
    height: '180px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'var(--text-secondary)',
    fontSize: '14px',
  },
  progressRow: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  progressInfo: {
    display: 'flex',
    justifyContent: 'space-between',
    fontSize: '13px',
    fontWeight: '600',
  },
  progressName: {
    color: 'var(--text-primary)',
  },
  progressVal: {
    color: 'var(--text-secondary)',
  },
  progressBarBg: {
    height: '10px',
    backgroundColor: 'var(--bg-tertiary)',
    borderRadius: 'var(--radius-full)',
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 'var(--radius-full)',
    transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
  },
};

export default AdminDashboard;
