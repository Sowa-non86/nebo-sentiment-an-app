import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { db } from '../firebase';
import { doc, getDoc } from 'firebase/firestore';
import { Share2, Download, LogOut, Copy, Check } from 'lucide-react';
import chaosPilotBadge from '../images/chaospilot.jpg';
import midnightSageBadge from '../images/midnightsage.jpg';
import solarSoulBadge from '../images/solarsoul.jpg';
import velvetAnchorBadge from '../images/velvetanchor.jpg';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { currentUser, signOut } = useAuth();
  const [userData, setUserData] = useState(null);
  const [copied, setCopied] = useState(false);
  const shareCanvasRef = useRef(null);

  // Badge image mapping
  const badgeImages = {
    'CHAOS PILOT': chaosPilotBadge,
    'MIDNIGHT SAGE': midnightSageBadge,
    'SOLAR SOUL': solarSoulBadge,
    'VELVET ANCHOR': velvetAnchorBadge
  };

  // Funny share lines by badge type
  const shareLinesMap = {
    'CHAOS PILOT': "Efficiently chaotic, unapologetically bold. That's my vibe.",
    'MIDNIGHT SAGE': "Deep wisdom, quiet strength. I'm the thoughtful friend.",
    'SOLAR SOUL': "Pure positive energy radiating from within. I'm unstoppable!",
    'VELVET ANCHOR': "Steady, grounding presence. I keep people centered."
  };

  const getBadgeImage = (badgeName) => {
    return badgeImages[badgeName] || chaosPilotBadge;
  };

  const getShareLine = (badgeName) => {
    return shareLinesMap[badgeName] || "Check out my Nebo badge!";
  };

  useEffect(() => {
    if (currentUser && db) {
      const fetchUserData = async () => {
        try {
          const userDocRef = doc(db, 'users', currentUser.uid);
          const userDoc = await getDoc(userDocRef);
          if (userDoc.exists()) {
            setUserData(userDoc.data());
          }
        } catch (err) {
          console.error('Error fetching user data:', err);
        }
      };
      fetchUserData();
    }
  }, [currentUser]);

  const handleSignOut = async () => {
    try {
      await signOut();
    } catch (err) {
      console.error('Sign out error:', err);
    }
  };

  const generateBadgeShareImage = async () => {
    if (!userData?.personality_badge || !shareCanvasRef.current) return;

    const canvas = shareCanvasRef.current;
    const ctx = canvas.getContext('2d');

    // Set canvas size
    canvas.width = 1200;
    canvas.height = 630;

    // Background gradient (blue to orange)
    const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
    gradient.addColorStop(0, '#1e3a8a');
    gradient.addColorStop(1, '#f97316');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1200, 630);

    // Add semi-transparent overlay
    ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.fillRect(0, 0, 1200, 630);

    // Load badge image
    const badgeImg = new Image();
    badgeImg.src = getBadgeImage(userData.personality_badge);
    
    await new Promise((resolve) => {
      badgeImg.onload = () => {
        // Draw badge (left side)
        const badgeSize = 300;
        const badgeX = 80;
        const badgeY = 165;
        
        // Rounded corners for badge
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(badgeX, badgeY, badgeSize, badgeSize, 20);
        ctx.clip();
        ctx.drawImage(badgeImg, badgeX, badgeY, badgeSize, badgeSize);
        ctx.restore();

        // Draw text (right side)
        const textX = 450;
        
        // Title
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 60px Outfit, Arial';
        ctx.fillText('Nebo Says', textX, 150);
        
        // Badge name
        ctx.fillStyle = '#fcd34d';
        ctx.font = 'black 80px Outfit, Arial';
        ctx.fillText("I'm a", textX, 240);
        
        ctx.fillStyle = '#fcd34d';
        ctx.font = 'black 70px Outfit, Arial';
        const badgeName = userData.personality_badge;
        const words = badgeName.split(' ');
        let yOffset = 340;
        words.forEach(word => {
          ctx.fillText(word, textX, yOffset);
          yOffset += 90;
        });

        // Share message
        ctx.fillStyle = '#ffffff';
        ctx.font = '28px Nunito Sans, Arial';
        ctx.fillText('Discover your personality at', textX, 570);

        ctx.fillStyle = '#fcd34d';
        ctx.font = 'bold 28px Nunito Sans, Arial';
        ctx.fillText('nebo.ai', textX + 380, 570);

        resolve();
      };
    });

    // Download image
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `nebo-badge-${userData.personality_badge.replace(/\s+/g, '-').toLowerCase()}.png`;
    link.click();
  };

  const handleCopyShareMessage = () => {
    const message = `Nebo says I'm ${userData?.personality_badge} and i love it, you should sign up for nebo and see for yourself! ✨`;
    navigator.clipboard.writeText(message);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen relative overflow-hidden">

      {/* Hidden canvas for image generation */}
      <canvas ref={shareCanvasRef} className="hidden" />

      <div className="container mx-auto px-4 py-4 relative z-10">
        <div className="p-2 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-400 rounded-full flex items-center justify-center">
              <span className="text-white font-black text-xl">N</span>
            </div>
            <span className="text-white text-2xl font-black">NEBO</span>
          </div>

          {/* Sign Out Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSignOut}
            className="backdrop-blur-sm bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-3 rounded-xl transition-all flex items-center gap-2 font-semibold"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </motion.button>
        </div>

        <div className="max-w-4xl mx-auto mt-8">
          {userData?.personality_badge ? (
            <>
              {/* Main Badge Section */}
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
                className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-12 shadow-2xl mb-8"
              >
                <div className="text-center">
                  <h1 className="text-5xl font-black text-white mb-2">You Are A</h1>
                  <motion.h2
                    animate={{ 
                      scale: [1, 1.05, 1],
                      textShadow: [
                        '0 0 20px rgba(249, 115, 22, 0.5)',
                        '0 0 40px rgba(249, 115, 22, 0.8)',
                        '0 0 20px rgba(249, 115, 22, 0.5)',
                      ]
                    }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="text-7xl font-black text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-300 mb-8"
                  >
                    {userData.personality_badge}
                  </motion.h2>

                  {/* Badge Image - Large */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 }}
                    className="flex justify-center mb-8"
                  >
                    <motion.img
                      animate={{
                        boxShadow: [
                          '0 0 40px rgba(249, 115, 22, 0.4)',
                          '0 0 80px rgba(249, 115, 22, 0.7)',
                          '0 0 40px rgba(249, 115, 22, 0.4)',
                        ],
                      }}
                      transition={{ duration: 3, repeat: Infinity }}
                      src={getBadgeImage(userData.personality_badge)}
                      alt="Your Badge"
                      className="w-64 h-64 rounded-3xl object-cover shadow-2xl border-4 border-orange-400/50"
                    />
                  </motion.div>

                  {/* Badge Description */}
                  <p className="text-2xl text-white/80 font-semibold mb-2">
                    {userData.badge_description || 'Your unique personality badge'}
                  </p>

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => navigate('/badges')}
                    className="mt-5 inline-flex items-center justify-center backdrop-blur-sm bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-3 rounded-xl transition-all font-semibold"
                  >
                    See other types of badges
                  </motion.button>

                  {/* Share Quote */}
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="backdrop-blur-sm bg-gradient-to-r from-orange-500/20 to-yellow-500/20 border border-orange-400/30 rounded-2xl p-6 mb-8 mt-8"
                  >
                    <p className="text-lg text-white/90 italic font-medium">
                      "{getShareLine(userData.personality_badge)}"
                    </p>
                  </motion.div>
                </div>
              </motion.div>

              {/* Share Section */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.3 }}
                className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl"
              >
                <h2 className="text-3xl font-bold text-white mb-6 flex items-center gap-3">
                  <Share2 className="w-8 h-8 text-orange-400" />
                  Share Your Vibe
                </h2>

                <p className="text-white/80 mb-6">
                  Show off your personality badge to the world!
                </p>

                {/* Share Message Preview */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4 }}
                  className="backdrop-blur-sm bg-slate-800/50 border border-white/10 rounded-2xl p-6 mb-6"
                >
                  <p className="text-white/70 text-sm uppercase tracking-wider mb-2">Your Share Message</p>
                  <p className="text-white text-lg leading-relaxed">
                    "Nebo says I'm <span className="font-bold text-orange-400">{userData.personality_badge}</span> and i love it, you should sign up for nebo and see for yourself! ✨"
                  </p>
                </motion.div>

                {/* Action Buttons */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={handleCopyShareMessage}
                    className={`flex items-center justify-center gap-3 py-4 px-6 rounded-xl font-bold transition-all ${
                      copied
                        ? 'bg-green-500/30 border border-green-400/50 text-green-300'
                        : 'bg-gradient-to-r from-orange-500 to-amber-400 hover:from-orange-600 hover:to-amber-500 text-white'
                    }`}
                  >
                    {copied ? (
                      <>
                        <Check className="w-5 h-5" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-5 h-5" />
                        Copy Share Message
                      </>
                    )}
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={generateBadgeShareImage}
                    className="flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 border border-white/20 text-white py-4 px-6 rounded-xl font-bold transition-all"
                  >
                    <Download className="w-5 h-5" />
                    Download Badge
                  </motion.button>
                </div>

                <p className="text-white/50 text-sm text-center mt-6">
                  Share on social media, text with friends, or wherever you want! ✨
                </p>
              </motion.div>
            </>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-12 shadow-2xl text-center"
            >
              <h2 className="text-3xl font-bold text-white mb-4">Complete Onboarding</h2>
              <p className="text-white/70 mb-6">
                Go through the onboarding process to get your personality badge!
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => window.location.href = '/dashboard'}
                className="bg-gradient-to-r from-orange-500 to-amber-400 hover:from-orange-600 hover:to-amber-500 text-white font-bold py-3 px-8 rounded-xl transition-all"
              >
                Take the Quiz
              </motion.button>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;