import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';

import chaosPilotBadge from '../images/chaospilot.jpg';
import midnightSageBadge from '../images/midnightsage.jpg';
import solarSoulBadge from '../images/solarsoul.jpg';
import velvetAnchorBadge from '../images/velvetanchor.jpg';

const BadgesPage = () => {
  const navigate = useNavigate();

  const badges = [
    {
      name: 'CHAOS PILOT',
      description:
        'The world is burning, but you brought marshmallows. Efficient even when the vibe is messy.',
      image: chaosPilotBadge,
    },
    {
      name: 'MIDNIGHT SAGE',
      description: 'Deep thinker with quiet wisdom. You see what others miss in the darkness.',
      image: midnightSageBadge,
    },
    {
      name: 'SOLAR SOUL',
      description: 'Pure positive energy. You light up every room and lift every spirit.',
      image: solarSoulBadge,
    },
    {
      name: 'VELVET ANCHOR',
      description: "Steady, reliable, grounding. People feel safe when you're around.",
      image: velvetAnchorBadge,
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden">
      <div className="container mx-auto px-4 py-4 relative z-10">
        <div className="p-2 mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-amber-400 rounded-full flex items-center justify-center">
              <span className="text-white font-black text-xl">N</span>
            </div>
            <span className="text-white text-2xl font-black">NEBO</span>
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/profile')}
            className="backdrop-blur-sm bg-white/10 hover:bg-white/20 border border-white/20 text-white px-6 py-3 rounded-xl transition-all flex items-center gap-2 font-semibold"
          >
            <ChevronLeft className="w-4 h-4" />
            Back to Profile
          </motion.button>
        </div>

        <div className="max-w-5xl mx-auto mt-8">
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-10 shadow-2xl"
          >
            <h1 className="text-4xl md:text-5xl font-black text-white text-center mb-3">
              All Badge Types
            </h1>
            <p className="text-white/80 text-center mb-10">
              Each badge highlights a different strength. Yours is just one of them.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {badges.map((badge) => (
                <motion.div
                  key={badge.name}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35 }}
                  className="backdrop-blur-sm bg-white/5 border border-white/15 rounded-3xl p-6 shadow-xl"
                >
                  <div className="flex items-start gap-5">
                    <img
                      src={badge.image}
                      alt={badge.name}
                      className="w-24 h-24 rounded-2xl object-cover border border-white/20"
                    />
                    <div className="min-w-0">
                      <h2 className="text-2xl font-black text-white mb-2">{badge.name}</h2>
                      <p className="text-white/80 leading-relaxed">{badge.description}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default BadgesPage;
