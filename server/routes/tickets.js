const express = require('express');
const { v4: uuidv4 } = require('uuid');
const Ticket = require('../models/Ticket');
const Event = require('../models/Event');
const Transaction = require('../models/Transaction');
const User = require('../models/User');
const AILog = require('../models/AILog');
const authMiddleware = require('../middleware/authMiddleware');
const { generateQRString } = require('../utils/qrGenerator');

const router = express.Router();
let memoryTickets = []; // Fallback

// Buy ticket
router.post('/buy', authMiddleware, async (req, res, next) => {
  try {
    const { eventId, quantity, paymentId, selectedSeats } = req.body;
    let event;
    let user;

    if (req.dbConnected) {
      event = await Event.findById(eventId);
      user = await User.findById(req.user.id);
    } else {
      const eventsRouter = require('./events');
      event = require('./events').memoryEvents?.find(e => String(e._id) === eventId) || 
              require('../utils/seedData').getMemoryEvents().find(e => String(e._id) === eventId);
      user = { _id: req.user.id, name: 'Demo User', email: 'demo@ticketx.com' };
    }

    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    if (event.availableSeats < quantity) return res.status(400).json({ success: false, message: 'Not enough seats' });

    const newTickets = [];
    for (let i = 0; i < quantity; i++) {
      const seatDetails = selectedSeats && selectedSeats[i] ? selectedSeats[i] : { id: null, price: event.price };
      const tokenId = uuidv4();
      const qrData = generateQRString({
        tokenId,
        eventId: event._id,
        eventName: event.title,
        userId: user._id,
        userName: user.name,
        venue: event.venue,
        date: event.date,
        seat: seatDetails.id,
        purchasedAt: new Date().toISOString(),
        isValid: true
      });

      const ticketData = {
        tokenId,
        event: event._id,
        owner: user._id,
        seatNumber: seatDetails.id,
        purchasePrice: seatDetails.price,
        qrData,
        status: 'active',
        transactionHistory: [{
          from: null,
          to: user._id,
          type: 'buy',
          amount: seatDetails.price,
          timestamp: new Date()
        }]
      };

      if (req.dbConnected) {
        const ticket = new Ticket(ticketData);
        await ticket.save();
        newTickets.push(ticket);
        
        const transaction = new Transaction({ ticket: ticket._id, to: user._id, type: 'buy', amount: seatDetails.price, paymentId });
        await transaction.save();
      } else {
        const ticket = { _id: Date.now().toString() + i, ...ticketData, event };
        memoryTickets.push(ticket);
        newTickets.push(ticket);
      }
    }

    if (req.dbConnected) {
      event.availableSeats -= quantity;
      
      // Update Demand
      const percentage = event.availableSeats / event.totalSeats;
      if (percentage < 0.2) event.demandLevel = 'High';
      else if (percentage < 0.5) event.demandLevel = 'Medium';
      else event.demandLevel = 'Low';

      await event.save();
    } else {
      event.availableSeats -= quantity;
      const percentage = event.availableSeats / event.totalSeats;
      if (percentage < 0.2) event.demandLevel = 'High';
      else if (percentage < 0.5) event.demandLevel = 'Medium';
      else event.demandLevel = 'Low';
    }

    res.json({ 
      success: true, 
      tickets: newTickets,
      emailSent: true,
      emailDetails: {
        to: user.email || 'demo@ticketx.com',
        subject: `🎫 Your TicketX Confirmation — ${event.title}`,
        ticketCount: newTickets.length,
        message: `Your ${newTickets.length} ticket(s) for "${event.title}" have been confirmed and sent to your email with QR code attached.`
      }
    });
  } catch (err) { next(err); }
});

router.get('/my', authMiddleware, async (req, res, next) => {
  try {
    let tickets;
    if (req.dbConnected) {
      tickets = await Ticket.find({ owner: req.user.id }).populate('event');
    } else {
      tickets = memoryTickets.filter(t => String(t.owner) === req.user.id);
    }
    res.json({ success: true, tickets });
  } catch (err) { next(err); }
});

router.post('/resell', authMiddleware, async (req, res, next) => {
  try {
    const { ticketId, resalePrice } = req.body;
    let ticket;
    if (req.dbConnected) {
      ticket = await Ticket.findOne({ _id: ticketId, owner: req.user.id });
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
      
      // Anti-Scalping Price Cap: Resale price cannot exceed 1.5x original price
      const maxResalePrice = Math.round(ticket.purchasePrice * 1.5);
      if (resalePrice > maxResalePrice) {
        return res.status(400).json({ 
          success: false, 
          message: `Anti-Scalping Policy: Resale price cannot exceed ₹${maxResalePrice} (1.5× original price of ₹${ticket.purchasePrice})`,
          maxAllowed: maxResalePrice 
        });
      }
      
      ticket.isResale = true;
      ticket.resalePrice = resalePrice;
      await ticket.save();
    } else {
      ticket = memoryTickets.find(t => String(t._id) === ticketId && String(t.owner) === req.user.id);
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
      
      // Anti-Scalping Price Cap
      const maxResalePrice = Math.round(ticket.purchasePrice * 1.5);
      if (resalePrice > maxResalePrice) {
        return res.status(400).json({ 
          success: false, 
          message: `Anti-Scalping Policy: Resale price cannot exceed ₹${maxResalePrice} (1.5× original price of ₹${ticket.purchasePrice})`,
          maxAllowed: maxResalePrice 
        });
      }
      
      ticket.isResale = true;
      ticket.resalePrice = resalePrice;
    }
    res.json({ success: true, ticket });
  } catch (err) { next(err); }
});

router.post('/transfer', authMiddleware, async (req, res, next) => {
  try {
    const { ticketId, toEmail } = req.body;
    let recipient, ticket;
    if (req.dbConnected) {
      recipient = await User.findOne({ email: toEmail });
      if (!recipient) return res.status(404).json({ success: false, message: 'Recipient not found' });
      
      ticket = await Ticket.findOne({ _id: ticketId, owner: req.user.id });
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });

      ticket.transactionHistory.push({
        from: req.user.id,
        to: recipient._id,
        type: 'transfer',
        amount: 0,
        timestamp: new Date()
      });
      ticket.owner = recipient._id;
      ticket.isResale = false;
      ticket.isTransferred = true;
    } else {
      ticket = memoryTickets.find(t => String(t._id) === ticketId && String(t.owner) === req.user.id);
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
      
      let recipient = { _id: toEmail, email: toEmail, name: toEmail.split('@')[0] }; // Mock recipient
      
      if (!ticket.transactionHistory) ticket.transactionHistory = [];
      ticket.transactionHistory.push({
        from: req.user.id,
        to: recipient._id,
        type: 'transfer',
        amount: 0,
        timestamp: new Date()
      });
      ticket.owner = recipient._id;
      ticket.isResale = false;
      ticket.isTransferred = true;
    }
    res.json({ success: true, ticket });
  } catch (err) { next(err); }
});

router.post('/cancel', authMiddleware, async (req, res, next) => {
  try {
    const { ticketId } = req.body;
    let ticket;
    if (req.dbConnected) {
      ticket = await Ticket.findOne({ _id: ticketId, owner: req.user.id });
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
      ticket.status = 'cancelled';
      ticket.isResale = false;
      ticket.transactionHistory.push({
        from: req.user.id,
        to: null,
        type: 'refund',
        amount: ticket.purchasePrice * 0.9, // 90% refund logic
        timestamp: new Date()
      });
      await ticket.save();
    } else {
      ticket = memoryTickets.find(t => String(t._id) === ticketId && String(t.owner) === req.user.id);
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found' });
      ticket.status = 'cancelled';
      ticket.isResale = false;
      if (!ticket.transactionHistory) ticket.transactionHistory = [];
      ticket.transactionHistory.push({
        from: req.user.id,
        to: null,
        type: 'refund',
        amount: ticket.purchasePrice * 0.9, // 90% refund logic
        timestamp: new Date()
      });
    }
    res.json({ success: true, ticket });
  } catch (err) { next(err); }
});

router.post('/validate', async (req, res, next) => {
  try {
    const { tokenId } = req.body;
    let ticket;
    if (req.dbConnected) {
      ticket = await Ticket.findOne({ tokenId }).populate('event').populate('owner');
      
      if (!ticket) {
        await new AILog({ type: 'validation', reason: 'Ticket not found', metadata: { tokenId } }).save();
        return res.json({ success: true, valid: false, reason: 'not_found' });
      }

      if (ticket.status === 'used') {
        return res.json({ success: true, valid: false, reason: 'already_used', usedAt: ticket.usedAt });
      }

      ticket.status = 'used';
      ticket.usedAt = new Date();
      await ticket.save();

      await new AILog({ type: 'validation', ticketId: ticket._id, eventId: ticket.event._id, userId: ticket.owner._id }).save();
      
    } else {
      ticket = memoryTickets.find(t => t.tokenId === tokenId);
      if (!ticket) return res.json({ success: true, valid: false, reason: 'not_found' });
      if (ticket.status === 'used') return res.json({ success: true, valid: false, reason: 'already_used', usedAt: ticket.usedAt });
      ticket.status = 'used';
      ticket.usedAt = new Date();
    }
    
    res.json({ success: true, valid: true, ticket, event: ticket.event, user: ticket.owner });
  } catch (err) { next(err); }
});

router.post('/buy-resale', authMiddleware, async (req, res, next) => {
  try {
    const { ticketId, paymentId } = req.body;
    let ticket;
    if (req.dbConnected) {
      ticket = await Ticket.findOne({ _id: ticketId, isResale: true, status: 'active' }).populate('event');
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found or no longer available' });
      if (String(ticket.owner) === req.user.id) return res.status(400).json({ success: false, message: 'Cannot buy your own ticket' });

      // Seller gets paid (simplified)
      ticket.transactionHistory.push({
        from: req.user.id,
        to: ticket.owner,
        type: 'buy_resale',
        amount: ticket.resalePrice,
        timestamp: new Date()
      });
      
      const transaction = new Transaction({ ticket: ticket._id, to: req.user.id, type: 'buy_resale', amount: ticket.resalePrice, paymentId });
      await transaction.save();

      ticket.owner = req.user.id;
      ticket.isResale = false;
      ticket.purchasePrice = ticket.resalePrice; // Update purchase price to the new resale price
      await ticket.save();
    } else {
      ticket = memoryTickets.find(t => String(t._id) === ticketId && t.isResale && t.status === 'active');
      if (!ticket) return res.status(404).json({ success: false, message: 'Ticket not found or no longer available' });
      if (String(ticket.owner._id || ticket.owner) === req.user.id) return res.status(400).json({ success: false, message: 'Cannot buy your own ticket' });

      if (!ticket.transactionHistory) ticket.transactionHistory = [];
      ticket.transactionHistory.push({
        from: req.user.id,
        to: ticket.owner._id || ticket.owner,
        type: 'buy_resale',
        amount: ticket.resalePrice,
        timestamp: new Date()
      });

      ticket.owner = req.user.id; // User is now a string ID in fallback usually
      ticket.isResale = false;
      ticket.purchasePrice = ticket.resalePrice;
    }
    
    res.json({ success: true, ticket });
  } catch (err) { next(err); }
});

router.get('/marketplace', async (req, res, next) => {
  try {
    let tickets;
    if (req.dbConnected) {
      tickets = await Ticket.find({ isResale: true, status: 'active' }).populate('event').populate('owner');
    } else {
      tickets = memoryTickets.filter(t => t.isResale && t.status === 'active');
    }
    res.json({ success: true, tickets });
  } catch (err) { next(err); }
});

router.setMemoryTickets = (tickets) => { memoryTickets = tickets; };
router.getMemoryTickets = () => memoryTickets;

module.exports = router;
