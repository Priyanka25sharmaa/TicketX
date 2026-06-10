import React, { useState, useRef, useCallback, useEffect } from 'react';
import { Mic, MicOff, MapPin } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useLocation } from 'react-router-dom';
import api from '../utils/api';

const TIPS = [
  'Say "Show music events"',
  'Say "Events near me"',
  'Say "Book ticket for Coldplay"',
  'Say "Show events in Mumbai"',
  'Say "Open dashboard"',
  'Say "Search Arijit Singh"',
  'Say "Show movies"',
  'Say "Free events"',
];

const VoiceAssistant = () => {
  const [isListening, setIsListening] = useState(false);
  const [liveText, setLiveText] = useState('');
  const [toast, setToast] = useState('');
  const [toastType, setToastType] = useState('success');
  const [response, setResponse] = useState('');
  const [tipIdx] = useState(() => Math.floor(Math.random() * TIPS.length));
  const [userLocation, setUserLocation] = useState(null);
  const [locationCity, setLocationCity] = useState('');
  const navigate = useNavigate();
  const location = useLocation();

  const transcriptRef = useRef('');
  const recognitionRef = useRef(null);

  const supported = !!(window.SpeechRecognition || window.webkitSpeechRecognition);

  // Get user location on mount
  useEffect(() => {
    const savedCity = localStorage.getItem('txUserCity');
    if (savedCity) setLocationCity(savedCity);
  }, []);

  const detectLocation = () => {
    if (!navigator.geolocation) {
      showToast('📍 Geolocation not supported', 'error');
      return;
    }
    showToast('📍 Detecting your location...', 'success');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude });
        // Reverse geocode to city using approximate coordinates
        const city = detectCityFromCoords(latitude, longitude);
        setLocationCity(city);
        localStorage.setItem('txUserCity', city);
        showToast(`📍 Location set: ${city}`, 'success');
      },
      () => showToast('📍 Location access denied', 'error'),
      { timeout: 10000 }
    );
  };

  const detectCityFromCoords = (lat, lng) => {
    const cities = [
      { name: 'Mumbai', lat: 19.07, lng: 72.87 },
      { name: 'Delhi', lat: 28.61, lng: 77.21 },
      { name: 'Bangalore', lat: 12.97, lng: 77.59 },
      { name: 'Chennai', lat: 13.08, lng: 80.27 },
      { name: 'Kolkata', lat: 22.57, lng: 88.36 },
      { name: 'Hyderabad', lat: 17.39, lng: 78.49 },
      { name: 'Pune', lat: 18.52, lng: 73.86 },
      { name: 'Jaipur', lat: 26.91, lng: 75.79 },
      { name: 'Goa', lat: 15.30, lng: 74.01 },
      { name: 'Kochi', lat: 9.93, lng: 76.27 },
      { name: 'Ahmedabad', lat: 23.02, lng: 72.57 },
      { name: 'Udaipur', lat: 24.58, lng: 73.68 },
      { name: 'Bhubaneswar', lat: 20.27, lng: 85.84 },
      { name: 'Rishikesh', lat: 30.10, lng: 78.29 },
    ];
    let closest = cities[0];
    let minDist = Infinity;
    for (const c of cities) {
      const d = Math.sqrt((lat - c.lat) ** 2 + (lng - c.lng) ** 2);
      if (d < minDist) { minDist = d; closest = c; }
    }
    return closest.name;
  };

  const showToast = (msg, type = 'success') => {
    setToast(msg);
    setToastType(type);
    setTimeout(() => setToast(''), 4000);
  };

  // Speak response using TTS
  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1;
      utterance.pitch = 1;
      utterance.lang = 'en-IN';
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleCommand = useCallback(async (text) => {
    const cmd = text.toLowerCase().trim();
    if (!cmd) return;
    
    // ═══════════ NAVIGATION COMMANDS ═══════════
    if (['home', 'go home', 'main page', 'start'].some(kw => cmd.includes(kw))) {
      navigate('/'); speak('Going to home page'); showToast('🏠 Going Home'); return;
    }
    if (['dashboard', 'my ticket', 'my tickets', 'show my tickets'].some(kw => cmd.includes(kw))) {
      navigate('/dashboard'); speak('Opening your dashboard'); showToast('🎟 Opening Dashboard'); return;
    }
    if (['marketplace', 'resale', 'resell'].some(kw => cmd.includes(kw))) {
      navigate('/marketplace'); speak('Opening the resale marketplace'); showToast('🛒 Opening Marketplace'); return;
    }
    if (['host', 'create event', 'host event', 'new event'].some(kw => cmd.includes(kw))) {
      navigate('/create-event'); speak('Let\'s create a new event'); showToast('🎪 Creating Event'); return;
    }
    if (['validate', 'scan', 'verify', 'check ticket'].some(kw => cmd.includes(kw))) {
      navigate('/validate'); speak('Opening ticket validator'); showToast('✅ Opening Scanner'); return;
    }
    if (['login', 'sign in', 'log in'].some(kw => cmd.includes(kw))) {
      navigate('/login'); speak('Opening login page'); showToast('🔑 Opening Login'); return;
    }
    if (['sign up', 'register', 'create account'].some(kw => cmd.includes(kw))) {
      navigate('/signup'); speak('Opening sign up page'); showToast('📝 Opening Sign Up'); return;
    }

    // ═══════════ CATEGORY COMMANDS ═══════════
    const categories = [
      { kw: ['music', 'concert', 'song', 'singer'], cat: 'Music', emoji: '🎵' },
      { kw: ['sport', 'sports', 'cricket', 'football', 'kabaddi', 'ipl'], cat: 'Sports', emoji: '⚽' },
      { kw: ['comedy', 'standup', 'stand up', 'comedian', 'funny'], cat: 'Comedy', emoji: '😂' },
      { kw: ['tech', 'technology', 'coding', 'programming', 'conference'], cat: 'Tech', emoji: '💻' },
      { kw: ['food', 'restaurant', 'eat'], cat: 'Food', emoji: '🍕' },
      { kw: ['movie', 'movies', 'film', 'cinema', 'bollywood'], cat: 'Movies', emoji: '🎬' },
      { kw: ['dance', 'kathak', 'ghoomar', 'kuchipudi', 'bharatanatyam', 'garba', 'dandiya'], cat: 'Dance', emoji: '💃' },
      { kw: ['drama', 'theatre', 'theater', 'play', 'natak'], cat: 'Drama', emoji: '🎭' },
      { kw: ['art', 'painting', 'gallery', 'exhibition'], cat: 'Art', emoji: '🎨' },
      { kw: ['ngo', 'charity', 'donation', 'volunteer'], cat: 'NGO', emoji: '🤝' },
      { kw: ['government', 'govt', 'sarkari'], cat: 'Government', emoji: '🏛️' },
      { kw: ['local', 'farmer', 'market'], cat: 'Local', emoji: '🏪' },
    ];
    for (const c of categories) {
      if (c.kw.some(kw => cmd.includes(kw)) && (cmd.includes('show') || cmd.includes('event') || cmd.includes('category') || cmd.includes('open') || c.kw.some(kw => cmd === kw))) {
        navigate(`/?cat=${c.cat}`);
        speak(`Showing ${c.cat} events`);
        showToast(`${c.emoji} Showing ${c.cat} Events`);
        return;
      }
    }

    // ═══════════ LOCATION / NEARBY COMMANDS ═══════════
    if (['near me', 'nearby', 'events near', 'close to me', 'around me'].some(kw => cmd.includes(kw))) {
      if (locationCity) {
        navigate(`/?city=${locationCity}`);
        speak(`Showing events near you in ${locationCity}`);
        showToast(`📍 Events near ${locationCity}`);
      } else {
        detectLocation();
        speak('Detecting your location. Please wait.');
        setResponse('Detecting your location...');
      }
      return;
    }

    // "events in [city]"
    const cityMatch = cmd.match(/(?:events? in|show me|in)\s+(mumbai|delhi|bangalore|chennai|kolkata|hyderabad|pune|jaipur|goa|kochi|ahmedabad|udaipur|bhubaneswar|rishikesh)/i);
    if (cityMatch) {
      const city = cityMatch[1].charAt(0).toUpperCase() + cityMatch[1].slice(1);
      navigate(`/?city=${city}`);
      speak(`Showing events in ${city}`);
      showToast(`📍 Events in ${city}`);
      return;
    }

    // ═══════════ SEARCH / FIND COMMANDS ═══════════
    const searchMatch = cmd.match(/(?:search|find|look for|show me)\s+(.+)/i);
    if (searchMatch) {
      const query = searchMatch[1].replace(/events?|tickets?|for|the/gi, '').trim();
      navigate(`/?search=${encodeURIComponent(query)}`);
      speak(`Searching for ${query}`);
      showToast(`🔍 Searching: ${query}`);
      return;
    }

    // ═══════════ BOOK / BUY COMMANDS ═══════════
    if (['book', 'buy ticket', 'get ticket', 'purchase'].some(kw => cmd.includes(kw))) {
      const eventName = cmd.replace(/book|buy|get|ticket|tickets|for|a|the|purchase|me/gi, '').trim();
      if (eventName) {
        try {
          const res = await api.get('/events');
          const events = res.data.events || [];
          const match = events.find(e => e.title?.toLowerCase().includes(eventName.toLowerCase()));
          if (match) {
            navigate(`/events/${match._id}`);
            speak(`Opening ${match.title}. You can select seats and book from there.`);
            showToast(`🎫 Opening: ${match.title}`);
            setResponse(`Found "${match.title}" — Opening booking page...`);
          } else {
            navigate(`/?search=${encodeURIComponent(eventName)}`);
            speak(`I couldn't find an exact match, but I'm searching for ${eventName}`);
            showToast(`🔍 Searching: ${eventName}`);
          }
        } catch {
          speak('Sorry, I had trouble connecting to the server');
          showToast('⚠️ Connection error', 'error');
        }
      } else {
        navigate('/');
        speak('Please tell me which event you want to book. For example, say Book Coldplay');
        showToast('🎫 Which event to book?');
      }
      return;
    }

    // ═══════════ PRICE / FREE COMMANDS ═══════════
    if (['free event', 'free ticket', 'no cost', 'free'].some(kw => cmd.includes(kw))) {
      navigate('/?price=free');
      speak('Showing free events');
      showToast('🆓 Showing Free Events');
      return;
    }
    if (cmd.includes('cheap') || cmd.includes('budget') || cmd.includes('under 500')) {
      navigate('/?price=0');
      speak('Showing budget-friendly events under 500 rupees');
      showToast('💰 Budget Events (Under ₹500)');
      return;
    }
    if (cmd.includes('expensive') || cmd.includes('premium') || cmd.includes('vip')) {
      navigate('/?price=4');
      speak('Showing premium events above 5000 rupees');
      showToast('💎 Premium Events (₹5000+)');
      return;
    }

    // ═══════════ HELP / INFO COMMANDS ═══════════
    if (['help', 'what can you do', 'commands', 'options'].some(kw => cmd.includes(kw))) {
      speak('I can help you navigate the app, search for events, book tickets, show events near you, filter by category and price, and much more. Try saying Show music events, or Book ticket for Coldplay, or Events near me.');
      showToast('💡 Voice Commands Available');
      setResponse('Try: "Show music events", "Events near me", "Book Coldplay", "Free events", "Events in Mumbai"');
      return;
    }

    // ═══════════ SET LOCATION COMMAND ═══════════
    if (['set location', 'set my location', 'update location', 'change location', 'my location', 'detect location', 'where am i'].some(kw => cmd.includes(kw))) {
      detectLocation();
      speak('Detecting your location now');
      return;
    }

    // ═══════════ EXPLORE / ALL EVENTS ═══════════
    if (['explore', 'all events', 'show all', 'show events', 'browse'].some(kw => cmd.includes(kw))) {
      navigate('/');
      const el = document.getElementById('events-section');
      if (el) setTimeout(() => el.scrollIntoView({ behavior: 'smooth' }), 300);
      speak('Here are all the events');
      showToast('🎭 Exploring All Events');
      return;
    }

    // ═══════════ TRENDING ═══════════
    if (['trending', 'popular', 'hot', 'best', 'top events'].some(kw => cmd.includes(kw))) {
      navigate('/');
      speak('Showing trending events');
      showToast('🔥 Trending Events');
      return;
    }

    // ═══════════ FALLBACK — try as search ═══════════
    if (cmd.length > 2) {
      navigate(`/?search=${encodeURIComponent(cmd)}`);
      speak(`Searching for ${cmd}`);
      showToast(`🔍 Searching: ${cmd}`);
      setResponse(`Searching for "${cmd}"...`);
      return;
    }

    speak("Sorry, I didn't understand that. Try saying Help to see what I can do.");
    showToast(`❓ Didn't catch "${text}"`, 'error');
  }, [navigate, locationCity]);

  const startListening = () => {
    if (!supported) { showToast('🚫 Use Chrome or Edge for voice', 'error'); return; }
    if (isListening) { recognitionRef.current?.stop(); return; }

    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const rec = new SR();
    recognitionRef.current = rec;
    transcriptRef.current = '';
    setResponse('');

    rec.continuous = false;
    rec.interimResults = true;
    rec.lang = 'en-IN';

    rec.onstart = () => { setIsListening(true); setLiveText(''); };

    rec.onresult = (e) => {
      let interim = '';
      let final = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        const t = e.results[i][0].transcript;
        if (e.results[i].isFinal) final += t;
        else interim += t;
      }
      const current = final || interim;
      transcriptRef.current = current;
      setLiveText(current);
    };

    rec.onerror = (e) => {
      setIsListening(false);
      setLiveText('');
      if (e.error === 'not-allowed') showToast('🎤 Microphone access denied', 'error');
      else if (e.error === 'no-speech') showToast('🔇 No speech detected', 'error');
      else showToast('⚠️ Error: ' + e.error, 'error');
    };

    rec.onend = () => {
      setIsListening(false);
      setLiveText('');
      if (transcriptRef.current.trim()) {
        handleCommand(transcriptRef.current);
      }
    };

    try {
      rec.start();
      setTimeout(() => { if (recognitionRef.current) recognitionRef.current.stop(); }, 8000);
    } catch (e) { console.error(e); }
  };

  return (
    <>
      {/* Toast notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -30, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -30, x: '-50%' }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="fixed top-20 left-1/2 z-[200] flex items-center gap-3 px-5 py-3 rounded-full shadow-2xl border"
            style={{
              background: toastType === 'success'
                ? 'linear-gradient(135deg, rgba(124,58,237,0.95), rgba(219,39,119,0.95))'
                : 'rgba(30,10,10,0.95)',
              borderColor: toastType === 'success' ? 'rgba(167,139,250,0.4)' : 'rgba(239,68,68,0.4)',
              backdropFilter: 'blur(20px)',
              boxShadow: toastType === 'success'
                ? '0 0 30px rgba(139,92,246,0.4)'
                : '0 0 30px rgba(239,68,68,0.2)',
            }}
          >
            <span className="text-white font-semibold text-sm">{toast}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Listening Bubble */}
      <AnimatePresence>
        {isListening && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 20 }}
            className="fixed bottom-28 right-4 sm:bottom-28 sm:right-8 z-[150] w-80 rounded-3xl p-5 border"
            style={{
              background: 'rgba(13,10,25,0.96)',
              borderColor: 'rgba(139,92,246,0.4)',
              backdropFilter: 'blur(24px)',
              boxShadow: '0 0 40px rgba(139,92,246,0.3)',
            }}
          >
            {/* Waveform bars */}
            <div className="flex items-center gap-1.5 mb-3">
              <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
              <span className="text-purple-300 text-xs font-bold tracking-widest uppercase">Listening</span>
              <div className="ml-auto flex gap-1">
                {[1, 2, 3, 4, 5].map(i => (
                  <motion.div
                    key={i}
                    animate={{ scaleY: [0.4, 1.2, 0.4] }}
                    transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.1, ease: 'easeInOut' }}
                    className="w-1 rounded-full origin-bottom"
                    style={{ height: '20px', background: 'linear-gradient(to top, #7C3AED, #EC4899)' }}
                  />
                ))}
              </div>
            </div>

            <p className="text-white font-medium text-base min-h-[28px]">
              {liveText || <span className="text-white/30 italic text-sm">{TIPS[tipIdx]}</span>}
            </p>

            {/* Location badge */}
            {locationCity && (
              <div className="mt-2 flex items-center gap-1.5 text-emerald-400 text-xs">
                <MapPin size={12} /> <span>Location: {locationCity}</span>
              </div>
            )}

            {/* Quick commands */}
            <div className="mt-3 pt-3 border-t border-white/8 flex flex-wrap gap-1.5">
              {['Events near me', 'Music', 'Book ticket', 'Free events', 'Help'].map(cmd => (
                <span key={cmd} className="text-[10px] text-purple-300/60 bg-purple-500/10 border border-purple-500/20 px-2 py-1 rounded-full">
                  "{cmd}"
                </span>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Response Bubble (appears after command) */}
      <AnimatePresence>
        {response && !isListening && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="fixed bottom-28 right-4 sm:bottom-28 sm:right-8 z-[150] w-80 rounded-3xl p-4 border"
            style={{
              background: 'rgba(13,10,25,0.96)',
              borderColor: 'rgba(34,197,94,0.3)',
              backdropFilter: 'blur(24px)',
              boxShadow: '0 0 30px rgba(34,197,94,0.15)',
            }}
          >
            <div className="flex items-center gap-2 mb-2">
              <div className="w-2 h-2 rounded-full bg-emerald-400" />
              <span className="text-emerald-300 text-xs font-bold tracking-widest uppercase">Assistant</span>
            </div>
            <p className="text-white/80 text-sm">{response}</p>
            <button onClick={() => setResponse('')} className="text-white/30 text-xs mt-2 hover:text-white/60">Dismiss</button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FAB Button */}
      <div className="fixed bottom-6 right-4 sm:bottom-8 sm:right-8 z-[150] flex flex-col items-center gap-2">
        {/* Location Pin Button */}
        <motion.button
          onClick={detectLocation}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="w-10 h-10 rounded-full flex items-center justify-center shadow-lg border"
          style={{
            background: locationCity ? 'rgba(34,197,94,0.2)' : 'rgba(255,255,255,0.05)',
            borderColor: locationCity ? 'rgba(34,197,94,0.4)' : 'rgba(255,255,255,0.1)',
          }}
          title={locationCity ? `Location: ${locationCity}` : 'Set my location'}
        >
          <MapPin size={16} className={locationCity ? 'text-emerald-400' : 'text-white/50'} />
        </motion.button>

        {/* Mic Button */}
        <motion.button
          onClick={startListening}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          className="relative w-16 h-16 rounded-full flex items-center justify-center shadow-2xl"
          style={{
            background: isListening
              ? 'linear-gradient(135deg, #EC4899, #7C3AED)'
              : 'linear-gradient(135deg, #7C3AED, #EC4899)',
            boxShadow: isListening
              ? '0 0 30px rgba(236,72,153,0.6), 0 0 60px rgba(236,72,153,0.2)'
              : '0 0 25px rgba(139,92,246,0.5), 0 0 50px rgba(139,92,246,0.15)',
          }}
        >
          {isListening && (
            <>
              <motion.div
                animate={{ scale: [1, 1.8], opacity: [0.6, 0] }}
                transition={{ duration: 1.2, repeat: Infinity }}
                className="absolute inset-0 rounded-full bg-pink-500"
              />
              <motion.div
                animate={{ scale: [1, 2.2], opacity: [0.4, 0] }}
                transition={{ duration: 1.2, repeat: Infinity, delay: 0.3 }}
                className="absolute inset-0 rounded-full bg-purple-500"
              />
            </>
          )}
          {isListening
            ? <MicOff size={26} className="text-white relative z-10" />
            : <Mic size={26} className="text-white relative z-10" />
          }
        </motion.button>

        {/* Tooltip */}
        {!isListening && (
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            className="absolute right-full mr-3 bottom-4 bg-[rgba(13,10,25,0.95)] border border-white/10 text-white/70 text-xs px-3 py-1.5 rounded-full whitespace-nowrap pointer-events-none"
            style={{ backdropFilter: 'blur(12px)' }}
          >
            Voice Commands
          </motion.div>
        )}
      </div>
    </>
  );
};

export default VoiceAssistant;
