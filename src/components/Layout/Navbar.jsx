import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { Link, useLocation, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { currentUser, logout } = useAuth();
  const { currentTheme } = useTheme(); 
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch {
      console.error("Failed to log out");
    }
  };

  const isActive = (path) => location.pathname === path 
    ? `font-bold ${currentTheme.accent.split(' ')[0]} text-white` 
    : 'hover:bg-black/5';

  return (
    <nav className={`w-full py-4 px-6 flex flex-col md:flex-row justify-between items-center mb-6 rounded-b-2xl border-b transition-all duration-1000 ${currentTheme.glass}`}>
      
      {/* Logo */}
      <div className="flex items-center gap-3 mb-4 md:mb-0">
        <div className={`w-10 h-10 rounded-xl ${currentTheme.accent} flex items-center justify-center text-white font-bold text-lg shadow-lg`}>
          N
        </div>
        <span className={`text-2xl font-bold tracking-tight ${currentTheme.text}`}>
          NEBO
        </span>
      </div>

      {/* Navigation Links */}
      {currentUser && (
        <div className="flex items-center gap-2">
          <Link to="/dashboard" className={`px-4 py-2 rounded-lg text-sm transition-all ${isActive('/dashboard')}`}>
            Chat
          </Link>
          <Link to="/journal" className={`px-4 py-2 rounded-lg text-sm transition-all ${isActive('/journal')}`}>
            Journal
          </Link>
          <Link to="/profile" className={`px-4 py-2 rounded-lg text-sm transition-all ${isActive('/profile')}`}>
            Profile
          </Link>
          
          <div className="h-6 w-px bg-current opacity-20 mx-2"></div>

          <button 
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg text-sm font-semibold opacity-70 hover:opacity-100 hover:bg-red-500 hover:text-white transition-all"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;