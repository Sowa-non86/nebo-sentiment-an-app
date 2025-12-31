import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, Link } from 'react-router-dom';
import { toast } from 'react-toastify';
import { validateRegistration } from '../utils/validators';
import { motion } from 'framer-motion';
import { UserPlus } from 'lucide-react';

const RegisterPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    const errorMsg = validateRegistration(email, password, confirmPassword);
    if (errorMsg) {
      return toast.warning(errorMsg); 
    }

    try {
      setLoading(true);
      await signup(email, password);
      toast.success("Welcome to Nebo! Let's get to know you.");
      navigate('/onboarding');
    } catch (err) {
      console.error(err);
      if (err.code === 'auth/email-already-in-use') {
        toast.error("This email is already registered.");
      } else {
        toast.error("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center overflow-hidden">
      {/* Content */}
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 w-full max-w-md px-6"
      >
        <div className="backdrop-blur-xl bg-white/10 border border-white/20 rounded-3xl p-8 shadow-2xl">
          {/* Icon */}
          <div className="flex justify-center mb-6">
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-400 rounded-full flex items-center justify-center"
            >
              <UserPlus className="w-6 h-6 text-white" />
            </motion.div>
          </div>

          {/* Heading */}
          <h1 className="text-3xl font-bold text-center text-white mb-2">
            Join Nebo
          </h1>
          <p className="text-center text-white/80 text-sm mb-8">
            Start your mental health journey
          </p>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/75 uppercase tracking-wide">Email</label>
              <motion.input
                whileFocus={{ scale: 1.02 }}
                type="email"
                placeholder="name@example.com"
                className="w-full p-4 rounded-xl bg-white/10 border border-white/20 focus:border-rose-400 focus:bg-white/20 outline-none text-white placeholder-white/40 transition-all font-medium"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            {/* Password */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/75 uppercase tracking-wide">Password</label>
              <motion.input
                whileFocus={{ scale: 1.02 }}
                type="password"
                placeholder="Min 6 characters"
                className="w-full p-4 rounded-xl bg-white/10 border border-white/20 focus:border-orange-400 focus:bg-white/20 outline-none text-white placeholder-white/40 transition-all font-medium"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {/* Confirm Password */}
            <div className="space-y-2">
              <label className="text-xs font-bold text-white/75 uppercase tracking-wide">Confirm Password</label>
              <motion.input
                whileFocus={{ scale: 1.02 }}
                type="password"
                placeholder="Confirm password"
                className="w-full p-4 rounded-xl bg-white/10 border border-white/20 focus:border-orange-400 focus:bg-white/20 outline-none text-white placeholder-white/40 transition-all font-medium"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
              />
            </div>

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full mt-6 py-3 bg-gradient-to-r from-orange-500 to-amber-400 hover:from-orange-600 hover:to-amber-500 text-white font-bold rounded-xl shadow-lg hover:shadow-2xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <UserPlus className="w-5 h-5" />
              {loading ? 'Creating account...' : 'Create Account'}
            </motion.button>
          </form>

          {/* Login Link */}
          <div className="mt-6 text-center">
            <p className="text-white/80 text-sm">
              Already have an account?{' '}
              <Link to="/login" className="font-bold text-rose-300 hover:text-pink-300 transition-colors">
                Log In
              </Link>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default RegisterPage;