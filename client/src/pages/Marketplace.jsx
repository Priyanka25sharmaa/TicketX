import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import api from '../utils/api';
import CategoryPills from '../components/CategoryPills';
import LoadingSkeleton from '../components/LoadingSkeleton';
import PaymentModal from '../components/PaymentModal';
import ConfettiEffect from '../components/ConfettiEffect';
import { ShoppingCart } from 'lucide-react';
import { AuthContext } from '../context/AuthContext';
import { useContext } from 'react';

const Marketplace = () => {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [purchasing, setPurchasing] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const { user } = useContext(AuthContext);

  useEffect(() => {
    const fetchResaleTickets = async () => {
      try {
        const res = await api.get('/tickets/marketplace');
        setTickets(res.data.tickets || []);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchResaleTickets();
  }, []);

  const filteredTickets = category === 'All' 
    ? tickets 
    : tickets.filter(t => t.event?.category === category);

  const handleBuyClick = (ticket) => {
    if (!user) {
      alert("Please login first to buy a resale ticket.");
      return;
    }
    setSelectedTicket(ticket);
  };

  const handlePaymentConfirm = async (methodId) => {
    setPurchasing(true);
    try {
      // In a real app we'd trigger a razorpay / stripe order here.
      // For this demo, we'll just process it directly with the mock payment method.
      const res = await api.post('/tickets/buy-resale', { ticketId: selectedTicket._id, paymentId: 'demo_resale_' + Date.now() });
      if (res.data.success) {
        setShowConfetti(true);
        setSelectedTicket(null);
        setTickets(tickets.filter(t => t._id !== selectedTicket._id));
        setTimeout(() => setShowConfetti(false), 5000);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Error purchasing resale ticket');
    }
    setPurchasing(false);
  };

  return (
    <div className="min-h-screen bg-page px-4 sm:px-8 max-w-7xl mx-auto pt-6 pb-24">
      <ConfettiEffect trigger={showConfetti} />
      {selectedTicket && (
        <PaymentModal
          isOpen={!!selectedTicket}
          onClose={() => setSelectedTicket(null)}
          amount={selectedTicket.resalePrice}
          eventTitle={selectedTicket.event?.title}
          onConfirm={handlePaymentConfirm}
          isProcessing={purchasing}
        />
      )}
      <div className="mb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-white flex items-center gap-3">
          🏪 Resale Marketplace
        </h1>
        <p className="text-white/60 text-sm mt-2">Buy tickets safely from other fans</p>
      </div>

      <div className="mb-8">
        <CategoryPills active={category} onChange={setCategory} />
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          <LoadingSkeleton type="hero" />
          <LoadingSkeleton type="hero" />
        </div>
      ) : filteredTickets.length === 0 ? (
        <div className="text-center py-20 text-white/50 bg-card rounded-3xl border border-white/5">
          <ShoppingCart size={48} className="mx-auto mb-4 opacity-50" />
          <p className="text-lg">No resale tickets available right now.</p>
          <p className="text-sm mt-1">Check back later or try a different category.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {filteredTickets.map(ticket => (
            <motion.div 
              key={ticket._id}
              whileHover={{ scale: 1.02, y: -5 }}
              className="bg-card rounded-2xl overflow-hidden border border-white/5 flex flex-col group hover:shadow-[0_0_28px_rgba(139,92,246,0.2)] transition-all"
            >
              <div className="w-full h-40 relative">
                <img 
                  src={ticket.event?.image} 
                  alt="" 
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800' }}
                />
                <div className="absolute top-2 right-2 bg-pink/90 backdrop-blur text-white text-xs font-bold px-2 py-1 rounded-md">
                  RESALE
                </div>
              </div>
              
              <div className="p-4 flex flex-col flex-1">
                <h3 className="font-sans font-semibold text-white text-lg leading-tight mb-1 truncate">{ticket.event?.title}</h3>
                <p className="text-xs text-white/50 mb-3">{new Date(ticket.event?.date).toLocaleDateString()} • {ticket.event?.city}</p>
                
                <div className="flex justify-between items-end mt-auto mb-4">
                  <div>
                    <p className="text-[10px] text-white/40 line-through">₹{ticket.purchasePrice || ticket.event?.price}</p>
                    <p className="font-sans font-bold text-2xl text-purple">₹{ticket.resalePrice}</p>
                  </div>
                  <p className="text-[10px] text-white/40">Sold by {ticket.owner?.name?.split(' ')[0] || 'Fan'}</p>
                </div>
                
                <button 
                  onClick={() => handleBuyClick(ticket)} 
                  className="w-full text-center py-3 rounded-full bg-btn-gradient text-white font-semibold text-sm shadow-md hover:shadow-[0_0_15px_rgba(139,92,246,0.4)] transition block"
                >
                  Buy Now
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Marketplace;
