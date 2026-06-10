const express = require('express');
const Event = require('../models/Event');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

let memoryEvents = []; // For fallback

router.get('/', async (req, res, next) => {
  try {
    let events;
    if (req.dbConnected) {
      events = await Event.find({ date: { $gte: new Date() } }).sort({ createdAt: -1, date: 1 });
    } else {
      const now = new Date();
      events = memoryEvents
        .filter(e => new Date(e.date) >= now) // Remove past events
        .sort((a,b) => {
           // Sort by newly created first, then by date
           const aCreated = a.createdAt ? new Date(a.createdAt).getTime() : 0;
           const bCreated = b.createdAt ? new Date(b.createdAt).getTime() : 0;
           if (bCreated !== aCreated) return bCreated - aCreated;
           return new Date(a.date) - new Date(b.date);
        });
    }
    res.json({ success: true, events });
  } catch (err) { next(err); }
});

router.get('/featured', async (req, res, next) => {
  try {
    let events;
    if (req.dbConnected) {
      events = await Event.find({ isFeatured: true }).limit(6);
    } else {
      events = memoryEvents.filter(e => e.isFeatured).slice(0, 6);
    }
    res.json({ success: true, events });
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    let event;
    if (req.dbConnected) {
      event = await Event.findById(req.params.id);
    } else {
      event = memoryEvents.find(e => String(e._id) === req.params.id);
    }
    if (!event) return res.status(404).json({ success: false, message: 'Event not found' });
    res.json({ success: true, event });
  } catch (err) { next(err); }
});

router.get('/category/:cat', async (req, res, next) => {
  try {
    let events;
    if (req.dbConnected) {
      events = await Event.find({ category: req.params.cat });
    } else {
      events = memoryEvents.filter(e => e.category === req.params.cat);
    }
    res.json({ success: true, events });
  } catch (err) { next(err); }
});

router.post('/', authMiddleware, async (req, res, next) => {
  try {
    const eventData = { ...req.body, organizer: req.user.id };
    let event;
    if (req.dbConnected) {
      event = new Event(eventData);
      await event.save();
    } else {
      event = { 
        _id: Date.now().toString(), 
        ...eventData, 
        date: new Date(eventData.date), 
        availableSeats: eventData.totalSeats, 
        createdAt: new Date() 
      };
      memoryEvents.push(event);
    }
    res.json({ success: true, event });
  } catch (err) { next(err); }
});

// Pass memory events to seed data script
router.setMemoryEvents = (events) => { memoryEvents = events; };

// Database Explorer API — for demo/presentation purposes
router.getMemoryEvents = () => memoryEvents;

module.exports = router;
