import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Share2, Heart, Clock, MapPin, Users, Star, Sparkles, User, LayoutGrid, Baby, Info, ChevronDown, ChevronUp, FileText, Settings, Mail } from 'lucide-react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import { useTranslation } from '../context/LanguageContext';
import DemandBadge from '../components/DemandBadge';
import MapView from '../components/MapView';
import QRModal from '../components/QRModal';
import ConfettiEffect from '../components/ConfettiEffect';
import PaymentModal from '../components/PaymentModal';
import SeatMap from '../components/SeatMap';
import CarbonFootprint from '../components/CarbonFootprint';

const EventDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  
  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [openFaq, setOpenFaq] = useState(null);
  const [showQR, setShowQR] = useState(false);
  const [ticketData, setTicketData] = useState(null);
  const [purchasing, setPurchasing] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [emailToast, setEmailToast] = useState(null);
  const { t } = useTranslation();

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const res = await api.get(`/events/${id}`);
        setEvent(res.data.event);
      } catch (err) {
        console.error(err);
      }
      setLoading(false);
    };
    fetchEvent();
  }, [id]);

  const proceedBuy = async (paymentId) => {
    const title = event.title?.toLowerCase() || '';
    const isGenAd = event.category === 'NGO' || event.category === 'Local' || event.category === 'Government' || title.includes('adoption') || title.includes('clean') || title.includes('farmer');
    
    const buyRes = await api.post('/tickets/buy', { 
      eventId: event._id, 
      quantity: isGenAd ? quantity : selectedSeats.length, 
      paymentId,
      selectedSeats: isGenAd ? undefined : selectedSeats.map(s => ({ id: s.id, price: s.price }))
    });
    if (buyRes.data.success) {
      setTicketData(buyRes.data.tickets[0]);
      setShowConfetti(true);
      // Show email confirmation toast
      if (buyRes.data.emailSent) {
        setEmailToast(buyRes.data.emailDetails);
        setTimeout(() => setEmailToast(null), 6000);
      }
      setTimeout(() => setShowQR(true), 1500);
    }
  };

  const handlePaymentConfirm = async (methodId) => {
    setShowPaymentModal(false);
    setPurchasing(true);
    try {
      if (methodId === 'demo' || methodId === 'upi' || methodId === 'crypto' || methodId === 'card') {
        // All methods funnel through demo for the presentation
        try {
          const title = event.title?.toLowerCase() || '';
          const isGenAd = event.category === 'NGO' || event.category === 'Local' || event.category === 'Government' || title.includes('adoption') || title.includes('clean') || title.includes('farmer');
          const totalPrice = isGenAd ? (event.price * quantity) : selectedSeats.reduce((sum, s) => sum + s.price, 0);
          const orderRes = await api.post('/payment/order', { amount: totalPrice, eventId: event._id });
          if (orderRes.data.demo) {
            await proceedBuy('demo_pay_' + Date.now());
          } else if (methodId !== 'card') {
            await proceedBuy('demo_pay_' + Date.now());
          } else {
            const options = {
              key: import.meta.env.VITE_RAZORPAY_KEY_ID,
              amount: orderRes.data.amount,
              currency: "INR",
              name: "TicketX",
              description: `Tickets for ${event.title}`,
              order_id: orderRes.data.orderId,
              handler: async function (response) {
                await api.post('/payment/verify', response);
                await proceedBuy(response.razorpay_payment_id);
              },
              prefill: { name: user.name, email: user.email },
              theme: { color: "#8B5CF6" }
            };
            const rzp = new window.Razorpay(options);
            rzp.on('payment.failed', () => { alert("Payment failed"); setPurchasing(false); });
            rzp.open();
          }
        } catch {
          await proceedBuy('demo_pay_' + Date.now());
        }
      }
    } catch (err) {
      console.error(err);
      alert("Error purchasing ticket");
    }
    setPurchasing(false);
  };

  const handleGetTicket = async () => {
    if (!user) return navigate('/login');
    if (event.price === 0 || !event.price) {
      setPurchasing(true);
      try {
        await proceedBuy('free_ticket_' + Date.now());
      } catch (err) {
        console.error(err);
        alert("Error getting ticket");
      }
      setPurchasing(false);
    } else {
      setShowPaymentModal(true);
    }
  };

  if (loading) return (
    <div className="h-screen bg-[#0D0D12] flex items-center justify-center">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-12 h-12 rounded-full border-4 border-purple-500/20 border-t-purple-500"
      />
    </div>
  );
  if (!event) return <div className="h-screen bg-[#0D0D12] flex items-center justify-center text-white">Event not found</div>;

  const title = event.title?.toLowerCase() || '';
  const venue = event.venue?.toLowerCase() || '';
  const isGeneralAdmission = event.category === 'NGO' || event.category === 'Local' || event.category === 'Government' || title.includes('adoption') || title.includes('clean') || title.includes('farmer');

  let layoutMode = 'standard';
  if (event.category === 'Sports' || venue.includes('stadium') || venue.includes('arena')) {
    layoutMode = 'stadium';
  } else if (['Comedy', 'Tech', 'Art', 'Dance', 'Drama', 'Movies'].includes(event.category) || venue.includes('hall') || venue.includes('room') || venue.includes('theatre') || venue.includes('center') || venue.includes('cinema') || venue.includes('auditorium')) {
    layoutMode = 'room';
  }

  return (
    <motion.div 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      className="bg-[#0D0D12] min-h-screen pb-32"
    >
      <ConfettiEffect trigger={showConfetti} />
      <QRModal isOpen={showQR} onClose={() => setShowQR(false)} ticket={ticketData} />
      
      {/* Email Confirmation Toast */}
      <AnimatePresence>
        {emailToast && (
          <motion.div
            initial={{ opacity: 0, y: -60 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -60 }}
            className="fixed top-20 left-1/2 -translate-x-1/2 z-50 bg-emerald-600/90 backdrop-blur-xl border border-emerald-400/30 text-white px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 max-w-md"
          >
            <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0">
              <Mail size={20} />
            </div>
            <div>
              <p className="font-semibold text-sm">📧 Ticket sent to your email!</p>
              <p className="text-emerald-100 text-xs mt-0.5">{emailToast.to}</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <PaymentModal
        isOpen={showPaymentModal}
        onClose={() => setShowPaymentModal(false)}
        amount={isGeneralAdmission ? event.price * quantity : selectedSeats.reduce((sum, s) => sum + s.price, 0)}
        eventTitle={event.title}
        onConfirm={handlePaymentConfirm}
        isProcessing={purchasing}
      />

      {/* Hero Image — Full Bleed with 3D parallax feel */}
      <div className="relative w-full h-[60vh] overflow-hidden">
        <motion.img 
          initial={{ scale: 1.1 }}
          animate={{ scale: 1 }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          src={event.image} 
          alt={event.title} 
          className="w-full h-full object-cover"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800' }}
        />
        {/* Multi-layer gradient */}
        <div className="absolute inset-0 bg-[linear-gradient(to_top,#0D0D12_0%,rgba(13,13,18,0.5)_50%,rgba(13,13,18,0.2)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(139,92,246,0.15),transparent,rgba(236,72,153,0.1))]" />
        
        {/* Floating back button */}
        <motion.button 
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          onClick={() => navigate(-1)} 
          className="absolute top-6 left-4 w-11 h-11 rounded-full bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white z-10 shadow-lg"
        >
          <ArrowLeft size={20} />
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
          className="absolute top-6 right-4 w-11 h-11 rounded-full bg-black/40 backdrop-blur-md border border-white/20 flex items-center justify-center text-white z-10 shadow-lg"
        >
          <Share2 size={20} />
        </motion.button>

        {/* Category pill floating */}
        <motion.div
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
          className="absolute bottom-24 left-4 bg-purple-600/80 backdrop-blur-sm border border-purple-400/30 text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg"
        >
          {event.category}
        </motion.div>
      </div>

      {/* Content */}
      <div className="px-5 -mt-16 relative z-10 max-w-4xl mx-auto">
        <div className="flex justify-between items-start mb-4">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <h1 className="font-display font-bold text-3xl sm:text-4xl text-white leading-tight">{event.title}</h1>
            <div className="flex items-center gap-2 mt-2 text-white/60">
              <MapPin size={14} className="text-pink-400" />
              <p className="font-sans text-sm">{event.venue}, {event.city}</p>
            </div>
          </motion.div>
          <motion.button 
            whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.8 }}
            onClick={() => setSaved(!saved)}
            className="w-12 h-12 rounded-full border border-white/15 bg-white/5 backdrop-blur-sm flex items-center justify-center mt-2"
          >
            <Heart size={22} className={saved ? 'fill-pink-500 text-pink-500' : 'text-white'} />
          </motion.button>
        </div>

        <DemandBadge level={event.demandLevel} seatsLeft={event.availableSeats} />

        {/* Info Cards — Glass style */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
          className="grid grid-cols-3 gap-3 mt-6"
        >
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10 hover:border-purple-500/50 transition group">
            <p className="text-white/40 text-[10px] uppercase tracking-widest mb-1">Price</p>
            <p className="font-bold text-xl text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">{event.price === 0 ? 'Free' : `₹${event.price}`}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10 hover:border-purple-500/50 transition">
            <div className="flex items-center gap-1 mb-1">
              <Clock size={12} className="text-purple-400" />
              <p className="text-white/40 text-[10px] uppercase tracking-widest">Date</p>
            </div>
            <p className="font-semibold text-white text-sm">{new Date(event.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}</p>
          </div>
          <div className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10 hover:border-purple-500/50 transition">
            <div className="flex items-center gap-1 mb-1">
              <Users size={12} className="text-purple-400" />
              <p className="text-white/40 text-[10px] uppercase tracking-widest">Seats</p>
            </div>
            <p className="font-semibold text-white text-sm">{event.availableSeats} left</p>
          </div>
        </motion.div>

        {/* About */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }} className="mt-8">
          <h3 className="font-sans font-semibold text-xl text-white mb-4">About</h3>
          <div className="bg-white/5 border border-white/10 rounded-3xl p-5 shadow-lg">
            <p className="font-sans text-white/70 text-sm leading-relaxed">
              {event.description || "Join us for an unforgettable experience. Book your tickets now before they run out! The most anticipated event of the year brings together amazing performances, great food, and an incredible atmosphere."}
            </p>
          </div>
        </motion.div>

        {/* Highlights */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.27 }} className="mt-10">
          <h3 className="font-sans font-semibold text-xl text-white mb-4">Highlights</h3>
          <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar -mx-5 px-5 sm:mx-0 sm:px-0">
            <div className="min-w-[240px] flex-1 bg-white/5 border border-white/10 rounded-3xl p-5 shrink-0">
              <div className="flex items-center gap-2 mb-3 text-yellow-400">
                <Star size={18} />
                <h4 className="font-semibold text-sm">Why this event stands out</h4>
              </div>
              <p className="text-white/60 text-sm leading-relaxed">Fire meets flair — this is a blockbuster you simply cannot miss!</p>
            </div>
            <div className="min-w-[240px] flex-1 bg-white/5 border border-white/10 rounded-3xl p-5 shrink-0">
              <div className="flex items-center gap-2 mb-3 text-pink-400">
                <Sparkles size={18} />
                <h4 className="font-semibold text-sm">What you'll experience</h4>
              </div>
              <p className="text-white/60 text-sm leading-relaxed">Electric atmosphere, stunning performances, and memories for a lifetime.</p>
            </div>
          </div>
        </motion.div>

        {/* Things to Know */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.29 }} className="mt-8">
          <h3 className="font-sans font-semibold text-xl text-white mb-4">Things to know</h3>
          <div className="bg-white/5 border border-white/10 rounded-3xl p-5 grid grid-cols-1 sm:grid-cols-2 gap-y-4 gap-x-8">
            <div className="flex items-center gap-3 text-white/80">
              <Clock size={16} className="text-purple-400" />
              <span className="text-sm">Duration 3 Hours</span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <User size={16} className="text-purple-400" />
              <span className="text-sm">Ticket needed for ages 2 and above</span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <Info size={16} className="text-purple-400" />
              <span className="text-sm">Entry allowed for all ages</span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <LayoutGrid size={16} className="text-purple-400" />
              <span className="text-sm">Layout {layoutMode === 'stadium' ? 'Stadium' : layoutMode === 'room' ? 'Indoor Room' : 'Outdoor'}</span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <Settings size={16} className="text-purple-400" />
              <span className="text-sm">Seating Arrangement Seated</span>
            </div>
            <div className="flex items-center gap-3 text-white/80">
              <Baby size={16} className="text-purple-400" />
              <span className="text-sm">Kid friendly</span>
            </div>
          </div>
        </motion.div>

        {/* Artist / Performers */}
        {event.artistName && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="mt-6">
            <h3 className="font-sans font-semibold text-lg text-white mb-3">Performers</h3>
            <div className="flex items-center gap-3 bg-white/5 border border-white/10 rounded-2xl p-3 hover:border-purple-500/40 transition">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-lg">
                {event.artistName.charAt(0)}
              </div>
              <div>
                <p className="text-white font-semibold">{event.artistName}</p>
                <p className="text-white/50 text-xs">{event.category} Artist</p>
              </div>
            </div>
          </motion.div>
        )}

        {/* Seat Map */}
        {!isGeneralAdmission && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.35 }} className="mt-8">
            <SeatMap 
              totalSeats={event.totalSeats || 100} 
              availableSeats={event.availableSeats} 
              basePrice={event.price || 0}
              onSelectionChange={setSelectedSeats}
              layoutMode={layoutMode}
              showHeatmap={layoutMode === 'stadium'}
            />
          </motion.div>
        )}

        {/* Carbon Footprint Calculator */}
        <CarbonFootprint 
          userCity={user?.city || 'Delhi'} 
          eventCity={event.city} 
          eventLat={event.lat} 
          eventLng={event.lng} 
        />

        {/* Map */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="mt-10">
          <h3 className="font-sans font-semibold text-xl text-white mb-4">📍 Venue Location</h3>
          <div className="rounded-3xl overflow-hidden border border-white/10 shadow-[0_0_30px_rgba(139,92,246,0.1)]">
            <div className="w-full h-[240px]">
              <MapView lat={event.lat} lng={event.lng} venue={event.venue} />
            </div>
            <div className="bg-white/5 backdrop-blur-xl p-4 flex justify-between items-center border-t border-white/10">
              <div>
                <p className="text-sm text-white font-medium">{event.venue}</p>
                <p className="text-xs text-white/50 mt-0.5">{event.city}, {event.country}</p>
              </div>
              <a 
                href={`https://www.google.com/maps/search/?api=1&query=${event.lat},${event.lng}`} 
                target="_blank" rel="noreferrer"
                className="text-purple-400 text-sm font-medium hover:underline"
              >
                Directions →
              </a>
            </div>
          </div>
        </motion.div>

        {/* More */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.45 }} className="mt-10 mb-8">
          <h3 className="font-sans font-semibold text-xl text-white mb-4">More</h3>
          <div className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden shadow-lg">
            <div 
              className="flex justify-between items-center p-5 border-b border-white/10 cursor-pointer hover:bg-white/5 transition"
              onClick={() => setOpenFaq(openFaq === 'faq' ? null : 'faq')}
            >
              <div className="flex items-center gap-3 text-white">
                <Info size={18} className="text-purple-400" />
                <span className="font-medium text-sm">Frequently asked questions</span>
              </div>
              {openFaq === 'faq' ? <ChevronUp size={20} className="text-white/50" /> : <ChevronDown size={20} className="text-white/50" />}
            </div>
            {openFaq === 'faq' && (
              <div className="p-5 bg-black/20 text-white/70 text-sm leading-relaxed">
                <p className="mb-2"><strong>Q: Is parking available?</strong><br/>A: Yes, paid parking is available near the venue.</p>
                <p><strong>Q: Are tickets refundable?</strong><br/>A: Tickets are non-refundable unless the event is cancelled.</p>
              </div>
            )}

            <div 
              className="flex justify-between items-center p-5 cursor-pointer hover:bg-white/5 transition"
              onClick={() => setOpenFaq(openFaq === 'terms' ? null : 'terms')}
            >
              <div className="flex items-center gap-3 text-white">
                <FileText size={18} className="text-purple-400" />
                <span className="font-medium text-sm">Terms and Conditions</span>
              </div>
              {openFaq === 'terms' ? <ChevronUp size={20} className="text-white/50" /> : <ChevronDown size={20} className="text-white/50" />}
            </div>
            {openFaq === 'terms' && (
              <div className="p-5 bg-black/20 text-white/70 text-sm leading-relaxed border-t border-white/10">
                Please carry a valid ID proof. The organizers hold the right to refuse entry. Outside food and beverages are not allowed inside the venue.
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Sticky Bottom Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-[rgba(13,13,18,0.95)] backdrop-blur-xl border-t border-white/10 p-4 z-40">
        <div className="max-w-4xl mx-auto flex gap-4 items-center">
          {isGeneralAdmission && (
            <div className="flex items-center bg-white/5 border border-white/10 rounded-full h-[52px] px-2">
              <button 
                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 transition font-bold text-lg"
              >−</button>
              <span className="w-8 text-center font-semibold text-white">{quantity}</span>
              <button 
                onClick={() => setQuantity(Math.min(10, Math.min(quantity + 1, event.availableSeats)))}
                className="w-10 h-10 rounded-full flex items-center justify-center text-white hover:bg-white/10 transition font-bold text-lg"
              >+</button>
            </div>
          )}

          {/* Buy Button */}
          <motion.button 
            whileHover={{ scale: (!isGeneralAdmission && selectedSeats.length === 0) ? 1 : 1.02, boxShadow: (!isGeneralAdmission && selectedSeats.length === 0) ? 'none' : '0 0 30px rgba(139,92,246,0.5)' }}
            whileTap={{ scale: (!isGeneralAdmission && selectedSeats.length === 0) ? 1 : 0.98 }}
            onClick={handleGetTicket}
            disabled={purchasing || (!isGeneralAdmission && selectedSeats.length === 0) || (isGeneralAdmission && event.availableSeats < quantity)}
            className="flex-1 h-[52px] rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(139,92,246,0.3)] disabled:opacity-50 disabled:from-purple-900 disabled:to-pink-900 transition-shadow"
          >
            {purchasing ? (
              <><motion.div animate={{ rotate: 360 }} transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }} className="w-5 h-5 rounded-full border-2 border-white/30 border-t-white" /> Processing...</>
            ) : (!isGeneralAdmission && selectedSeats.length === 0) ? 'Select a seat to continue' : (isGeneralAdmission && event.availableSeats < quantity) ? 'Sold Out' : (
              event.price === 0 || !event.price
                ? `Get ${isGeneralAdmission ? quantity : selectedSeats.length} Free Ticket${(isGeneralAdmission ? quantity : selectedSeats.length) > 1 ? 's' : ''}` 
                : `Get ${isGeneralAdmission ? quantity : selectedSeats.length} Ticket${(isGeneralAdmission ? quantity : selectedSeats.length) > 1 ? 's' : ''} • ₹${isGeneralAdmission ? event.price * quantity : selectedSeats.reduce((sum, s) => sum + s.price, 0)}`
            )}
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default EventDetail;
