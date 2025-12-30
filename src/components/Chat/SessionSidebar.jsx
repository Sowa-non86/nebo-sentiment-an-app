import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Calendar } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';

const SessionSidebar = ({ onSelectSession, isOpen, onClose }) => {
  const { user } = useAuth();
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const fetchSessions = async () => {
      try {
        setLoading(true);
        const q = query(
          collection(db, 'chats'),
          where('userId', '==', user.uid)
        );
        const querySnapshot = await getDocs(q);

        // Group messages by date
        const sessionMap = {};
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          const timestamp = data.timestamp?.toDate?.() || new Date(data.timestamp);
          const dateKey = timestamp.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          });

          if (!sessionMap[dateKey]) {
            sessionMap[dateKey] = {
              date: timestamp,
              messages: [],
              docId: doc.id
            };
          }
          sessionMap[dateKey].messages.push(data);
        });

        // Sort by date (newest first)
        const sortedSessions = Object.entries(sessionMap)
          .sort(([, a], [, b]) => b.date - a.date)
          .map(([dateStr, session]) => ({
            dateStr,
            ...session
          }));

        setSessions(sortedSessions);
      } catch (error) {
        console.error('Error fetching sessions:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, [user]);

  const handleSessionClick = (session) => {
    onSelectSession(session);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed left-0 top-0 h-full w-80 backdrop-blur-xl bg-slate-900/90 border-r border-white/20 shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="p-6 border-b border-white/10">
              <button
                onClick={onClose}
                className="lg:hidden mb-4 p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <ChevronLeft className="w-6 h-6 text-white" />
              </button>
              <h2 className="text-xl font-bold text-white">OTHER THINGS</h2>
              <p className="text-blue-100/60 text-sm mt-1">Your chat history</p>
            </div>

            {/* Sessions List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {loading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="w-8 h-8 border-2 border-orange-500/30 border-t-orange-500 rounded-full animate-spin" />
                </div>
              ) : sessions.length === 0 ? (
                <div className="text-center py-8 text-blue-100/50">
                  <Calendar className="w-8 h-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No conversations yet</p>
                </div>
              ) : (
                sessions.map((session, idx) => (
                  <motion.button
                    key={idx}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    onClick={() => handleSessionClick(session)}
                    className="w-full text-left p-4 rounded-xl backdrop-blur-sm bg-white/5 hover:bg-white/10 border border-white/10 hover:border-orange-400/30 transition-all group"
                  >
                    <div className="flex items-start gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-orange-400/70 flex-shrink-0 mt-0.5" />
                      <span className="text-white font-semibold text-sm flex-1 line-clamp-1">
                        {session.dateStr}
                      </span>
                    </div>
                    <p className="text-blue-100/60 text-xs line-clamp-2">
                      {session.messages.length} messages
                    </p>
                  </motion.button>
                ))
              )}
            </div>

            {/* Footer Info */}
            <div className="p-4 border-t border-white/10 text-center text-blue-100/50 text-xs">
              <p>Sessions are read-only</p>
              <p className="mt-1">Start a new chat to continue</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SessionSidebar;
