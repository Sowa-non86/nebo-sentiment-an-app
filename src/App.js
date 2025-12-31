import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import AuraBackground from './components/Layout/AuraBackground';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Pages
import DashboardPage from './pages/DashboardPage';
import JournalPage from './pages/JournalPage';
import ProfilePage from './pages/ProfilePage';
import BadgesPage from './pages/BadgesPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import NeboOnboarding from './components/Onboarding/NeboOnboarding';

const PrivateRoute = ({ children }) => {
  const { currentUser } = useAuth();
  return currentUser ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        <Router>
          <AppContent />
        </Router>
      </ThemeProvider>
    </AuthProvider>
  );
}

function AppContent() {
  const { mood } = useTheme();
  
  return (
    <>
      <AuraBackground mood={mood} />
      <div className="relative z-10">
        <ToastContainer position="top-right" theme="colored" autoClose={3000} />
        <Routes>
          {/* Onboarding Flow */}
          <Route path="/onboarding" element={<NeboOnboarding />} />
          
          {/* Public Routes */}
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          
          {/* Protected Routes */}
          <Route path="/dashboard" element={
            <PrivateRoute>
              <DashboardPage />
            </PrivateRoute>
          } />
          <Route path="/journal" element={
            <PrivateRoute>
              <JournalPage />
            </PrivateRoute>
          } />
          <Route path="/profile" element={
            <PrivateRoute>
              <ProfilePage />
            </PrivateRoute>
          } />
          <Route path="/badges" element={
            <PrivateRoute>
              <BadgesPage />
            </PrivateRoute>
          } />
        </Routes>
      </div>
    </>
  );
}

export default App;