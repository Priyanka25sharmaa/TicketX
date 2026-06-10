import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Ticket } from 'lucide-react';

const slides = [
  {
    image: 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=1080',
    title: 'Feel the Pulse of Your City',
    subtitle: 'Discover the best live events happening near you. From underground concerts to massive festivals.'
  },
  {
    image: 'https://images.unsplash.com/photo-1540039155732-d6881bc334cc?w=1080',
    title: 'Skip the Line, Enjoy the Show',
    subtitle: 'Get your digital tickets instantly. Secure blockchain-verified QR codes mean zero fraud.'
  },
  {
    image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=1080',
    title: 'Your All-Access Pass',
    subtitle: 'Join a community of fans. Buy, transfer, and resell tickets securely on our marketplace.'
  }
];

const Onboarding = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    const isOb = localStorage.getItem('txOnboarded');
    if (isOb) {
      navigate('/');
      return;
    }

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 3000);
    return () => clearInterval(interval);
  }, [navigate]);

  const handleComplete = () => {
    localStorage.setItem('txOnboarded', 'true');
    navigate('/');
  };

  return (
    <div className="h-screen w-full relative overflow-hidden bg-page">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '-100%' }}
          transition={{ type: "spring", stiffness: 300, damping: 30 }}
          className="absolute inset-0"
        >
          <img 
            src={slides[currentSlide].image} 
            alt="Onboarding" 
            className="w-full h-full object-cover" 
          />
          <div className="absolute inset-0 bg-[rgba(13,13,18,0.6)] bg-gradient-to-t from-[rgba(13,13,18,1)] via-[rgba(13,13,18,0.4)] to-transparent" />
        </motion.div>
      </AnimatePresence>

      <div className="absolute inset-0 flex flex-col justify-end p-8 pb-16 z-10">
        <div className="flex flex-col items-center text-center max-w-sm mx-auto w-full">
          <div className="flex items-center gap-2 text-purple mb-6 bg-white/10 px-4 py-2 rounded-full backdrop-blur-md">
            <Ticket size={24} />
            <span className="font-sans font-bold text-lg tracking-wider">TicketX</span>
          </div>

          <h1 className="font-display font-bold text-[42px] leading-tight text-white mb-4">
            {slides[currentSlide].title}
          </h1>
          <p className="font-sans text-white/70 text-base mb-8">
            {slides[currentSlide].subtitle}
          </p>

          <div className="flex gap-2 mb-10">
            {slides.map((_, i) => (
              <div 
                key={i} 
                className={`w-2 h-2 rounded-full transition-all duration-300 ${i === currentSlide ? 'bg-white w-6' : 'bg-white/30'}`} 
              />
            ))}
          </div>

          <button 
            onClick={handleComplete}
            className="w-full py-4 rounded-full bg-btn-gradient text-white font-bold text-lg shadow-[0_0_20px_rgba(139,92,246,0.3)] hover:scale-105 transition-transform"
          >
            Discover Now
          </button>
          
          <button onClick={handleComplete} className="mt-4 text-white/45 text-sm font-medium hover:text-white transition">
            Browse Without Signing In &rarr;
          </button>
        </div>
      </div>
    </div>
  );
};

export default Onboarding;
