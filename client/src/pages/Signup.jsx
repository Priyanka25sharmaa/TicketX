import React, { useState, useContext, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Ticket, Eye, EyeOff } from 'lucide-react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const Signup = () => {
  const [formData, setFormData] = useState({ name: '', email: '', city: '', password: '', confirmPassword: '' });
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState('');
  const { login, user } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => { if (user) navigate('/dashboard'); }, [user, navigate]);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      return setError('Passwords do not match');
    }
    try {
      const res = await api.post('/auth/signup', formData);
      if (res.data.success) {
        login(res.data.token, res.data.user);
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Signup failed');
    }
  };

  const inputClass = "w-full bg-white/5 border border-white/10 rounded-xl px-4 py-4 text-white focus:border-purple focus:outline-none placeholder:text-white/40";

  return (
    <div className="min-h-screen w-full relative flex items-center justify-center p-4">
      <div className="absolute inset-0 z-0">
        <img src="https://images.unsplash.com/photo-1540039155732-d6881bc334cc?w=1080" alt="bg" className="w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[rgba(13,13,18,0.85)]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="relative z-10 w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl p-8"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-12 h-12 bg-purple rounded-full flex items-center justify-center mb-4 text-white">
            <Ticket size={24} />
          </div>
          <h2 className="font-display text-2xl font-bold text-white text-center">Create Account</h2>
        </div>

        {error && <div className="bg-red-500/20 text-red-500 border border-red-500/30 p-3 rounded-xl mb-4 text-sm text-center">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Full Name" className={inputClass} required />
          <input type="email" name="email" value={formData.email} onChange={handleChange} placeholder="Email Address" className={inputClass} required />
          <input type="text" name="city" value={formData.city} onChange={handleChange} placeholder="City (e.g. Delhi)" className={inputClass} required />
          
          <div className="relative">
            <input 
              type={showPwd ? "text" : "password"} 
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Password" 
              className={inputClass}
              required
            />
            <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-4 top-1/2 -translate-y-1/2 text-white/40 hover:text-white">
              {showPwd ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>

          <div className="relative">
            <input 
              type={showPwd ? "text" : "password"} 
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm Password" 
              className={inputClass}
              required
            />
          </div>

          <button type="submit" className="w-full py-4 rounded-full bg-btn-gradient text-white font-bold shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:scale-[1.02] transition-transform mt-2">
            Create Account &rarr;
          </button>
        </form>

        <p className="text-center text-white/50 text-sm mt-6">
          Already have an account? <Link to="/login" className="text-white font-medium hover:text-purple transition">Login</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Signup;
