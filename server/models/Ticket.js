const mongoose = require('mongoose');

const TicketSchema = new mongoose.Schema({
  tokenId: { type: String, required: true, unique: true },
  event: { type: mongoose.Schema.Types.ObjectId, ref: 'Event', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  seatNumber: { type: String },
  purchasePrice: { type: Number },
  resalePrice: { type: Number, default: 0 },
  isResale: { type: Boolean, default: false },
  isTransferred: { type: Boolean, default: false },
  qrData: { type: String },
  status: { 
    type: String, 
    enum: ['active', 'used', 'cancelled'], 
    default: 'active' 
  },
  usedAt: { type: Date },
  transactionHistory: [{
    from: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    to: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    type: { type: String, enum: ['buy', 'resell', 'transfer', 'validate'] },
    amount: { type: Number },
    timestamp: { type: Date, default: Date.now }
  }],
  purchasedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Ticket', TicketSchema);
