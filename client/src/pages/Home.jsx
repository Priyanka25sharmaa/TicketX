import React, { useState, useEffect, useContext, useRef } from 'react';
import { motion, useScroll, useTransform, AnimatePresence } from 'framer-motion';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { Sparkles, Search, SlidersHorizontal, ChevronRight, Zap, Shield, Users, TrendingUp } from 'lucide-react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import CategoryPills from '../components/CategoryPills';
import EventCard from '../components/EventCard';
import LoadingSkeleton from '../components/LoadingSkeleton';

const CATEGORIES = ['All', 'Music', 'Tech', 'Sports', 'Comedy', 'Food', 'Art', 'Live'];

const StatCounter = ({ end, label, prefix = '' }) => {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !started) {
        setStarted(true);
        let c = 0;
        const step = Math.ceil(end / 40);
        const timer = setInterval(() => {
          c += step;
          if (c >= end) { setCount(end); clearInterval(timer); }
          else setCount(c);
        }, 40);
      }
    });
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [end, started]);

  return (
    <div ref={ref} className="text-center sm:text-left">
      <div className="font-display text-4xl font-bold text-white">{prefix}{count}<span className="text-pink-400">+</span></div>
      <div className="text-white/40 text-xs uppercase tracking-widest mt-1">{label}</div>
    </div>
  );
};

const PRICE_RANGES = [
  { label: 'Any price', min: 0, max: Infinity },
  { label: 'Under ₹500', min: 0, max: 500 },
  { label: '₹500 – ₹2000', min: 500, max: 2000 },
  { label: '₹2000 – ₹5000', min: 2000, max: 5000 },
  { label: 'Above ₹5000', min: 5000, max: Infinity },
];

const Home = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const categoryParam = searchParams.get('cat') || 'All';
  const cityParam = searchParams.get('city') || '';
  const searchParam = searchParams.get('search') || '';
  const priceParam = searchParams.get('price') || '';
  const [search, setSearch] = useState(searchParam);
  const [locationFilter, setLocationFilter] = useState(cityParam || 'All locations');
  const [priceFilter, setPriceFilter] = useState(priceParam === 'free' ? 0 : parseInt(priceParam) || 0); // index into PRICE_RANGES

  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '30%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  // Sync URL params with state when they change (voice assistant updates URL)
  useEffect(() => {
    if (searchParam) setSearch(searchParam);
    if (cityParam) setLocationFilter(cityParam);
    if (priceParam === 'free') setPriceFilter(0);
    else if (priceParam) setPriceFilter(parseInt(priceParam) || 0);
    // Auto-scroll to events when voice assistant sends filters
    if (searchParam || cityParam || priceParam) {
      setTimeout(() => {
        const el = document.getElementById('events-section');
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 500);
    }
  }, [searchParam, cityParam, priceParam]);

  useEffect(() => {
    const fetchEvents = async () => {
      setLoading(true);
      try {
        const res = await api.get('/events');
        setEvents(res.data.events || []);
      } catch (e) { console.error(e); }
      setLoading(false);
    };
    fetchEvents();
  }, []);

  // Derive unique cities from events
  const cities = ['All locations', ...new Set(events.map(e => e.city).filter(Boolean))];
  const priceRange = PRICE_RANGES[priceFilter];

  const filteredEvents = events.filter(e => {
    const matchCat = categoryParam === 'All' || e.category === categoryParam;
    const matchSearch = !search || e.title?.toLowerCase().includes(search.toLowerCase()) || e.city?.toLowerCase().includes(search.toLowerCase()) || e.artistName?.toLowerCase().includes(search.toLowerCase()) || e.venue?.toLowerCase().includes(search.toLowerCase());
    const matchLocation = locationFilter === 'All locations' || e.city === locationFilter;
    const matchPrice = priceParam === 'free' ? e.price === 0 : (e.price >= priceRange.min) && (e.price < priceRange.max);
    return matchCat && matchSearch && matchLocation && matchPrice;
  });

  return (
    <div className="min-h-screen bg-[#0A0A0F]">

      {/* ═══════════════ HERO SECTION ═══════════════ */}
      <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden pt-20">
        {/* ═══ Animated Neon Light Beams Background (matches reference) ═══ */}
        <div className="absolute inset-0 overflow-hidden">
          {/* Base dark bg */}
          <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at 30% 50%, #12012a 0%, #050010 40%, #000005 100%)' }} />

          {/* Light Beam 1 — Purple diagonal */}
          <motion.div
            animate={{ opacity: [0.4, 0.8, 0.4], scaleX: [1, 1.1, 1] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute"
            style={{
              top: '-10%', left: '10%',
              width: '3px', height: '130%',
              background: 'linear-gradient(to bottom, transparent, rgba(139,92,246,0.9), transparent)',
              transform: 'rotate(35deg)',
              filter: 'blur(3px)',
              transformOrigin: 'top center',
            }}
          />
          {/* Beam 1 glow spread */}
          <motion.div
            animate={{ opacity: [0.2, 0.5, 0.2] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute"
            style={{
              top: '-10%', left: '8%',
              width: '60px', height: '130%',
              background: 'linear-gradient(to bottom, transparent, rgba(139,92,246,0.15), transparent)',
              transform: 'rotate(35deg)',
              filter: 'blur(20px)',
              transformOrigin: 'top center',
            }}
          />

          {/* Light Beam 2 — Cyan */}
          <motion.div
            animate={{ opacity: [0.3, 0.7, 0.3], scaleX: [1, 1.15, 1] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="absolute"
            style={{
              top: '-10%', left: '30%',
              width: '2px', height: '130%',
              background: 'linear-gradient(to bottom, transparent, rgba(6,182,212,0.85), transparent)',
              transform: 'rotate(28deg)',
              filter: 'blur(2px)',
              transformOrigin: 'top center',
            }}
          />
          <motion.div
            animate={{ opacity: [0.1, 0.35, 0.1] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="absolute"
            style={{
              top: '-10%', left: '27%',
              width: '80px', height: '130%',
              background: 'linear-gradient(to bottom, transparent, rgba(6,182,212,0.12), transparent)',
              transform: 'rotate(28deg)',
              filter: 'blur(25px)',
              transformOrigin: 'top center',
            }}
          />

          {/* Light Beam 3 — Pink/Orange right side */}
          <motion.div
            animate={{ opacity: [0.5, 0.9, 0.5], scaleX: [1, 1.08, 1] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            className="absolute"
            style={{
              top: '-10%', right: '20%',
              width: '2px', height: '130%',
              background: 'linear-gradient(to bottom, transparent, rgba(251,146,60,0.8), rgba(236,72,153,0.6), transparent)',
              transform: 'rotate(-25deg)',
              filter: 'blur(2px)',
              transformOrigin: 'top center',
            }}
          />
          <motion.div
            animate={{ opacity: [0.2, 0.45, 0.2] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
            className="absolute"
            style={{
              top: '-10%', right: '16%',
              width: '100px', height: '130%',
              background: 'linear-gradient(to bottom, transparent, rgba(251,146,60,0.12), rgba(236,72,153,0.08), transparent)',
              transform: 'rotate(-25deg)',
              filter: 'blur(30px)',
              transformOrigin: 'top center',
            }}
          />

          {/* Light Beam 4 — Green subtle */}
          <motion.div
            animate={{ opacity: [0.2, 0.55, 0.2] }}
            transition={{ duration: 9, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
            className="absolute"
            style={{
              top: '-10%', right: '38%',
              width: '1.5px', height: '130%',
              background: 'linear-gradient(to bottom, transparent, rgba(34,197,94,0.7), transparent)',
              transform: 'rotate(-15deg)',
              filter: 'blur(2px)',
              transformOrigin: 'top center',
            }}
          />

          {/* Light Beam 5 — Purple right crossing */}
          <motion.div
            animate={{ opacity: [0.3, 0.65, 0.3] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
            className="absolute"
            style={{
              top: '-10%', right: '5%',
              width: '2px', height: '130%',
              background: 'linear-gradient(to bottom, transparent, rgba(168,85,247,0.75), transparent)',
              transform: 'rotate(-40deg)',
              filter: 'blur(2px)',
              transformOrigin: 'top center',
            }}
          />
          <motion.div
            animate={{ opacity: [0.15, 0.35, 0.15] }}
            transition={{ duration: 8, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
            className="absolute"
            style={{
              top: '-10%', right: '2%',
              width: '80px', height: '130%',
              background: 'linear-gradient(to bottom, transparent, rgba(168,85,247,0.12), transparent)',
              transform: 'rotate(-40deg)',
              filter: 'blur(28px)',
              transformOrigin: 'top center',
            }}
          />

          {/* Ambient glow pools at bottom */}
          <div className="absolute bottom-0 left-1/4 w-96 h-64 rounded-full blur-[80px]" style={{ background: 'rgba(139,92,246,0.12)' }} />
          <div className="absolute bottom-0 right-1/4 w-80 h-48 rounded-full blur-[80px]" style={{ background: 'rgba(251,146,60,0.08)' }} />
        </div>

        <motion.div style={{ y: heroY, opacity: heroOpacity }} className="relative z-10 max-w-7xl mx-auto px-6 sm:px-10 w-full">
          <div className="flex flex-col lg:flex-row items-center gap-12">
            {/* Left — Text */}
            <div className="flex-1 text-center lg:text-left">
              {/* Badge */}
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-2 bg-white/5 border border-purple-500/30 text-purple-300 text-xs font-semibold px-4 py-2 rounded-full mb-8 backdrop-blur-sm"
              >
                <Zap size={12} className="text-yellow-400" />
                AI + WEB3 TICKETING
              </motion.div>

              {/* Headline */}
              <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                className="font-display text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-tight mb-3"
              >
                Own the<br />moment.
              </motion.h1>
              <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                className="font-display text-4xl sm:text-5xl lg:text-6xl font-bold mb-8 leading-tight"
                style={{ background: 'linear-gradient(90deg, #A855F7, #EC4899, #22D3EE)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}
              >
                Every ticket on-chain.
              </motion.div>

              <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                className="text-white/55 text-lg max-w-lg mx-auto lg:mx-0 mb-10 leading-relaxed"
              >
                A decentralized ticketing platform with built-in AI fraud detection, demand forecasting, and a voice assistant that knows what you want — before you do.
              </motion.p>

              {/* CTA Buttons */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
                className="flex flex-wrap gap-4 justify-center lg:justify-start"
              >
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                  onClick={() => { const el = document.getElementById('trending-section') || document.getElementById('events-section'); el?.scrollIntoView({ behavior: 'smooth' }); }}
                  className="px-8 py-4 rounded-full bg-white text-black font-bold text-base hover:bg-gray-100 transition shadow-xl"
                >
                  Explore events
                </motion.button>
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/create-event')}
                  className="px-8 py-4 rounded-full font-bold text-base text-white transition"
                  style={{ background: 'linear-gradient(135deg, #7C3AED, #DB2777)', boxShadow: '0 0 25px rgba(139,92,246,0.4)' }}
                >
                  Host your event
                </motion.button>
              </motion.div>

              {/* Stats Row */}
              <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
                className="flex gap-10 mt-14 justify-center lg:justify-start"
              >
                <StatCounter end={28} label="Live Events" />
                <div className="w-px bg-white/10" />
                <div className="text-center sm:text-left">
                  <div className="font-display text-4xl font-bold text-white">AI</div>
                  <div className="text-white/40 text-xs uppercase tracking-widest mt-1">Fraud Shield</div>
                </div>
                <div className="w-px bg-white/10" />
                <StatCounter end={100} label="Ownership" prefix="" />
              </motion.div>
            </div>

            {/* Right — Glowing Ticket */}
            <div className="flex-1 flex justify-center items-center">
              <motion.div
                initial={{ opacity: 0, scale: 0.8, rotateY: -20 }}
                animate={{ opacity: 1, scale: 1, rotateY: 0 }}
                transition={{ delay: 0.3, duration: 0.8, type: 'spring' }}
                style={{ perspective: '1000px' }}
              >
                <motion.div
                  animate={{ y: [-12, 12, -12], rotateZ: [-2, 2, -2] }}
                  transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                  className="relative"
                >
                  {/* Inline animated VIP ticket — no file needed */}
                  <div className="relative w-[340px] h-[200px]" style={{ filter: 'drop-shadow(0 0 40px rgba(139,92,246,0.7)) drop-shadow(0 0 80px rgba(236,72,153,0.4))' }}>
                    <svg viewBox="0 0 340 200" className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                      <defs>
                        <linearGradient id="tg" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#1a0533"/>
                          <stop offset="50%" stopColor="#0d0120"/>
                          <stop offset="100%" stopColor="#1a0533"/>
                        </linearGradient>
                        <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#7C3AED"/>
                          <stop offset="50%" stopColor="#EC4899"/>
                          <stop offset="100%" stopColor="#06B6D4"/>
                        </linearGradient>
                        <linearGradient id="gg" x1="0%" y1="0%" x2="100%" y2="100%">
                          <stop offset="0%" stopColor="#FFD700"/>
                          <stop offset="100%" stopColor="#FFA500"/>
                        </linearGradient>
                        <filter id="glow">
                          <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
                          <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
                        </filter>
                      </defs>

                      {/* Ticket body */}
                      <rect x="2" y="2" width="336" height="196" rx="18" fill="url(#tg)" stroke="url(#bg)" strokeWidth="2"/>

                      {/* Left notch */}
                      <circle cx="0" cy="100" r="18" fill="#0A0A0F"/>
                      {/* Right notch */}
                      <circle cx="340" cy="100" r="18" fill="#0A0A0F"/>

                      {/* Dashed divider */}
                      <line x1="250" y1="20" x2="250" y2="180" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" strokeDasharray="6 4"/>

                      {/* Neon border glow */}
                      <rect x="2" y="2" width="336" height="196" rx="18" fill="none" stroke="url(#bg)" strokeWidth="1.5" opacity="0.6" filter="url(#glow)"/>

                      {/* VIP badge */}
                      <rect x="18" y="18" width="60" height="24" rx="6" fill="url(#gg)" opacity="0.9"/>
                      <text x="48" y="34" textAnchor="middle" fill="#000" fontSize="11" fontWeight="bold" fontFamily="Arial">VIP</text>

                      {/* Event title */}
                      <text x="18" y="75" fill="url(#bg)" fontSize="22" fontWeight="bold" fontFamily="Arial">CONCERT</text>
                      <text x="18" y="100" fill="rgba(255,255,255,0.8)" fontSize="10" fontFamily="Arial" letterSpacing="3">BLOCKCHAIN VERIFIED</text>

                      {/* Horizontal lines */}
                      <rect x="18" y="115" width="210" height="1" fill="rgba(255,255,255,0.1)"/>

                      {/* Date / Seat */}
                      <text x="18" y="135" fill="rgba(255,255,255,0.5)" fontSize="9" fontFamily="Arial">DATE</text>
                      <text x="18" y="148" fill="white" fontSize="11" fontFamily="Arial" fontWeight="bold">APR 25, 2026</text>

                      <text x="110" y="135" fill="rgba(255,255,255,0.5)" fontSize="9" fontFamily="Arial">SEAT</text>
                      <text x="110" y="148" fill="white" fontSize="11" fontFamily="Arial" fontWeight="bold">A · 14</text>

                      {/* ADMIT ONE ribbon */}
                      <rect x="18" y="160" width="82" height="18" rx="4" fill="rgba(139,92,246,0.3)" stroke="rgba(139,92,246,0.6)" strokeWidth="1"/>
                      <text x="59" y="173" textAnchor="middle" fill="#A78BFA" fontSize="9" fontFamily="Arial" fontWeight="bold" letterSpacing="1">ADMIT ONE</text>

                      {/* QR placeholder (right side) */}
                      <rect x="262" y="25" width="64" height="64" rx="6" fill="white"/>
                      {/* QR dots */}
                      {[0,1,2,3,4,5,6].map(r => [0,1,2,3,4,5,6].map(c => {
                        const qrPattern = [[1,1,1,0,1,1,1],[1,0,1,0,1,0,1],[1,1,1,0,1,1,1],[0,0,0,0,0,0,0],[1,1,1,0,1,0,1],[1,0,0,0,0,0,1],[1,1,1,0,1,1,1]];
                        return qrPattern[r][c] ? <rect key={`${r}${c}`} x={266+c*8} y={29+r*8} width="6" height="6" rx="1" fill="#1a0533"/> : null;
                      }))}

                      <text x="294" y="105" textAnchor="middle" fill="rgba(255,255,255,0.4)" fontSize="7" fontFamily="Arial">SCAN ME</text>

                      {/* Ticket number */}
                      <text x="262" y="158" fill="rgba(255,255,255,0.3)" fontSize="7" fontFamily="monospace">#TX-8B5CF6A2</text>

                      {/* Circuit lines decoration */}
                      <path d="M18 170 Q40 155 60 170" stroke="rgba(139,92,246,0.3)" strokeWidth="1" fill="none"/>
                      <path d="M150 50 Q180 30 210 50" stroke="rgba(236,72,153,0.3)" strokeWidth="1" fill="none"/>
                      <circle cx="210" cy="50" r="2" fill="rgba(236,72,153,0.5)"/>
                      <circle cx="18" cy="170" r="2" fill="rgba(139,92,246,0.5)"/>
                    </svg>

                    {/* Scanning line animation */}
                    <motion.div
                      animate={{ y: [0, 190, 0] }}
                      transition={{ duration: 3, repeat: Infinity, ease: 'linear' }}
                      className="absolute left-0 right-0 h-[2px] rounded-full"
                      style={{ background: 'linear-gradient(90deg, transparent, rgba(139,92,246,0.8), rgba(236,72,153,0.8), transparent)' }}
                    />
                  </div>
                  {/* Glow ring */}
                  <motion.div
                    animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    className="absolute inset-0 rounded-full blur-3xl bg-purple-500/20 -z-10"
                  />
                </motion.div>
              </motion.div>
            </div>
          </div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div animate={{ y: [0, 8, 0] }} transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-white/30"
        >
          <div className="w-px h-8 bg-gradient-to-b from-white/30 to-transparent" />
          <span className="text-xs">scroll</span>
        </motion.div>
      </section>

      {/* ═══════════════ FEATURES STRIP ═══════════════ */}
      <section className="py-12 border-y border-white/5 bg-white/2">
        <div className="max-w-6xl mx-auto px-6 grid grid-cols-1 sm:grid-cols-3 gap-8">
          {[
            { icon: Zap, title: 'AI Demand Forecasting', desc: 'Prices adapt in real-time based on demand signals', color: 'text-yellow-400' },
            { icon: Shield, title: 'Zero Fraud Guarantee', desc: 'Every ticket is a unique blockchain token — unfakeable', color: 'text-green-400' },
            { icon: Users, title: 'P2P Resale Marketplace', desc: 'Buy and sell tickets securely between verified fans', color: 'text-pink-400' },
          ].map((feat, i) => (
            <motion.div key={i} initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * 0.1 }}
              className="flex items-start gap-4 p-6 rounded-2xl bg-white/3 border border-white/8 hover:border-purple-500/30 transition group"
            >
              <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition">
                <feat.icon size={20} className={feat.color} />
              </div>
              <div>
                <h3 className="text-white font-semibold text-sm mb-1">{feat.title}</h3>
                <p className="text-white/40 text-xs leading-relaxed">{feat.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* ═══════════════ TRENDING SECTION ═══════════════ */}
      {!loading && events.length > 0 && (
        <section id="trending-section" className="pt-16 pb-8">
          <div className="max-w-7xl mx-auto px-4 sm:px-8">
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="inline-flex items-center gap-2 text-purple-400 text-xs font-bold uppercase tracking-widest mb-2"
            >
              <TrendingUp size={12} /> TRENDING RIGHT NOW
            </motion.div>
            <motion.h2 initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="font-display text-3xl sm:text-4xl font-bold text-white mb-8"
            >
              Hot this week
            </motion.h2>

            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.05 }}
              variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.05 } } }}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
            >
              {events.slice(0, 3).map(event => (
                <motion.div key={event._id} variants={{ hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } }}>
                  <EventCard event={event} />
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>
      )}

      {/* ═══════════════ EVENTS SECTION ═══════════════ */}
      <section id="events-section" className="pb-16">
        {/* Section header */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <motion.div initial={{ opacity: 0, x: -20 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="inline-flex items-center gap-2 text-purple-400 text-xs font-bold uppercase tracking-widest mb-2"
            >
              <Sparkles size={12} /> Live Now
            </motion.div>
            <motion.h2 initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
              className="font-display text-3xl sm:text-4xl font-bold text-white"
            >
              Explore Events
            </motion.h2>
          </div>
          <Link to="/create-event" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full border border-purple-500/40 text-purple-300 text-sm font-medium hover:bg-purple-500/10 transition">
            + Host an Event
          </Link>
        </div>

        {/* ═══ STICKY FILTER BAR ═══ */}
        <div className="sticky top-[64px] z-40">
          <div
            className="border-b border-white/8"
            style={{ background: 'rgba(8,5,18,0.92)', backdropFilter: 'blur(20px)' }}
          >
            <div className="max-w-7xl mx-auto px-4 sm:px-8 py-3 flex flex-col sm:flex-row items-center gap-3">
              {/* Search */}
              <div className="relative flex-1 w-full">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 text-white/30" size={16} />
                <input
                  type="text"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search events..."
                  className="w-full h-10 pl-10 pr-4 rounded-xl text-sm text-white placeholder:text-white/25 focus:outline-none focus:ring-1 focus:ring-purple-500/50"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                />
              </div>

              {/* Divider */}
              <div className="hidden sm:block h-6 w-px bg-white/10" />

              {/* Category Dropdown */}
              <div className="relative">
                <select
                  value={categoryParam}
                  onChange={e => setSearchParams({ cat: e.target.value })}
                  className="h-10 pl-4 pr-9 rounded-xl text-sm text-white appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-purple-500/50"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat} style={{ background: '#0D0D1A' }}>{cat === 'All' ? 'All categories' : cat}</option>
                  ))}
                </select>
                <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 rotate-90 pointer-events-none" />
              </div>

              {/* Location Dropdown */}
              <div className="relative">
                <select
                  value={locationFilter}
                  onChange={e => setLocationFilter(e.target.value)}
                  className="h-10 pl-4 pr-9 rounded-xl text-sm text-white appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-purple-500/50"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  {cities.map(city => (
                    <option key={city} value={city} style={{ background: '#0D0D1A' }}>{city}</option>
                  ))}
                </select>
                <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 rotate-90 pointer-events-none" />
              </div>

              {/* Price Dropdown */}
              <div className="relative">
                <select
                  value={priceFilter}
                  onChange={e => setPriceFilter(Number(e.target.value))}
                  className="h-10 pl-4 pr-9 rounded-xl text-sm text-white appearance-none cursor-pointer focus:outline-none focus:ring-1 focus:ring-purple-500/50"
                  style={{ background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)' }}
                >
                  {PRICE_RANGES.map((pr, idx) => (
                    <option key={pr.label} value={idx} style={{ background: '#0D0D1A' }}>{pr.label}</option>
                  ))}
                </select>
                <ChevronRight size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 rotate-90 pointer-events-none" />
              </div>

              {/* Active filter count badge + Clear */}
              {(search || categoryParam !== 'All' || locationFilter !== 'All locations' || priceFilter !== 0) && (
                <button
                  onClick={() => { setSearch(''); setSearchParams({ cat: 'All' }); setLocationFilter('All locations'); setPriceFilter(0); }}
                  className="flex-shrink-0 h-10 px-4 rounded-xl text-xs font-semibold text-pink-400 border border-pink-500/30 hover:bg-pink-500/10 transition"
                >
                  Clear ✕
                </button>
              )}
            </div>

            {/* Results count row */}
            <div className="max-w-7xl mx-auto px-4 sm:px-8 pb-2 flex items-center justify-between">
              <p className="text-white/30 text-xs">
                {loading ? 'Loading...' : `${filteredEvents.length} event${filteredEvents.length !== 1 ? 's' : ''} found`}
              </p>
              <div className="flex gap-1">
                {CATEGORIES.filter(c => c !== 'All').slice(0, 5).map(cat => (
                  <button
                    key={cat}
                    onClick={() => setSearchParams({ cat: categoryParam === cat ? 'All' : cat })}
                    className={`px-3 py-1 rounded-full text-[11px] font-medium transition border ${
                      categoryParam === cat
                        ? 'bg-purple-600/80 border-purple-500/60 text-white'
                        : 'bg-transparent border-transparent text-white/30 hover:text-white/60'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Events Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-8 pt-8">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {[...Array(6)].map((_, i) => <LoadingSkeleton key={i} type="hero" />)}
            </div>
          ) : filteredEvents.length === 0 ? (
            <div className="text-center py-20">
              <Sparkles size={48} className="mx-auto mb-4 text-white/10" />
              <p className="text-white/40 text-lg font-medium">No events match your filters</p>
              <button
                onClick={() => { setSearch(''); setSearchParams({ cat: 'All' }); setLocationFilter('All locations'); setPriceFilter(0); }}
                className="mt-4 px-6 py-2.5 rounded-full border border-white/10 text-white/50 text-sm hover:text-white hover:border-white/20 transition"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            <motion.div
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.05 }}
              variants={{ hidden: { opacity: 0 }, visible: { opacity: 1, transition: { staggerChildren: 0.05 } } }}
              className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6"
            >
              {filteredEvents.map(event => (
                <motion.div key={event._id} variants={{ hidden: { y: 20, opacity: 0 }, visible: { y: 0, opacity: 1 } }}>
                  <EventCard event={event} />
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>
      </section>

      {/* ═══════════════ HOST CTA BANNER ═══════════════ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pb-24">
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          className="relative rounded-3xl overflow-hidden p-10 sm:p-16 text-center"
          style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.3), rgba(219,39,119,0.2))', border: '1px solid rgba(139,92,246,0.3)' }}
        >
          <div className="absolute inset-0 opacity-30"
            style={{ backgroundImage: 'radial-gradient(rgba(139,92,246,0.4) 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 text-white text-xs font-bold px-4 py-2 rounded-full mb-6">
              <Sparkles size={12} /> For Event Organizers
            </div>
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-white mb-4">Host your next event<br />on TicketX</h2>
            <p className="text-white/60 max-w-lg mx-auto mb-8 text-lg">AI-powered demand forecasting, zero fraud, blockchain-verified tickets, and a resale marketplace — all in one dashboard.</p>
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
              onClick={() => navigate('/create-event')}
              className="px-10 py-4 rounded-full font-bold text-white text-lg"
              style={{ background: 'linear-gradient(135deg, #7C3AED, #DB2777)', boxShadow: '0 0 30px rgba(139,92,246,0.5)' }}
            >
              Create Event →
            </motion.button>
          </div>
        </motion.div>
      </section>
    </div>
  );
};

export default Home;
