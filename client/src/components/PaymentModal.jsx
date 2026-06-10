import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, CreditCard, Smartphone, Bitcoin, Zap, Shield, CheckCircle } from 'lucide-react';

const PaymentModal = ({ isOpen, onClose, amount, eventTitle, onConfirm, isProcessing }) => {
  const [selectedMethod, setSelectedMethod] = useState(null);
  const [step, setStep] = useState('select'); // select | details | processing

  const paymentMethods = [
    {
      id: 'card',
      name: 'Credit / Debit Card',
      desc: 'Visa, Mastercard, Rupay',
      icon: CreditCard,
      color: '#8B5CF6',
      bg: 'from-purple-500/20 to-purple-900/20',
      border: 'border-purple-500/30',
    },
    {
      id: 'upi',
      name: 'UPI Payment',
      desc: 'GPay, PhonePe, Paytm',
      icon: Smartphone,
      color: '#22C55E',
      bg: 'from-green-500/20 to-green-900/20',
      border: 'border-green-500/30',
    },
    {
      id: 'crypto',
      name: 'Crypto Wallet',
      desc: 'ETH, SOL, USDT',
      icon: Bitcoin,
      color: '#F59E0B',
      bg: 'from-amber-500/20 to-amber-900/20',
      border: 'border-amber-500/30',
    },
    {
      id: 'demo',
      name: 'Demo Pay',
      desc: 'Instant simulation (no real payment)',
      icon: Zap,
      color: '#EC4899',
      bg: 'from-pink-500/20 to-pink-900/20',
      border: 'border-pink-500/30',
    },
  ];

  const handleMethodSelect = (method) => {
    setSelectedMethod(method);
    setStep('details');
  };

  const handlePay = () => {
    setStep('processing');
    setTimeout(() => {
      onConfirm(selectedMethod.id);
    }, 1800);
  };

  const handleClose = () => {
    setStep('select');
    setSelectedMethod(null);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={handleClose}
          />

          {/* Modal */}
          <motion.div
            initial={{ y: '100%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '100%', opacity: 0 }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            className="relative w-full sm:max-w-md bg-[#0D0D12] border border-white/10 rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl"
            style={{ boxShadow: '0 -20px 60px rgba(139,92,246,0.15)' }}
          >
            {/* Glow Line */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-purple-600 via-pink-500 to-purple-600" />

            <div className="p-6">
              {/* Header */}
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="font-display text-xl font-bold text-white">
                    {step === 'processing' ? 'Processing...' : 'Choose Payment'}
                  </h2>
                  <p className="text-white/50 text-sm mt-0.5">{eventTitle}</p>
                </div>
                {step !== 'processing' && (
                  <button onClick={handleClose} className="w-9 h-9 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-white/60 hover:text-white transition">
                    <X size={18} />
                  </button>
                )}
              </div>

              {/* Amount display */}
              <div className="bg-white/5 border border-white/10 rounded-2xl p-4 mb-6 flex justify-between items-center">
                <span className="text-white/60 text-sm">Total Amount</span>
                <span className="font-bold text-2xl text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">₹{amount}</span>
              </div>

              <AnimatePresence mode="wait">
                {step === 'select' && (
                  <motion.div
                    key="select"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    className="space-y-3"
                  >
                    {paymentMethods.map((method, idx) => (
                      <motion.button
                        key={method.id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: idx * 0.07 }}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => handleMethodSelect(method)}
                        className={`w-full p-4 rounded-2xl border bg-gradient-to-r ${method.bg} ${method.border} flex items-center gap-4 text-left transition-all hover:shadow-lg`}
                      >
                        <div className="w-11 h-11 rounded-xl flex items-center justify-center" style={{ background: `${method.color}20`, border: `1px solid ${method.color}40` }}>
                          <method.icon size={22} style={{ color: method.color }} />
                        </div>
                        <div>
                          <p className="text-white font-semibold text-sm">{method.name}</p>
                          <p className="text-white/50 text-xs">{method.desc}</p>
                        </div>
                        <div className="ml-auto text-white/30">→</div>
                      </motion.button>
                    ))}
                  </motion.div>
                )}

                {step === 'details' && selectedMethod && (
                  <motion.div
                    key="details"
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }}
                    className="space-y-4"
                  >
                    {selectedMethod.id === 'card' && (
                      <div className="space-y-3">
                        <input placeholder="Card Number" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-purple-500 focus:outline-none placeholder:text-white/30" />
                        <div className="flex gap-3">
                          <input placeholder="MM / YY" className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-purple-500 focus:outline-none placeholder:text-white/30" />
                          <input placeholder="CVV" className="w-24 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-purple-500 focus:outline-none placeholder:text-white/30" />
                        </div>
                        <input placeholder="Cardholder Name" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-purple-500 focus:outline-none placeholder:text-white/30" />
                      </div>
                    )}
                    {selectedMethod.id === 'upi' && (
                      <div className="space-y-4">
                        <input placeholder="Enter UPI ID (e.g. user@gpay)" className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white text-sm focus:border-green-500 focus:outline-none placeholder:text-white/30" />
                        <div className="grid grid-cols-3 gap-3">
                          {['GPay', 'PhonePe', 'Paytm'].map(app => (
                            <button key={app} className="py-3 bg-white/5 border border-white/10 rounded-xl text-white/80 text-sm font-medium hover:bg-white/10 transition">{app}</button>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedMethod.id === 'crypto' && (
                      <div className="space-y-3">
                        <div className="bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 text-center">
                          <div className="w-24 h-24 bg-white rounded-lg mx-auto mb-3 flex items-center justify-center">
                            <Bitcoin size={48} className="text-amber-500" />
                          </div>
                          <p className="text-white/70 text-xs">Scan to pay with crypto wallet</p>
                          <p className="text-white font-mono text-xs mt-1 break-all">0x71C7656EC7ab88b098defB751B7401B5f6d8976F</p>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                          {['ETH', 'SOL', 'USDT'].map(c => (
                            <button key={c} className="py-2 bg-white/5 border border-white/10 rounded-xl text-amber-400 text-sm font-bold hover:bg-white/10 transition">{c}</button>
                          ))}
                        </div>
                      </div>
                    )}
                    {selectedMethod.id === 'demo' && (
                      <div className="bg-pink-500/10 border border-pink-500/20 rounded-2xl p-4 text-center">
                        <Zap size={40} className="text-pink-400 mx-auto mb-3" />
                        <p className="text-white font-semibold">Demo Mode</p>
                        <p className="text-white/60 text-sm mt-1">This will instantly simulate a successful payment. No real money is charged.</p>
                      </div>
                    )}
                    <div className="flex gap-3 pt-2">
                      <button onClick={() => setStep('select')} className="flex-1 py-3 rounded-full border border-white/10 text-white/60 font-medium text-sm hover:bg-white/5 transition">← Back</button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={handlePay}
                        className="flex-1 py-3 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold text-sm shadow-[0_0_20px_rgba(139,92,246,0.4)] hover:shadow-[0_0_30px_rgba(139,92,246,0.6)] transition-shadow"
                      >
                        Pay ₹{amount}
                      </motion.button>
                    </div>
                  </motion.div>
                )}

                {step === 'processing' && (
                  <motion.div
                    key="processing"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-6"
                  >
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                      className="w-16 h-16 rounded-full border-4 border-purple-500/20 border-t-purple-500 mx-auto mb-4"
                    />
                    <p className="text-white font-semibold text-lg">Securing your tickets...</p>
                    <p className="text-white/50 text-sm mt-2">Generating blockchain-verified QR</p>
                    <div className="flex justify-center gap-2 mt-4">
                      {[0, 1, 2].map(i => (
                        <motion.div key={i} className="w-2 h-2 rounded-full bg-purple-500"
                          animate={{ scale: [1, 1.5, 1] }}
                          transition={{ repeat: Infinity, duration: 1, delay: i * 0.2 }}
                        />
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Security badge */}
              {step === 'select' && (
                <div className="mt-4 flex items-center justify-center gap-2 text-white/30 text-xs">
                  <Shield size={12} />
                  <span>256-bit SSL • Blockchain Verified • Zero Fraud</span>
                </div>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default PaymentModal;
