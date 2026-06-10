const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

let memoryUsers = [];


const generateToken = (user) => {
  return jwt.sign({ id: user._id }, process.env.JWT_SECRET || 'ticketx_super_secret_2026_jwt', { expiresIn: '7d' });
};

router.post('/signup', async (req, res, next) => {
  try {
    const { name, email, password, city } = req.body;
    let user = req.dbConnected ? await User.findOne({ email }) : null;
    if (user) return res.status(400).json({ success: false, message: 'User already exists' });

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    if (req.dbConnected) {
      user = new User({ name, email, password: hashedPassword, city });
      await user.save();
    } else {
      user = { _id: Date.now().toString(), name, email, password: hashedPassword, city };
      memoryUsers.push(user);
    }

    const token = generateToken(user);
    res.json({ success: true, token, user: { id: user._id, name, email, city } });
  } catch (error) {
    next(error);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    
    // In-memory fallback support
    let user;
    if (req.dbConnected) {
      user = await User.findOne({ email });
    } else {
      user = memoryUsers.find(u => u.email === email);
      if (!user && email === 'demo@ticketx.com' && password === 'demo123') {
        user = { _id: 'demo_user_id', name: 'Ricky Alt', email, password: await bcrypt.hash('demo123', 10), city: 'Delhi' };
        memoryUsers.push(user);
      }
    }

    if (!user) return res.status(400).json({ success: false, message: 'Invalid credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ success: false, message: 'Invalid credentials' });

    const token = generateToken(user);
    res.json({ success: true, token, user: { id: user._id, name: user.name, email, city: user.city } });
  } catch (error) {
    next(error);
  }
});

router.get('/me', authMiddleware, async (req, res, next) => {
  try {
    let user;
    if (req.dbConnected) {
      user = await User.findById(req.user.id).select('-password');
    } else {
      user = memoryUsers.find(u => String(u._id) === req.user.id);
      if (!user && req.user.id === 'demo_user_id') {
         user = { _id: 'demo_user_id', name: 'Ricky Alt', email: 'demo@ticketx.com', city: 'Delhi' };
      }
    }
    res.json({ success: true, user });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
