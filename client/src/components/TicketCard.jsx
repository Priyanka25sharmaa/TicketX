import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { QRCodeSVG } from 'qrcode.react';

const TicketCard = ({ ticket, onListForResale, onTransfer, onDownloadPDF, onViewQR, onCancel }) => {
  const [resalePrice, setResalePrice] = useState('');
  const [transferEmail, setTransferEmail] = useState('');
  const [action, setAction] = useState(null);

  const qrDataStr = ticket.qrData || JSON.stringify({ tokenId: ticket.tokenId, isValid: true });
  const shortId = ticket.tokenId ? ticket.tokenId.substring(0, 8) : '--------';

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="bg-white/5 border border-white/10 rounded-3xl overflow-hidden shadow-lg hover:shadow-[0_0_30px_rgba(139,92,246,0.15)] hover:border-purple-500/30 transition-all duration-300"
    >
      {/* Top gradient line */}
      <div className="h-[2px] bg-gradient-to-r from-purple-600 via-pink-500 to-transparent" />

      {/* Ticket Info Row */}
      <div className="p-4 flex gap-4 items-center">
        <motion.img
          whileHover={{ scale: 1.05 }}
          src={ticket.event?.image}
          alt=""
          className="w-20 h-20 rounded-2xl object-cover border border-white/10 shadow-md flex-shrink-0"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800' }}
        />
        <div className="flex-1 min-w-0">
          <h3 className="font-sans font-semibold text-base text-white truncate">{ticket.event?.title}</h3>
          <p className="font-sans text-xs text-white/50 mt-0.5 truncate">
            {ticket.event?.date ? new Date(ticket.event.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }) : '—'} • {ticket.event?.venue}
          </p>
          <div className="flex items-center gap-2 mt-1.5">
            <p className="font-mono text-[10px] text-white/25 bg-white/5 px-2 py-0.5 rounded-full inline-block">#{shortId}</p>
            {ticket.seatNumber && <p className="font-sans text-[10px] text-purple-300 font-bold bg-purple-500/20 px-2 py-0.5 rounded-full inline-block">Seat: {ticket.seatNumber}</p>}
          </div>
        </div>
        <div className="flex flex-col items-end gap-2 flex-shrink-0">
          {ticket.status === 'active' && <div className="px-2.5 py-1 rounded-full bg-green-500/15 border border-green-500/30 text-green-400 text-[10px] font-bold tracking-wider">ACTIVE</div>}
          {ticket.status === 'used' && <div className="px-2.5 py-1 rounded-full bg-gray-500/15 border border-gray-500/30 text-gray-400 text-[10px] font-bold tracking-wider">USED</div>}
          {ticket.isResale && <div className="px-2.5 py-1 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-bold tracking-wider">RESALE</div>}
          <p className="text-white/70 font-bold text-sm">₹{ticket.purchasePrice || ticket.event?.price || '—'}</p>
        </div>
      </div>

      {/* QR + Actions Panel */}
      <div className="border-t border-white/8 bg-white/3 p-4">
        <div className="flex flex-col sm:flex-row gap-5 items-center sm:items-start">
          {/* QR Code */}
          <div className="flex flex-col items-center gap-2 flex-shrink-0">
            <div className="p-2.5 bg-white rounded-xl shadow-md">
              <QRCodeSVG value={qrDataStr} size={90} />
            </div>
            <button
              onClick={() => onViewQR && onViewQR(ticket)}
              className="text-[11px] text-purple-400 font-medium hover:text-purple-300 transition"
            >
              View Full QR ↗
            </button>
          </div>

          {/* Actions */}
          <div className="flex-1 w-full space-y-2.5">
            <button
              onClick={() => onDownloadPDF && onDownloadPDF(ticket)}
              className="w-full py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm font-medium hover:bg-white/10 transition text-white"
            >
              📥 Download PDF Ticket
            </button>

            {ticket.status === 'active' && !ticket.isResale && (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setAction(action === 'resale' ? null : 'resale')}
                  className={`py-2.5 rounded-xl text-xs font-semibold transition border ${action === 'resale' ? 'bg-purple-600 border-purple-500 text-white' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}`}
                >
                  💰 List Resale
                </button>
                <button
                  onClick={() => setAction(action === 'transfer' ? null : 'transfer')}
                  className={`py-2.5 rounded-xl text-xs font-semibold transition border ${action === 'transfer' ? 'bg-pink-600 border-pink-500 text-white' : 'bg-white/5 border-white/10 text-white/70 hover:bg-white/10'}`}
                >
                  🔄 Transfer
                </button>
                <button
                  onClick={() => onCancel && onCancel(ticket._id)}
                  className="col-span-2 py-2.5 rounded-xl text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20 transition"
                >
                  ✕ Cancel & Refund (₹{Math.floor((ticket.purchasePrice || ticket.event?.price || 0) * 0.9)})
                </button>
                <p className="col-span-2 text-center text-[10px] text-white/25">* 10% cancellation fee applies</p>
              </div>
            )}

            {ticket.isResale && (
              <div className="text-center p-3 bg-purple-600/10 border border-purple-500/20 rounded-xl">
                <p className="text-sm text-purple-300 font-medium">Listed for resale at ₹{ticket.resalePrice}</p>
              </div>
            )}

            {/* Inline Forms */}
            <AnimatePresence>
              {action === 'resale' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <div className="flex gap-2 pt-1">
                    <input
                      type="number"
                      placeholder="Your resale price (₹)"
                      value={resalePrice}
                      onChange={(e) => setResalePrice(e.target.value)}
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:border-purple-500 focus:outline-none placeholder:text-white/30"
                    />
                    <button
                      onClick={() => { onListForResale(ticket._id, resalePrice); setAction(null); }}
                      className="bg-purple-600 hover:bg-purple-500 px-4 py-2 rounded-xl text-sm font-bold text-white transition"
                    >List</button>
                  </div>
                </motion.div>
              )}
              {action === 'transfer' && (
                <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                  <div className="flex gap-2 pt-1">
                    <input
                      type="email"
                      placeholder="Recipient email address"
                      value={transferEmail}
                      onChange={(e) => setTransferEmail(e.target.value)}
                      className="flex-1 bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 text-sm text-white focus:border-pink-500 focus:outline-none placeholder:text-white/30"
                    />
                    <button
                      onClick={() => { onTransfer(ticket._id, transferEmail); setAction(null); }}
                      className="bg-pink-600 hover:bg-pink-500 px-4 py-2 rounded-xl text-sm font-bold text-white transition"
                    >Send</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default TicketCard;
