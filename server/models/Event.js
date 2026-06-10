const mongoose = require('mongoose');

const EventSchema = new mongoose.Schema({
  title: { type: String, required: true },
  artistName: { type: String },
  artistImage: { type: String },
  description: { type: String },
  category: { 
    type: String, 
    enum: ['Music', 'Tech', 'Sports', 'Comedy', 'Food', 'Art', 'Live'],
    default: 'Live'
  },
  date: { type: Date, required: true },
  time: { type: String },
  venue: { type: String },
  city: { type: String },
  country: { type: String, default: 'India' },
  lat: { type: Number, required: true },
  lng: { type: Number, required: true },
  image: { type: String },
  price: { type: Number, required: true },
  totalSeats: { type: Number },
  availableSeats: { type: Number },
  organizer: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  tags: [{ type: String }],
  demandLevel: { 
    type: String, 
    enum: ['High', 'Medium', 'Low'], 
    default: 'Medium' 
  },
  isFeatured: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Event', EventSchema);
