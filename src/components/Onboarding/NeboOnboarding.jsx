import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Sparkles } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { db } from '../../firebase';
import { doc, setDoc } from 'firebase/firestore';
import Iridescence from '../Layout/Iridescence';
import chaosPilotBadge from '../../images/chaospilot.jpg';
import midnightSageBadge from '../../images/midnightsage.jpg';
import solarSoulBadge from '../../images/solarsoul.jpg';
import velvetAnchorBadge from '../../images/velvetanchor.jpg';

const NeboOnboarding = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const [currentStep, setCurrentStep] = useState('intro'); // intro -> questions -> processing -> badge -> handoff -> reveal
  const [questionIndex, setQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [direction, setDirection] = useState(1); // 1 for right, -1 for left
  const [isLoading, setIsLoading] = useState(false);
  const [calculatedBadge, setCalculatedBadge] = useState(null);

  // DEV MODE: Skip to handoff if dev flag is set
  useEffect(() => {
    const devSkip = localStorage.getItem('dev_skip_onboarding');
    if (devSkip === 'true') {
      localStorage.removeItem('dev_skip_onboarding'); // Clear flag
      setCurrentStep('handoff');
    }
  }, []);

  const questions = [
    { 
      id: 1, 
      q: "Friday night. Group chat is buzzing. What's the move?", 
      options: ["I'm there! Time to recharge.", "I'll go for an hour, then dip.", "Phone on DND. Me-time."] 
    },
    { 
      id: 2, 
      q: "Huge deadline in 3 days. What's your brain doing?", 
      options: ["Total panic mode.", "Stressed but grinding.", "Chill. I work best under pressure."] 
    },
    { 
      id: 3, 
      q: "Download a new skill into your brain right now:", 
      options: ["Flying a plane / Abstract Art.", "Coding / Investing.", "Mastering what I already know."] 
    },
    { 
      id: 4, 
      q: "If your life was a movie genre right now:", 
      options: ["Feel-good Comedy", "Slow-burn Drama", "Chaotic Thriller", "Silent Film (Numb)"] 
    },
    { 
      id: 5, 
      q: "What instantly ruins your vibe?", 
      options: ["Feeling ignored.", "Feeling like a failure.", "Fake people.", "Unexpected changes."] 
    },
    { 
      id: 6, 
      q: "Be honest—how's the sleep schedule?", 
      options: ["Non-existent. I'm a zombie.", "Revenge Bedtime Procrastination.", "Solid 8 hours."] 
    },
    { 
      id: 7, 
      q: "Bad day fix. What do you do?", 
      options: ["Vent to a friend.", "Doomscroll Instagram.", "Sad music.", "Gaming/Work distraction."] 
    },
    { 
      id: 8, 
      q: "How easy is it for you to open up?", 
      options: ["I'm an open book.", "Takes a while to trust.", "I keep my guard up."] 
    },
    { 
      id: 9, 
      q: "What kind of friend do you need right now?", 
      options: ["The Hype Man", "The Realist", "The Listener"] 
    },
    { 
      id: 10, 
      q: "One year from now, what did you improve?", 
      options: ["Confidence", "Anxiety", "Relationships", "Overall Happiness"] 
    }
  ];

  // Auto-transition from handoff to reveal after 3 seconds
  useEffect(() => {
    if (currentStep === 'handoff') {
      const timer = setTimeout(() => {
        setCurrentStep('reveal');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [currentStep]);

  // Trigger loading and badge reveal after last question
  useEffect(() => {
    if (currentStep === 'processing') {
      setIsLoading(true);
      const timer = setTimeout(() => {
        // Calculate badge based on answers
        const badge = calculateBadge(answers);
        setCalculatedBadge(badge);
        setIsLoading(false);
        setCurrentStep('badge');
      }, 4000); // 4 seconds loading
      return () => clearTimeout(timer);
    }
  }, [currentStep, answers]);

  // Badge calculation logic
  const calculateBadge = (userAnswers) => {
    const badges = {
      'CHAOS PILOT': {
        name: 'CHAOS PILOT',
        description: 'The world is burning, but you brought marshmallows. Efficient even when the vibe is messy.',
        image: chaosPilotBadge,
        score: 0
      },
      'MIDNIGHT SAGE': {
        name: 'MIDNIGHT SAGE',
        description: 'Deep thinker with quiet wisdom. You see what others miss in the darkness.',
        image: midnightSageBadge,
        score: 0
      },
      'SOLAR SOUL': {
        name: 'SOLAR SOUL',
        description: 'Pure positive energy. You light up every room and lift every spirit.',
        image: solarSoulBadge,
        score: 0
      },
      'VELVET ANCHOR': {
        name: 'VELVET ANCHOR',
        description: 'Steady, reliable, grounding. People feel safe when you\'re around.',
        image: velvetAnchorBadge,
        score: 0
      }
    };

    const norm = (v) => String(v || '').toLowerCase();
    const has = (answer, needle) => norm(answer).includes(String(needle).toLowerCase());

    // Scoring logic based on answers
    const answer1 = userAnswers[1] || '';
    const answer2 = userAnswers[2] || '';
    const answer4 = userAnswers[4] || '';
    const answer7 = userAnswers[7] || '';
    const answer9 = userAnswers[9] || '';

    // Social patterns (Q1)
    if (has(answer1, 'recharge')) badges['SOLAR SOUL'].score += 2;
    if (has(answer1, 'hour')) badges['CHAOS PILOT'].score += 1;
    if (has(answer1, 'dnd')) badges['MIDNIGHT SAGE'].score += 2;

    // Stress response (Q2)
    if (has(answer2, 'panic')) badges['CHAOS PILOT'].score += 2;
    if (has(answer2, 'grinding')) badges['VELVET ANCHOR'].score += 1;
    if (has(answer2, 'pressure')) badges['CHAOS PILOT'].score += 1;

    // Life genre (Q4)
    if (has(answer4, 'comedy')) badges['SOLAR SOUL'].score += 2;
    if (has(answer4, 'drama')) badges['VELVET ANCHOR'].score += 1;
    if (has(answer4, 'thriller')) badges['CHAOS PILOT'].score += 2;
    if (has(answer4, 'silent')) badges['MIDNIGHT SAGE'].score += 2;

    // Coping style (Q7)
    if (has(answer7, 'vent')) badges['SOLAR SOUL'].score += 1;
    if (has(answer7, 'doomscroll')) badges['CHAOS PILOT'].score += 1;
    if (has(answer7, 'sad music')) badges['MIDNIGHT SAGE'].score += 2;
    if (has(answer7, 'distraction')) badges['VELVET ANCHOR'].score += 1;

    // Friend need (Q9)
    if (has(answer9, 'hype')) badges['SOLAR SOUL'].score += 2;
    if (has(answer9, 'realist')) badges['VELVET ANCHOR'].score += 2;
    if (has(answer9, 'listener')) badges['MIDNIGHT SAGE'].score += 1;

    // Find highest score (deterministic tie-breaker so it isn't always CHAOS PILOT)
    const entries = Object.values(badges);
    const highestScore = Math.max(...entries.map((b) => b.score));
    const tied = entries.filter((b) => b.score === highestScore);
    if (tied.length === 1) return tied[0];

    const seed = JSON.stringify(userAnswers || '')
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return tied[seed % tied.length];
  };

  const IridescentBackdrop = () => (
    <div className="absolute inset-0 -z-10">
      <Iridescence color={[1.0, 0.9, 0.75]} speed={0.6} amplitude={0.15} mouseReact={false} />
    </div>
  );

  const handleStartOnboarding = () => {
    setCurrentStep('questions');
    setQuestionIndex(0);
  };

  const handleSelectAnswer = (option) => {
    const newAnswers = {
      ...answers,
      [questions[questionIndex].id]: option
    };
    setAnswers(newAnswers);

    // Move to next question or processing
    if (questionIndex < questions.length - 1) {
      setDirection(1);
      setQuestionIndex(questionIndex + 1);
    } else {
      setCurrentStep('processing'); // Go to loading state
    }
  };

  const handleClaimBadge = () => {
    setCurrentStep('handoff');
  };

  const handleStartChatting = async () => {
    // Save answers to Firebase user profile
    if (currentUser && calculatedBadge) {
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        await setDoc(userDocRef, {
          onboarding_answers: answers,
          onboarding_completed: true,
          onboarding_date: new Date(),
          personality_badge: calculatedBadge.name,
          badge_description: calculatedBadge.description
        }, { merge: true });
        console.log('✅ Onboarding answers saved!');
      } catch (err) {
        console.error('Failed to save onboarding answers:', err);
      }
    }
    navigate('/dashboard');
  };

  const progressPercentage = ((questionIndex + 1) / questions.length) * 100;

  // --- INTRO PHASE ---
  if (currentStep === 'intro') {
    return (
      <div className="fixed inset-0 flex items-center justify-center overflow-hidden">
        <IridescentBackdrop />

        {/* Content Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="relative z-10 max-w-md mx-auto px-6"
        >
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
            {/* Icon */}
            <div className="flex justify-center mb-6">
              <motion.div
                animate={{ scale: [1, 1.1, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-16 h-16 bg-gradient-to-br from-orange-500 to-amber-400 rounded-full flex items-center justify-center"
              >
                <Sparkles className="w-8 h-8 text-white" />
              </motion.div>
            </div>

            {/* Text */}
            <h1 className="text-3xl font-bold text-white text-center mb-2 drop-shadow-sm">
              Just give us <span className="bg-gradient-to-r from-orange-300 to-amber-300 bg-clip-text text-transparent">10 honest answers</span> so we can understand you on a personal level.
            </h1>
            <p className="text-white/80 text-center text-sm mb-8 drop-shadow-sm">
              (Your data stays private. I won't snitch.)
            </p>

            {/* CTA Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleStartOnboarding}
              className="w-full bg-gradient-to-r from-orange-500 to-amber-400 hover:from-orange-600 hover:to-amber-500 text-white font-bold py-3 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group"
            >
              Let's go
              <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </motion.button>
          </div>
        </motion.div>
      </div>
    );
  }

  // --- QUESTIONS PHASE ---
  if (currentStep === 'questions') {
    const currentQuestion = questions[questionIndex];

    return (
      <div className="fixed inset-0 flex items-center justify-center overflow-hidden">
        <IridescentBackdrop />

        {/* Content Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="relative z-10 max-w-2xl mx-auto px-6 w-full"
        >
          <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
            {/* Progress Bar */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-2">
                <span className="text-white/80 text-sm font-medium drop-shadow-sm">
                  Question {questionIndex + 1} of {questions.length}
                </span>
                <span className="text-orange-300 text-sm font-medium">
                  {Math.round(progressPercentage)}%
                </span>
              </div>
              <div className="w-full h-1.5 bg-white/10 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-orange-500 to-amber-400"
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercentage}%` }}
                  transition={{ duration: 0.5, ease: 'easeOut' }}
                />
              </div>
            </div>

            {/* Question */}
            <AnimatePresence mode="wait">
              <motion.div
                key={currentQuestion.id}
                initial={{ opacity: 0, x: direction > 0 ? 100 : -100 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction > 0 ? -100 : 100 }}
                transition={{ duration: 0.4, ease: 'easeInOut' }}
              >
                <h2 className="text-2xl font-bold text-white mb-8 drop-shadow-sm">
                  {currentQuestion.q}
                </h2>

                {/* Options */}
                <div className="space-y-3">
                  {currentQuestion.options.map((option, idx) => (
                    <motion.button
                      key={idx}
                      whileHover={{ scale: 1.02, translateX: 4 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => handleSelectAnswer(option)}
                      className="w-full text-left p-4 bg-white/5 hover:bg-white/15 border border-white/10 hover:border-white/30 rounded-xl text-white transition-all group drop-shadow-sm"
                    >
                      <span className="flex items-center gap-3">
                        <span className="w-5 h-5 rounded-full border-2 border-white/30 group-hover:border-orange-400 group-hover:bg-orange-400/20 transition-all" />
                        {option}
                      </span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </motion.div>
      </div>
    );
  }

  // --- STAGE 3: PROCESSING & BADGE REVEAL ---
  if (currentStep === 'processing' || currentStep === 'badge') {
    return (
      <div className="fixed inset-0 flex items-center justify-center overflow-hidden">
        <IridescentBackdrop />

        {/* Content */}
        <AnimatePresence mode="wait">
          {isLoading ? (
            // Loading State
            <motion.div
              key="loading"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5 }}
              className="relative z-10 text-center"
            >
              {/* Pulsing Orb */}
              <motion.div
                animate={{
                  scale: [1, 1.3, 1],
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-32 h-32 mx-auto mb-8 rounded-full bg-gradient-to-br from-orange-500 via-amber-400 to-yellow-300 blur-xl"
              />
              <motion.div
                animate={{
                  scale: [1, 1.1, 1],
                }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-24 h-24 mx-auto -mt-32 mb-8 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-yellow-500"
              />

              {/* Loading Text */}
              <motion.div
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              >
                <h2 className="text-3xl font-bold text-white mb-4">
                  Crunching the numbers...
                </h2>
                <p className="text-white/70 text-lg">
                  Analyzing your vibe...
                </p>
              </motion.div>
            </motion.div>
          ) : (
            // Badge Reveal
            <motion.div
              key="badge"
              initial={{ opacity: 0, scale: 0.8, y: 30 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 max-w-lg mx-auto px-6"
            >
              <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-10 shadow-2xl">
                {/* Header */}
                <motion.p
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="text-white/75 text-xs uppercase tracking-wider text-center mb-4"
                >
                  YOU ARE A
                </motion.p>

                {/* Badge Icon */}
                <motion.div
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.4, type: 'spring', stiffness: 200 }}
                  className="flex justify-center mb-6"
                >
                  <div className="relative">
                    <motion.div
                      animate={{
                        boxShadow: [
                          '0 0 40px rgba(234, 179, 8, 0.4)',
                          '0 0 80px rgba(234, 179, 8, 0.6)',
                          '0 0 40px rgba(234, 179, 8, 0.4)',
                        ],
                      }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="w-32 h-32 rounded-2xl overflow-hidden bg-white"
                    >
                      {calculatedBadge && (
                        <img 
                          src={calculatedBadge.image} 
                          alt={calculatedBadge.name} 
                          className="w-full h-full object-cover"
                        />
                      )}
                    </motion.div>
                  </div>
                </motion.div>

                {/* Badge Title */}
                <motion.h1
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6 }}
                  className="text-5xl font-black text-white text-center mb-6 tracking-tight"
                >
                  {calculatedBadge?.name || 'CHAOS PILOT'}
                </motion.h1>

                {/* Description */}
                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="text-white/90 text-center mb-6 leading-relaxed"
                >
                  {calculatedBadge?.description || 'The world is burning, but you brought marshmallows. Efficient even when the vibe is messy.'}
                </motion.p>

                {/* Footer Note */}
                <motion.p
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 1 }}
                  className="text-white/65 text-sm text-center mb-8 italic"
                >
                  Psst. You can share this badge to socials from your Profile later. Be proud of it.
                </motion.p>

                {/* CTA Button */}
                <motion.button
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.2 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleClaimBadge}
                  className="w-full bg-gradient-to-r from-orange-500 to-amber-400 hover:from-orange-600 hover:to-amber-500 text-white font-bold py-4 px-6 rounded-xl transition-all flex items-center justify-center gap-2 group shadow-lg"
                >
                  Claim My Vibe & Continue
                  <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  // --- STAGE 4: THE HANDOFF ---
  if (currentStep === 'handoff') {
    return (
      <div className="fixed inset-0 flex items-center justify-center overflow-hidden">
        <IridescentBackdrop />

        {/* Content */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="relative z-10 text-center"
        >
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-white/90 text-2xl font-light"
          >
            Oh, and I almost forgot to introduce myself...
          </motion.p>
        </motion.div>
      </div>
    );
  }

  // --- STAGE 5: THE NEBO REVEAL ---
  if (currentStep === 'reveal') {
    return (
      <div className="fixed inset-0 flex items-center justify-center overflow-hidden">
        <IridescentBackdrop />

        {/* Content */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          className="relative z-10 text-center max-w-2xl px-6"
        >
          {/* 3D Viewport for Nebo Avatar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="mb-8"
          >
            <div
              id="nebo-avatar-viewport"
              className="w-[350px] h-[350px] mx-auto rounded-3xl backdrop-blur-xl bg-white/5 border border-white/20 flex items-center justify-center overflow-hidden shadow-2xl"
            >
              {/* TODO: REPLACE WITH 3D RIGGED MODEL CANVAS LATER */}
              {/* Temporary Pulsing Placeholder */}
              <motion.div
                animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.6, 1, 0.6],
                }}
                transition={{ duration: 3, repeat: Infinity }}
                className="relative"
              >
                <div className="w-48 h-48 rounded-full bg-gradient-to-br from-orange-500 via-amber-400 to-yellow-400 blur-2xl opacity-50" />
                <motion.div
                  animate={{
                    scale: [1, 1.1, 1],
                    rotate: [0, 180, 360],
                  }}
                  transition={{ duration: 8, repeat: Infinity }}
                  className="absolute inset-0 flex items-center justify-center"
                >
                  <div className="w-32 h-32 rounded-full bg-gradient-to-br from-orange-500 via-amber-500 to-yellow-500 flex items-center justify-center text-white text-7xl font-black shadow-2xl">
                    N
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </motion.div>

          {/* Text */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.5 }}
          >
            <h1 className="text-5xl font-bold text-white mb-4">
              Hey, I'm <span className="bg-gradient-to-r from-orange-300 to-amber-300 bg-clip-text text-transparent">Nebo.</span>
            </h1>
            <p className="text-white/70 text-lg mb-12">
              Your friend who actually gets it. Ready?
            </p>
          </motion.div>

          {/* CTA Button */}
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.7 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleStartChatting}
            className="bg-gradient-to-r from-orange-500 to-amber-400 hover:from-orange-600 hover:to-amber-500 text-white font-bold py-4 px-10 rounded-xl transition-all text-lg shadow-lg hover:shadow-2xl flex items-center justify-center gap-2 mx-auto group"
          >
            Start Chatting
            <ChevronRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
          </motion.button>
        </motion.div>
      </div>
    );
  }

  return null;
};

export default NeboOnboarding;
