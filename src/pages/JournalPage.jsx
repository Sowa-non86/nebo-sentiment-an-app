import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import { collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { BookOpen, Sparkles } from 'lucide-react';

const JournalPage = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const { currentUser } = useAuth();

  useEffect(() => {
    const fetchHistory = async () => {
      if (!currentUser) return;
      try {
        const q = query(
          collection(db, "users", currentUser.uid, "chats"),
          orderBy("timestamp", "desc"),
          limit(20)
        );
        const querySnapshot = await getDocs(q);
        const history = querySnapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setLogs(history);
      } catch (err) {
        console.error("Error fetching journal:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchHistory();
  }, [currentUser]);

  const moodColors = {
    happy: { bg: 'bg-gradient-to-br from-yellow-500/20 to-orange-500/20', text: 'text-yellow-300', badge: 'bg-yellow-500/30 text-yellow-200' },
    anxious: { bg: 'bg-gradient-to-br from-blue-500/20 to-purple-500/20', text: 'text-blue-300', badge: 'bg-blue-500/30 text-blue-200' },
    sad: { bg: 'bg-gradient-to-br from-slate-500/20 to-slate-600/20', text: 'text-slate-300', badge: 'bg-slate-500/30 text-slate-200' },
    neutral: { bg: 'bg-gradient-to-br from-gray-500/20 to-gray-600/20', text: 'text-gray-300', badge: 'bg-gray-500/30 text-gray-200' }
  };

  const getMoodStyle = (mood) => moodColors[mood] || moodColors.neutral;

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="relative z-10">
        <div className="p-6">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-400 rounded-full flex items-center justify-center">
              <span className="text-white font-black text-xl">N</span>
            </div>
            <span className="text-white text-2xl font-black">NEBO</span>
          </div>
        </div>
      </div>
      
      <div className="container mx-auto px-4 py-8 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-4xl mx-auto"
        >
          {/* Header */}
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-400 rounded-lg flex items-center justify-center"
              >
                <BookOpen className="w-6 h-6 text-white" />
              </motion.div>
              <h1 className="text-4xl font-black text-white">
                Your Mood Journal
              </h1>
            </div>
            <p className="text-white/70 text-lg">
              Your emotional journey over time
            </p>
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="text-center py-12">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 3, repeat: Infinity }}
                className="w-12 h-12 border-2 border-white/20 border-t-purple-400 rounded-full mx-auto"
              />
              <p className="text-white/60 mt-4">Loading your reflections...</p>
            </div>
          ) : (
            <div className="space-y-4">
              {logs.length === 0 ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="backdrop-blur-xl bg-white/5 border border-white/10 rounded-2xl p-12 text-center"
                >
                  <Sparkles className="w-12 h-12 text-white/40 mx-auto mb-4" />
                  <p className="text-white/70 text-lg">
                    No journal entries yet. Start chatting with Nebo!
                  </p>
                </motion.div>
              ) : (
                logs.map((log, idx) => {
                  const mood = log.mood || 'neutral';
                  const moodStyle = getMoodStyle(mood);
                  
                  return (
                    <motion.div
                      key={log.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={{ scale: 1.02, translateX: 8 }}
                      className={`backdrop-blur-xl border border-white/10 rounded-2xl p-6 ${moodStyle.bg} hover:border-white/30 transition-all cursor-pointer`}
                    >
                      {/* Header */}
                      <div className="flex justify-between items-start mb-4">
                        <span className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider ${moodStyle.badge}`}>
                          {mood}
                        </span>
                        <span className="text-xs text-white/50">
                          {log.timestamp?.toDate ? new Date(log.timestamp.toDate()).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          }) : 'Just now'}
                        </span>
                      </div>

                      {/* User Message */}
                      <div className="mb-4">
                        <p className="text-white/80 font-medium leading-relaxed">
                          "{log.user_message}"
                        </p>
                      </div>

                      {/* Nebo Response */}
                      <div className={`${moodStyle.text} bg-white/5 rounded-xl p-4 border border-white/5`}>
                        <p className="text-sm italic opacity-90 leading-relaxed">
                          💭 Nebo: {log.ai_response}
                        </p>
                      </div>
                    </motion.div>
                  );
                })
              )}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default JournalPage;