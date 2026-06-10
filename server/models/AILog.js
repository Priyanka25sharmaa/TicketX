const mongoose = require('mongoose');

const AILogSchema = new mongoose.Schema({
  type: { 
    type: String, 
    enum: ['fraud_flag', 'validation', 'demand_update'] 
  },
  ticketId: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket' },
  eventId: { type: mongoose.Schema.Types.ObjectId, ref: 'Event' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  reason: { type: String },
  metadata: { type: mongoose.Schema.Types.Mixed },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('AILog', AILogSchema);
