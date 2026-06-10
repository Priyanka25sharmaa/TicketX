import React, { useState, useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';
import api from '../utils/api';
import { AuthContext } from '../context/AuthContext';
import TicketCard from '../components/TicketCard';
import QRModal from '../components/QRModal';
import LoadingSkeleton from '../components/LoadingSkeleton';
import { Ticket, Activity, IndianRupee, Repeat, TrendingUp, ShieldCheck } from 'lucide-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

const AnimatedCounter = ({ value }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const end = parseInt(value, 10);
    if (end === 0) return;
    let timer = setInterval(() => {
      start += Math.ceil(end / 20);
      if (start >= end) { setCount(end); clearInterval(timer); }
      else setCount(start);
    }, 60);
    return () => clearInterval(timer);
  }, [value]);
  return <>{count}</>;
};

const Dashboard = () => {
  const { user, loading: authLoading } = useContext(AuthContext);
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('My Tickets');
  const [tickets, setTickets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qrModalTicket, setQrModalTicket] = useState(null);
  const [cancelTicketId, setCancelTicketId] = useState(null);

  useEffect(() => {
    if (!authLoading && !user) navigate('/login');
  }, [user, authLoading, navigate]);

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      const res = await api.get('/tickets/my');
      const allTickets = res.data.tickets || [];
      setTickets(allTickets);
      const txs = [];
      allTickets.forEach(t => {
        if (t.transactionHistory) {
          t.transactionHistory.forEach(tx => {
            txs.push({ ...tx, event: t.event });
          });
        }
      });
      setTransactions(txs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  if (authLoading || !user) return (
    <div className="h-screen bg-[#0D0D12] flex items-center justify-center">
      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
        className="w-12 h-12 rounded-full border-4 border-purple-500/20 border-t-purple-500"
      />
    </div>
  );

  const handleListResale = async (ticketId, price) => {
    try {
      await api.post('/tickets/resell', { ticketId, resalePrice: Number(price) });
      setTickets(tickets.map(t => t._id === ticketId ? { ...t, isResale: true, resalePrice: Number(price) } : t));
    } catch (err) { alert(err.response?.data?.message || 'Error listing ticket'); }
  };

  const handleTransfer = async (ticketId, toEmail) => {
    try {
      await api.post('/tickets/transfer', { ticketId, toEmail });
      setTickets(tickets.filter(t => t._id !== ticketId));
      alert('Ticket transferred successfully!');
    } catch (err) { alert(err.response?.data?.message || 'Error transferring ticket'); }
  };

  const handleCancelClick = (ticketId) => {
    setCancelTicketId(ticketId);
  };

  const confirmCancel = async () => {
    if (!cancelTicketId) return;
    try {
      await api.post('/tickets/cancel', { ticketId: cancelTicketId });
      alert('Ticket cancelled & refund initiated!');
      setCancelTicketId(null);
      await fetchData(); // Refetch tickets and transactions
    } catch (err) { 
      alert(err.response?.data?.message || 'Error cancelling ticket'); 
      setCancelTicketId(null);
    }
  };

  const stats = [
    { label: 'Active Tickets', value: tickets.filter(t => t.status === 'active' && !t.isResale).length, icon: Ticket, color: 'from-purple-600 to-purple-800' },
    { label: 'Events Attended', value: tickets.filter(t => t.status === 'used').length, icon: Activity, color: 'from-pink-600 to-pink-800' },
    { label: 'Total Spent', value: tickets.reduce((acc, t) => acc + (t.purchasePrice || 0), 0), icon: IndianRupee, color: 'from-blue-600 to-blue-800', prefix: '₹' },
    { label: 'On Resale', value: tickets.filter(t => t.isResale).length, icon: Repeat, color: 'from-amber-600 to-amber-800' },
  ];

  const tabs = ['My Tickets', 'Transactions', 'Resale'];
  const ticketToCancel = cancelTicketId ? tickets.find(t => t._id === cancelTicketId) : null;

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="min-h-screen bg-[#0D0D12] pb-28">
      <QRModal isOpen={!!qrModalTicket} onClose={() => setQrModalTicket(null)} ticket={qrModalTicket} />
      
      <AnimatePresence>
        {ticketToCancel && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-[#12121A] border border-white/10 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative"
            >
              <h2 className="text-xl font-bold text-white mb-2">Cancel Ticket?</h2>
              <p className="text-white/60 text-sm mb-6">Are you sure you want to cancel your ticket for <strong className="text-white">{ticketToCancel.event?.title}</strong>?</p>
              
              <div className="bg-white/5 rounded-2xl p-4 mb-6 space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-white/60">Purchase Price</span>
                  <span className="text-white font-medium">₹{ticketToCancel.purchasePrice || ticketToCancel.event?.price || 0}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-red-400/80">Cancellation Fee (10%)</span>
                  <span className="text-red-400 font-medium">-₹{Math.floor((ticketToCancel.purchasePrice || ticketToCancel.event?.price || 0) * 0.1)}</span>
                </div>
                <div className="h-px bg-white/10 w-full my-2"></div>
                <div className="flex justify-between text-base font-bold">
                  <span className="text-white">Estimated Refund</span>
                  <span className="text-green-400">₹{Math.floor((ticketToCancel.purchasePrice || ticketToCancel.event?.price || 0) * 0.9)}</span>
                </div>
              </div>

              <div className="flex gap-3 w-full">
                <button 
                  onClick={() => setCancelTicketId(null)}
                  className="flex-1 py-3 rounded-full border border-white/20 text-white font-medium hover:bg-white/5 transition"
                >
                  Keep Ticket
                </button>
                <button 
                  onClick={confirmCancel}
                  className="flex-1 py-3 rounded-full bg-red-600 hover:bg-red-500 text-white font-bold shadow-[0_0_20px_rgba(220,38,38,0.3)] transition"
                >
                  Confirm Cancel
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Header with hero gradient */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-transparent to-pink-900/20" />
        <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-purple-500 to-transparent" />
        <div className="relative px-4 pt-8 pb-8 max-w-4xl mx-auto flex items-center gap-5">
          <motion.div
            whileHover={{ scale: 1.05, rotate: 2 }}
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-600 flex items-center justify-center text-white font-bold text-3xl shadow-[0_0_30px_rgba(139,92,246,0.4)] border border-purple-400/30 flex-shrink-0"
          >
            {user.name?.charAt(0)}
          </motion.div>
          <div>
            <h1 className="font-display text-2xl text-white font-bold">{user.name}</h1>
            <p className="text-white/50 text-sm mt-0.5">{user.email}</p>
            <div className="flex items-center gap-1.5 mt-2">
              <ShieldCheck size={12} className="text-green-400" />
              <span className="text-xs text-green-400 font-medium">Verified TicketX Member</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="max-w-4xl mx-auto px-4 -mt-2">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {stats.map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
              whileHover={{ y: -4, scale: 1.02 }}
              className="bg-white/5 backdrop-blur-xl rounded-2xl p-4 border border-white/10 hover:border-purple-500/30 transition-all cursor-default"
            >
              <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center mb-3`}>
                <stat.icon size={16} className="text-white" />
              </div>
              <div className="font-bold text-2xl text-white">
                {stat.prefix || ''}<AnimatedCounter value={stat.value} />
              </div>
              <div className="text-xs text-white/40 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Tabs */}
      <div className="max-w-4xl mx-auto px-4 mt-8 mb-6">
        <div className="flex gap-1 bg-white/5 border border-white/10 rounded-2xl p-1">
          {tabs.map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-2.5 text-sm font-medium rounded-xl transition-all relative ${activeTab === tab ? 'text-white' : 'text-white/40 hover:text-white/70'}`}
            >
              {activeTab === tab && (
                <motion.div layoutId="dashboard-tab" className="absolute inset-0 bg-gradient-to-r from-purple-600/80 to-pink-600/80 rounded-xl" />
              )}
              <span className="relative z-10">{tab}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="max-w-4xl mx-auto px-4">
        {loading ? (
          <div className="space-y-4">
            <LoadingSkeleton type="list" />
            <LoadingSkeleton type="list" />
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {activeTab === 'My Tickets' && (
              <motion.div key="tickets" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                {tickets.filter(t => t.status !== 'cancelled').length === 0 ? (
                  <div className="text-center py-16 bg-white/3 rounded-3xl border border-white/5">
                    <Ticket size={48} className="mx-auto mb-4 text-white/20" />
                    <p className="text-white/50 text-lg font-medium">No tickets yet</p>
                    <p className="text-white/30 text-sm mt-1">Browse events to get started</p>
                    <button onClick={() => navigate('/')} className="mt-4 px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white text-sm font-medium">
                      Browse Events
                    </button>
                  </div>
                ) : (
                  tickets.filter(t => t.status !== 'cancelled').map((ticket, i) => (
                    <motion.div key={ticket._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                      <TicketCard
                        ticket={ticket}
                        onListForResale={handleListResale}
                        onTransfer={handleTransfer}
                        onCancel={handleCancelClick}
                        onViewQR={(t) => setQrModalTicket(t)}
                        onDownloadPDF={(t) => setQrModalTicket(t)}
                      />
                    </motion.div>
                  ))
                )}
              </motion.div>
            )}

            {activeTab === 'Transactions' && (
              <motion.div key="tx" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                className="bg-white/3 border border-white/8 rounded-3xl overflow-hidden"
              >
                <table className="w-full text-left text-sm text-white/70">
                  <thead className="bg-white/5 text-white font-medium border-b border-white/10">
                    <tr>
                      <th className="p-4">Date</th>
                      <th className="p-4 hidden sm:table-cell">Event</th>
                      <th className="p-4">Type</th>
                      <th className="p-4">Amount</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transactions.map((tx, idx) => (
                      <tr key={idx} className="border-b border-white/5 hover:bg-white/3 transition">
                        <td className="p-4 text-xs">{new Date(tx.timestamp).toLocaleDateString()}</td>
                        <td className="p-4 hidden sm:table-cell text-white text-xs truncate max-w-[180px]">{tx.event?.title}</td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-[10px] font-bold border ${
                            tx.type === 'buy' ? 'bg-green-500/20 text-green-400 border-green-500/30' :
                            tx.type === 'refund' ? 'bg-amber-500/20 text-amber-400 border-amber-500/30' :
                            'bg-pink-500/20 text-pink-400 border-pink-500/30'
                          }`}>{tx.type?.toUpperCase()}</span>
                        </td>
                        <td className="p-4 text-white font-bold">{tx.amount ? `₹${tx.amount}` : '—'}</td>
                      </tr>
                    ))}
                    {transactions.length === 0 && (
                      <tr><td colSpan="4" className="text-center p-8 text-white/30">No transactions yet</td></tr>
                    )}
                  </tbody>
                </table>
              </motion.div>
            )}

            {activeTab === 'Resale' && (
              <motion.div key="resale" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="space-y-4">
                {tickets.filter(t => t.isResale).length === 0 ? (
                  <div className="text-center py-16 bg-white/3 rounded-3xl border border-white/5">
                    <TrendingUp size={48} className="mx-auto mb-4 text-white/20" />
                    <p className="text-white/50 text-lg font-medium">No resale listings</p>
                    <p className="text-white/30 text-sm mt-1">List your tickets to sell them at a profit</p>
                  </div>
                ) : (
                  tickets.filter(t => t.isResale).map((ticket, i) => (
                    <motion.div key={ticket._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}>
                      <TicketCard ticket={ticket} onListForResale={handleListResale} onTransfer={handleTransfer} onCancel={handleCancelClick} onViewQR={setQrModalTicket} />
                    </motion.div>
                  ))
                )}
              </motion.div>
            )}
          </AnimatePresence>
        )}
      </div>
    </motion.div>
  );
};

export default Dashboard;
