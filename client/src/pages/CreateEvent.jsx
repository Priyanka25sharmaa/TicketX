import React, { useState, useContext } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { MapPin, Zap, Image, Calendar, DollarSign, Users, CheckCircle } from 'lucide-react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';

const steps = ['Basic Info', 'Date & Location', 'Pricing & Media', 'Review'];

const CreateEvent = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(0);
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    title: '', category: 'Music', description: '', date: '', time: '',
    venue: '', city: '', country: 'India', lat: 28.6139, lng: 77.2090,
    image: '', price: '', totalSeats: 100, artistName: ''
  });

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });
  const inputClass = "w-full bg-white/5 border border-white/10 rounded-2xl px-4 py-3.5 text-sm text-white focus:border-purple-500 focus:outline-none placeholder:text-white/25 transition";

  const handleSubmit = async () => {
    try {
      const payload = {
        ...formData,
        price: Number(formData.price),
        totalSeats: Number(formData.totalSeats),
        lat: Number(formData.lat),
        lng: Number(formData.lng),
        date: new Date(`${formData.date}T${formData.time || '00:00'}`)
      };
      const res = await api.post('/events', payload);
      if (res.data.success) {
        setSuccess(true);
        setTimeout(() => navigate(`/events/${res.data.event._id}`), 2000);
      }
    } catch (err) {
      alert('Error creating event: ' + (err.response?.data?.message || err.message));
    }
  };

  if (success) return (
    <div className="min-h-screen bg-[#0A0A0F] flex items-center justify-center">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
        <motion.div animate={{ scale: [1, 1.2, 1] }} transition={{ duration: 0.6 }}
          className="w-24 h-24 rounded-full bg-green-500/20 border-2 border-green-500/50 flex items-center justify-center mx-auto mb-6"
        >
          <CheckCircle size={48} className="text-green-400" />
        </motion.div>
        <h2 className="font-display text-3xl text-white font-bold mb-2">Event Published! 🎉</h2>
        <p className="text-white/50">Redirecting to your event page...</p>
      </motion.div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0A0A0F] pt-24 pb-24 px-4">
      {/* Background glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-700/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-pink-700/8 rounded-full blur-[120px]" />
      </div>

      <div className="relative max-w-2xl mx-auto">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="inline-flex items-center gap-2 bg-purple-500/10 border border-purple-500/20 text-purple-300 text-xs font-bold px-4 py-2 rounded-full mb-4">
            <Zap size={12} /> Host an Event on TicketX
          </div>
          <h1 className="font-display text-4xl sm:text-5xl font-bold text-white mb-3">Create Your Event</h1>
          <p className="text-white/40 text-base">Fill in the details and go live in minutes</p>
        </motion.div>

        {/* Step Progress */}
        <div className="flex items-center gap-2 mb-10">
          {steps.map((step, i) => (
            <React.Fragment key={step}>
              <div
                className={`flex items-center gap-2 flex-1 cursor-pointer`}
                onClick={() => i < currentStep + 1 && setCurrentStep(i)}
              >
                <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold border transition-all ${
                  i < currentStep ? 'bg-green-500 border-green-500 text-white' :
                  i === currentStep ? 'bg-gradient-to-br from-purple-600 to-pink-600 border-transparent text-white shadow-[0_0_15px_rgba(139,92,246,0.5)]' :
                  'bg-white/5 border-white/15 text-white/30'
                }`}>
                  {i < currentStep ? <CheckCircle size={14} /> : i + 1}
                </div>
                <span className={`text-xs font-medium hidden sm:block ${i <= currentStep ? 'text-white' : 'text-white/30'}`}>{step}</span>
              </div>
              {i < steps.length - 1 && <div className={`h-px flex-1 max-w-[40px] ${i < currentStep ? 'bg-green-500/50' : 'bg-white/10'}`} />}
            </React.Fragment>
          ))}
        </div>

        {/* Form Card */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          className="bg-white/3 border border-white/10 rounded-3xl p-8 backdrop-blur-sm"
          style={{ boxShadow: '0 0 60px rgba(139,92,246,0.08)' }}
        >
          {currentStep === 0 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-purple-500/15 border border-purple-500/25 flex items-center justify-center">
                  <Zap size={18} className="text-purple-400" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">Basic Info</h2>
                  <p className="text-white/40 text-xs">Tell people what your event is about</p>
                </div>
              </div>
              <input name="title" placeholder="Event Title *" onChange={handleChange} value={formData.title} className={inputClass} required />
              <div className="grid grid-cols-2 gap-3">
                <select name="category" onChange={handleChange} value={formData.category} className={inputClass}>
                  {['Music', 'Tech', 'Sports', 'Comedy', 'Food', 'Art', 'Live'].map(c => <option key={c} value={c}>{c}</option>)}
                </select>
                <input name="artistName" placeholder="Artist / Speaker" onChange={handleChange} value={formData.artistName} className={inputClass} />
              </div>
              <textarea name="description" placeholder="Describe your event in detail..." rows={4} onChange={handleChange} value={formData.description} className={inputClass + ' resize-none'} />
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-pink-500/15 border border-pink-500/25 flex items-center justify-center">
                  <Calendar size={18} className="text-pink-400" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">Date & Location</h2>
                  <p className="text-white/40 text-xs">When and where is it happening?</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="date" name="date" onChange={handleChange} value={formData.date} className={inputClass} required />
                <input type="time" name="time" onChange={handleChange} value={formData.time} className={inputClass} />
              </div>
              <input name="venue" placeholder="Venue Name *" onChange={handleChange} value={formData.venue} className={inputClass} required />
              <div className="grid grid-cols-2 gap-3">
                <input name="city" placeholder="City *" onChange={handleChange} value={formData.city} className={inputClass} required />
                <input name="country" placeholder="Country" onChange={handleChange} value={formData.country} className={inputClass} />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="number" name="lat" placeholder="Latitude" step="0.0001" onChange={handleChange} value={formData.lat} className={inputClass} />
                <input type="number" name="lng" placeholder="Longitude" step="0.0001" onChange={handleChange} value={formData.lng} className={inputClass} />
              </div>
              <p className="text-[11px] text-white/30 flex items-center gap-1.5"><MapPin size={11} /> Coordinates are used for the map preview. Search "your city coordinates" on Google.</p>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/25 flex items-center justify-center">
                  <DollarSign size={18} className="text-amber-400" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">Pricing & Media</h2>
                  <p className="text-white/40 text-xs">Set your ticket price and upload a cover</p>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-white/40 text-sm">₹</span>
                  <input type="number" name="price" placeholder="Ticket Price *" onChange={handleChange} value={formData.price} className={inputClass + ' pl-8'} required />
                </div>
                <div className="relative">
                  <Users size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                  <input type="number" name="totalSeats" placeholder="Capacity *" onChange={handleChange} value={formData.totalSeats} className={inputClass + ' pl-10'} required />
                </div>
              </div>
              <div className="relative">
                <Image size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" />
                <input type="url" name="image" placeholder="Cover Image URL (Unsplash recommended) *" onChange={handleChange} value={formData.image} className={inputClass + ' pl-10'} required />
              </div>
              {formData.image && (
                <div className="relative h-40 rounded-2xl overflow-hidden border border-white/10">
                  <img src={formData.image} alt="preview" className="w-full h-full object-cover" onError={(e) => { e.target.style.display = 'none' }} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent flex items-end p-3">
                    <span className="text-white/60 text-xs">Image preview</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-10 h-10 rounded-xl bg-green-500/15 border border-green-500/25 flex items-center justify-center">
                  <CheckCircle size={18} className="text-green-400" />
                </div>
                <div>
                  <h2 className="text-white font-bold text-lg">Review & Publish</h2>
                  <p className="text-white/40 text-xs">Double-check your event details before going live</p>
                </div>
              </div>
              {formData.image && <img src={formData.image} alt="cover" className="w-full h-44 object-cover rounded-2xl border border-white/10 mb-4" onError={(e) => { e.target.style.display='none' }} />}
              <div className="space-y-3 text-sm">
                {[
                  ['Event', formData.title],
                  ['Category', formData.category],
                  ['Artist', formData.artistName || '—'],
                  ['Date', formData.date ? `${formData.date} at ${formData.time}` : '—'],
                  ['Venue', formData.venue ? `${formData.venue}, ${formData.city}` : '—'],
                  ['Price', formData.price ? `₹${formData.price}` : '—'],
                  ['Capacity', `${formData.totalSeats} seats`],
                ].map(([label, val]) => (
                  <div key={label} className="flex justify-between items-center py-2 border-b border-white/5">
                    <span className="text-white/40">{label}</span>
                    <span className="text-white font-medium">{val}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>

        {/* Navigation Buttons */}
        <div className="flex gap-3 mt-6">
          {currentStep > 0 && (
            <button onClick={() => setCurrentStep(s => s - 1)}
              className="flex-1 py-4 rounded-2xl border border-white/10 text-white/60 font-semibold hover:bg-white/5 transition"
            >
              ← Back
            </button>
          )}
          {currentStep < steps.length - 1 ? (
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
              onClick={() => setCurrentStep(s => s + 1)}
              className="flex-1 py-4 rounded-2xl text-white font-bold transition"
              style={{ background: 'linear-gradient(135deg, #7C3AED, #DB2777)', boxShadow: '0 0 20px rgba(139,92,246,0.3)' }}
            >
              Continue →
            </motion.button>
          ) : (
            <motion.button whileHover={{ scale: 1.02, boxShadow: '0 0 30px rgba(139,92,246,0.5)' }} whileTap={{ scale: 0.98 }}
              onClick={handleSubmit}
              className="flex-1 py-4 rounded-2xl text-white font-bold transition"
              style={{ background: 'linear-gradient(135deg, #16a34a, #15803d)', boxShadow: '0 0 20px rgba(22,163,74,0.3)' }}
            >
              🚀 Publish Event
            </motion.button>
          )}
        </div>
      </div>
    </div>
  );
};

export default CreateEvent;
