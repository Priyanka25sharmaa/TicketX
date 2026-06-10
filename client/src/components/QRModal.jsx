import React, { useRef } from 'react';
import { motion } from 'framer-motion';
import { X, Download, Share2 } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

const QRModal = ({ isOpen, onClose, ticket }) => {
  const ticketRef = useRef(null);

  if (!isOpen || !ticket) return null;

  const qrDataStr = ticket.qrData || JSON.stringify({ tokenId: ticket.tokenId, isValid: true });
  const shortId = ticket.tokenId.substring(0, 8);

  const downloadPDF = async () => {
    if (ticketRef.current) {
      const canvas = await html2canvas(ticketRef.current, { scale: 2 });
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width / 2, canvas.height / 2]
      });
      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width / 2, canvas.height / 2);
      pdf.save(`ticketx-${shortId}.pdf`);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/88 backdrop-blur-sm p-4">
      <button onClick={onClose} className="absolute top-4 right-4 p-2 bg-white/10 rounded-full text-white hover:bg-white/20">
        <X size={24} />
      </button>

      <motion.div
        initial={{ scale: 0.85, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.85, opacity: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="w-full max-w-sm flex flex-col items-center"
      >
        {/* The Ticket Card to be captured */}
        <div ref={ticketRef} className="bg-white rounded-3xl w-full p-8 shadow-2xl relative overflow-hidden">
          <div className="text-center mb-6">
            <h3 className="text-purple font-display font-bold text-xl mb-1">TicketX</h3>
            <h1 className="text-gray-900 font-display font-bold text-2xl leading-tight">{ticket.event?.title || 'Event Name'}</h1>
            <p className="text-gray-500 text-sm mt-2">{new Date(ticket.event?.date || Date.now()).toLocaleString()}</p>
            <p className="text-gray-500 text-sm">{ticket.event?.venue || 'Venue'}</p>
            {ticket.seatNumber && <p className="text-purple-600 font-bold text-sm mt-1">Seat: {ticket.seatNumber}</p>}
          </div>

          <div className="w-full border-t-2 border-dashed border-gray-300 my-6 relative">
            <div className="absolute -left-10 -top-4 w-8 h-8 bg-black/88 rounded-full"></div>
            <div className="absolute -right-10 -top-4 w-8 h-8 bg-black/88 rounded-full"></div>
          </div>

          <div className="flex flex-col items-center">
            <div className="p-2 bg-white rounded-xl shadow-sm border border-gray-100">
              <QRCodeSVG value={qrDataStr} size={180} />
            </div>
            <p className="font-mono text-gray-400 text-xs mt-3">{shortId}...</p>
            
            <div className="mt-4 bg-green-100 text-green-700 px-4 py-1 rounded-full text-sm font-bold flex items-center gap-1">
              <span>VALID</span> <span className="text-lg leading-none">✓</span>
            </div>
          </div>
        </div>

        <div className="flex gap-4 mt-6 w-full">
          <button onClick={downloadPDF} className="flex-1 py-3 rounded-full border border-purple text-purple bg-purple/10 flex items-center justify-center gap-2 font-medium hover:bg-purple/20 transition">
            <Download size={18} /> PDF
          </button>
          <button className="flex-1 py-3 rounded-full border border-white/30 text-white flex items-center justify-center gap-2 font-medium hover:bg-white/10 transition">
            <Share2 size={18} /> Share
          </button>
        </div>
      </motion.div>
    </div>
  );
};

export default QRModal;
