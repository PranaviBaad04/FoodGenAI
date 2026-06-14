import React, { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { useApp } from "../context/AppContext";
import {
  ShoppingCart,
  Sun,
  Moon,
  User,
  LogOut,
  ChevronDown,
  Compass,
  Sparkles,
} from "lucide-react";

const Navbar = () => {
  const { user, cart, theme, toggleTheme, logout } = useApp();

  const navigate = useNavigate();
  const location = useLocation();

  const [dropdownOpen, setDropdownOpen] = useState(false);

  const cartCount =
    cart?.items?.reduce((sum, item) => sum + item.quantity, 0) || 0;

  const isActive = (path) => location.pathname === path;

  const handleLogout = () => {
    logout();
    setDropdownOpen(false);
    navigate("/login");
  };

  // Safe username handling
  const displayName = user?.name
    ? user.name.split(" ")[0]
    : user?.email
      ? user.email.split("@")[0]
      : "Guest";

  return (
    <nav className="navbar-container">
      <div className="container navbar">
        {/* Logo */}
        <Link to="/" className="logo">
          <span className="text-gradient">Food GenAI</span>
          <Sparkles size={20} color="var(--accent-pink)" />
        </Link>

        {/* Navigation */}
        <ul className="nav-links">
          <li>
            <Link
              to="/"
              className={`nav-item ${isActive("/") ? "active" : ""}`}
            >
              <Compass size={18} />
              <span>Explore</span>
            </Link>
          </li>

          {user && user.role !== "admin" && (
            <li>
              <Link
                to="/recommendations"
                className={`nav-item ${isActive("/recommendations") ? "active" : ""
                  }`}
              >
                <Sparkles size={18} />
                <span>AI Recommend</span>
              </Link>
            </li>
          )}
        </ul>

        {/* Right Side Actions */}
        <div className="nav-actions">
          {/* Theme Toggle */}
          <button
            className="btn-icon"
            onClick={toggleTheme}
            title="Toggle Theme"
          >
            {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
          </button>

          {/* Cart */}
          {(!user || user.role === "user") && (
            <Link to="/cart" style={styles.cartLink}>
              <ShoppingCart size={20} />

              {cartCount > 0 && (
                <span style={styles.cartBadge}>{cartCount}</span>
              )}
            </Link>
          )}

          {/* User Dropdown */}
          {user ? (
            <div style={styles.profileWrapper}>
              <button
                className="btn btn-secondary"
                style={styles.profileBtn}
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <User size={16} />

                <span style={styles.username}>{displayName}</span>

                <ChevronDown size={14} />
              </button>

              {dropdownOpen && (
                <>
                  <div
                    style={styles.dropdownBackdrop}
                    onClick={() => setDropdownOpen(false)}
                  />

                  <div style={styles.dropdownMenu}>
                    {user.role === "admin" ? (
                      <>
                        <Link
                          to="/admin"
                          style={styles.dropdownItem}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Dashboard
                        </Link>

                        <Link
                          to="/admin/restaurants"
                          style={styles.dropdownItem}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Restaurants
                        </Link>

                        <Link
                          to="/admin/fooditems"
                          style={styles.dropdownItem}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Food Items
                        </Link>

                        <Link
                          to="/admin/orders"
                          style={styles.dropdownItem}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Orders
                        </Link>

                        <Link
                          to="/admin/users"
                          style={styles.dropdownItem}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Users
                        </Link>
                      </>
                    ) : (
                      <>
                        <Link
                          to="/profile"
                          style={styles.dropdownItem}
                          onClick={() => setDropdownOpen(false)}
                        >
                          My Profile
                        </Link>

                        <Link
                          to="/orders"
                          style={styles.dropdownItem}
                          onClick={() => setDropdownOpen(false)}
                        >
                          Order History
                        </Link>
                      </>
                    )}

                    <button
                      onClick={handleLogout}
                      style={{
                        ...styles.dropdownItem,
                        ...styles.logoutBtn,
                      }}
                    >
                      <LogOut size={16} />
                      Logout
                    </button>
                  </div>
                </>
              )}
            </div>
          ) : (
            <Link to="/login" className="btn btn-primary">
              Login
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

const styles = {
  cartLink: {
    position: "relative",
    display: "inline-flex",
    alignItems: "center",
    padding: "8px",
  },

  cartBadge: {
    position: "absolute",
    top: "-5px",
    right: "-5px",
    backgroundColor: "red",
    color: "white",
    borderRadius: "50%",
    width: "18px",
    height: "18px",
    fontSize: "10px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },

  profileWrapper: {
    position: "relative",
  },

  profileBtn: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
  },

  username: {
    maxWidth: "100px",
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap",
  },

  dropdownBackdrop: {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    zIndex: 999,
  },

  dropdownMenu: {
    position: "absolute",
    top: "110%",
    right: 0,
    width: "220px",
    background: "#fff",
    border: "1px solid #ddd",
    borderRadius: "8px",
    zIndex: 1000,
    display: "flex",
    flexDirection: "column",
    padding: "8px",
  },

  dropdownItem: {
    padding: "10px",
    textDecoration: "none",
    color: "#333",
    border: "none",
    background: "transparent",
    textAlign: "left",
    cursor: "pointer",
  },

  logoutBtn: {
    color: "red",
  },
};

export default Navbar;