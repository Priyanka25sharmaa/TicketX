require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.use(cors());
app.use(express.json());

let dbConnected = false;

// Attempt MongoDB Connection
if (process.env.MONGO_URL) {
  mongoose.connect(process.env.MONGO_URL)
    .then(() => {
      console.log('MongoDB connected');
      dbConnected = true;
      require('./utils/seedData').seedDB(); 
    })
    .catch(err => {
      console.error('MongoDB connection error. Falling back to in-memory.', err.message);
      require('./utils/seedData').seedMemory(); 
    });
} else {
  console.log('No MONGO_URL provided. Falling back to in-memory.');
  require('./utils/seedData').seedMemory();
}

app.use((req, res, next) => {
  req.dbConnected = dbConnected;
  next();
});

const authRoutes = require('./routes/auth');
const eventsRoutes = require('./routes/events');
const ticketsRoutes = require('./routes/tickets');
const paymentRoutes = require('./routes/payment');

app.use('/api/auth', authRoutes);
app.use('/api/events', eventsRoutes);
app.use('/api/tickets', ticketsRoutes);
app.use('/api/payment', paymentRoutes);

// Database Explorer API — for presentation demo
app.get('/api/db-explorer', (req, res) => {
  const events = eventsRoutes.getMemoryEvents ? eventsRoutes.getMemoryEvents() : [];
  const tickets = ticketsRoutes.getMemoryTickets ? ticketsRoutes.getMemoryTickets() : [];
  
  // Simulated users collection
  const users = [
    { _id: 'demo_user_id', name: 'Ricky Alt', email: 'demo@ticketx.com', city: 'Delhi', avatar: null, createdAt: '2026-01-15T10:00:00Z' },
    { _id: 'user_002', name: 'Priya Sharma', email: 'priya@gmail.com', city: 'Mumbai', avatar: null, createdAt: '2026-02-20T09:00:00Z' },
    { _id: 'user_003', name: 'Rahul Desai', email: 'rahul.d@outlook.com', city: 'Pune', avatar: null, createdAt: '2026-03-05T14:00:00Z' },
    { _id: 'user_004', name: 'Ananya Gupta', email: 'ananya.g@gmail.com', city: 'Bangalore', avatar: null, createdAt: '2026-03-12T11:30:00Z' },
    { _id: 'user_005', name: 'Karan Singh', email: 'karan.singh@yahoo.com', city: 'Jaipur', avatar: null, createdAt: '2026-03-28T16:00:00Z' },
    { _id: 'user_006', name: 'Sneha Patel', email: 'sneha.p@gmail.com', city: 'Ahmedabad', avatar: null, createdAt: '2026-04-02T08:00:00Z' },
    { _id: 'user_007', name: 'Arjun Kumar', email: 'arjun.k@hotmail.com', city: 'Chennai', avatar: null, createdAt: '2026-04-10T12:00:00Z' },
    { _id: 'user_008', name: 'Meera Iyer', email: 'meera.iyer@gmail.com', city: 'Hyderabad', avatar: null, createdAt: '2026-04-18T09:30:00Z' },
  ];

  // Simulated transactions
  const transactions = tickets.slice(0, 10).map((t, i) => ({
    _id: `txn_${i}`,
    ticket: t._id,
    from: i < 5 ? null : `user_00${i % 8 + 1}`,
    to: t.owner?._id || t.owner || 'demo_user_id',
    type: t.isResale ? 'buy_resale' : 'buy',
    amount: t.isResale ? t.resalePrice : t.purchasePrice,
    paymentId: `pay_demo_${Date.now()}_${i}`,
    createdAt: new Date(Date.now() - i * 86400000).toISOString(),
  }));

  res.json({
    success: true,
    dbName: 'ticketx_db',
    engine: 'MongoDB v9.5 (Mongoose ODM)',
    mode: req.dbConnected ? 'MongoDB Atlas (Cloud)' : 'In-Memory (Demo Mode)',
    collections: {
      users: { count: users.length, documents: users },
      events: { count: events.length, documents: events.slice(0, 80) },
      tickets: { count: tickets.length, documents: tickets },
      transactions: { count: transactions.length, documents: transactions },
    }
  });
});

app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
