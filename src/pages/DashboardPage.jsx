import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import ChatBox from '../components/Chat/ChatBox';
import SessionSidebar from '../components/Chat/SessionSidebar';
import NeboAvatar from '../components/Avatar/NeboAvatar';
import { useTheme } from '../context/ThemeContext';
import { MessageCircle, BookOpen, User, LogOut, X, History } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const DashboardPage = () => {
  const { mood } = useTheme();
  const [showNav, setShowNav] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const [, setSelectedSession] = useState(null);
  const navigate = useNavigate();
  const { signOut } = useAuth();

  const handleSignOut = async () => {
    try {
      await signOut();
      navigate('/login');
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Right Edge Navigation Indicator */}
      <div className="fixed right-0 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-2 mr-2">
        <motion.div
          animate={{ x: [0, -4, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="w-1 h-12 bg-gradient-to-b from-orange-500 to-amber-400 rounded-full opacity-50 hover:opacity-100 transition-opacity"
        />
        <motion.div
          animate={{ x: [0, -4, 0] }}
          transition={{ duration: 2, repeat: Infinity, delay: 0.2 }}
          className="w-1 h-8 bg-gradient-to-b from-orange-500 to-amber-400 rounded-full opacity-30 hover:opacity-100 transition-opacity"
        />
      </div>

      {/* Session Sidebar */}
      <SessionSidebar 
        isOpen={showSidebar} 
        onClose={() => setShowSidebar(false)}
        onSelectSession={setSelectedSession}
      />
      {/* Hover Trigger Zone for Right Nav */}
      <div 
        className="fixed right-0 top-0 h-full w-16 z-40"
        onMouseEnter={() => setShowNav(true)}
      />

      {/* Right Side Navigation */}
      <AnimatePresence>
        {showNav && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowNav(false)}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40"
            />

            {/* Nav Panel */}
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              onMouseLeave={() => setShowNav(false)}
              className="fixed right-0 top-0 h-full w-80 backdrop-blur-xl bg-white/10 border-l border-white/20 shadow-2xl z-50"
            >
              <div className="p-6 h-full flex flex-col">
                {/* Close Button */}
                <button
                  onClick={() => setShowNav(false)}
                  className="absolute top-6 right-6 w-10 h-10 rounded-full backdrop-blur-sm bg-white/10 hover:bg-white/20 border border-white/20 flex items-center justify-center transition-all"
                >
                  <X className="w-5 h-5 text-white" />
                </button>

                <h2 className="text-2xl font-bold text-white mb-8">Navigation</h2>

                {/* Nav Items */}
                <div className="space-y-3 flex-1">
                  <motion.button
                    whileHover={{ scale: 1.03, x: 4 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => { navigate('/dashboard'); setShowNav(false); }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl backdrop-blur-sm bg-orange-500/20 border border-orange-400/30 text-white font-semibold transition-all"
                  >
                    <MessageCircle className="w-5 h-5" />
                    Chat
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.03, x: 4 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => { navigate('/journal'); setShowNav(false); }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl backdrop-blur-sm bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all"
                  >
                    <BookOpen className="w-5 h-5" />
                    Journal
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.03, x: 4 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => { navigate('/profile'); setShowNav(false); }}
                    className="w-full flex items-center gap-4 p-4 rounded-xl backdrop-blur-sm bg-white/10 hover:bg-white/20 border border-white/20 text-white font-semibold transition-all"
                  >
                    <User className="w-5 h-5" />
                    Profile
                  </motion.button>
                </div>

                {/* Sign Out */}
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSignOut}
                  className="w-full flex items-center justify-center gap-3 p-4 rounded-xl backdrop-blur-sm bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/30 text-white font-semibold transition-all"
                >
                  <LogOut className="w-5 h-5" />
                  Sign Out
                </motion.button>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <div className="relative z-10 h-screen flex flex-col">
        {/* Top Logo & Session Button */}
        <div className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-400 rounded-full flex items-center justify-center">
              <span className="text-white font-black text-xl">N</span>
            </div>
            <span className="text-white text-2xl font-black">NEBO</span>
          </div>
          
          {/* History Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowSidebar(true)}
            className="p-3 rounded-xl backdrop-blur-sm bg-white/10 hover:bg-orange-500/30 border border-white/20 hover:border-orange-400/50 transition-all"
            title="Chat History"
          >
            <History className="w-5 h-5 text-orange-400" />
          </motion.button>
        </div>

        {/* Nebo Avatar Section */}
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="flex-shrink-0 px-6"
        >
          <div className="max-w-md mx-auto h-64 rounded-3xl backdrop-blur-xl bg-white/5 border border-white/10 flex items-center justify-center relative overflow-hidden shadow-2xl">
            <NeboAvatar mood={mood} />
          </div>
        </motion.div>

        {/* Fade Transition Effect */}
        <div className="h-16 bg-gradient-to-b from-transparent to-slate-950/50 -mt-8 relative z-10" />

        {/* Chat Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex-1 px-6 pb-6 overflow-hidden"
        >
          <div className="h-full max-w-4xl mx-auto">
            <ChatBox />
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default DashboardPage;