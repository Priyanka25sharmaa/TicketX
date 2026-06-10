const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const User = require('../models/User');
const Event = require('../models/Event');
const Ticket = require('../models/Ticket');
const { v4: uuidv4 } = require('uuid');

let memoryEvents = [];
let memoryUsers = [];

const eventSeedData = [
  { title: "Sunburn Festival 2026", category: "Music", city: "Pune", date: "2026-05-10T20:00:00Z", price: 2999, lat: 18.52, lng: 73.86, demandLevel: "High", isFeatured: true, totalSeats: 1000, availableSeats: 150, image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800" },
  { title: "Coldplay World Tour", category: "Music", city: "Mumbai", date: "2026-06-15T19:00:00Z", price: 4999, lat: 19.08, lng: 72.88, demandLevel: "High", isFeatured: true, totalSeats: 5000, availableSeats: 500, image: "https://images.unsplash.com/photo-1540039155732-d6881bc334cc?w=800" },
  { title: "Google I/O India", category: "Tech", city: "Bangalore", date: "2026-05-22T09:00:00Z", price: 999, lat: 12.97, lng: 77.59, demandLevel: "Medium", isFeatured: true, totalSeats: 2000, availableSeats: 800, image: "https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=800" },
  { title: "IPL Final Watch Party", category: "Sports", city: "Mumbai", date: "2026-05-25T18:00:00Z", price: 499, lat: 19.04, lng: 72.85, demandLevel: "High", isFeatured: true, totalSeats: 500, availableSeats: 50, image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800" },
  { title: "Zakir Khan Live", category: "Comedy", city: "Delhi", date: "2026-07-04T20:30:00Z", price: 799, lat: 28.61, lng: 77.21, demandLevel: "Medium", isFeatured: true, totalSeats: 800, availableSeats: 400, image: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800" },
  { title: "India Food Festival", category: "Food", city: "Jaipur", date: "2026-06-15T12:00:00Z", price: 299, lat: 26.91, lng: 75.79, demandLevel: "Low", isFeatured: true, totalSeats: 2000, availableSeats: 1800, image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800" },
  { title: "AR Rahman Concert", category: "Music", city: "Chennai", date: "2026-07-20T19:00:00Z", price: 1999, lat: 13.08, lng: 80.27, demandLevel: "High", isFeatured: false, totalSeats: 3000, availableSeats: 200, image: "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=800" },
  { title: "Arijit Singh Live", category: "Music", city: "Kolkata", date: "2026-08-05T20:00:00Z", price: 2499, lat: 22.57, lng: 88.36, demandLevel: "High", isFeatured: false, totalSeats: 4000, availableSeats: 350, image: "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=800" },
  { title: "TechSpark Summit", category: "Tech", city: "Hyderabad", date: "2026-06-10T10:00:00Z", price: 1499, lat: 17.39, lng: 78.49, demandLevel: "Medium", isFeatured: false, totalSeats: 1000, availableSeats: 450, image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800" },
  { title: "Comedy Nights Bachao", category: "Comedy", city: "Pune", date: "2026-07-12T21:00:00Z", price: 599, lat: 18.52, lng: 73.86, demandLevel: "Medium", isFeatured: false, totalSeats: 600, availableSeats: 250, image: "https://images.unsplash.com/photo-1527224857830-43a7ace8526d?w=800" },
  // 10 more events...
  { title: "Neha Kakkar Live", category: "Music", city: "Delhi", date: "2026-08-18T19:30:00Z", price: 1299, lat: 28.70, lng: 77.10, demandLevel: "High", isFeatured: false, totalSeats: 2000, availableSeats: 100, image: "https://images.unsplash.com/photo-1493225457284-06f25ce78d28?w=800" },
  { title: "Startup India Expo", category: "Tech", city: "Delhi", date: "2026-09-05T09:00:00Z", price: 499, lat: 28.63, lng: 77.22, demandLevel: "Medium", isFeatured: false, totalSeats: 3000, availableSeats: 1500, image: "https://images.unsplash.com/photo-1556761175-5973dc0f32b7?w=800" },
  { title: "Mumbai Street Food Fest", category: "Food", city: "Mumbai", date: "2026-07-28T16:00:00Z", price: 199, lat: 18.96, lng: 72.82, demandLevel: "Low", isFeatured: false, totalSeats: 5000, availableSeats: 4500, image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800" },
  { title: "Pro Kabaddi Live", category: "Sports", city: "Jaipur", date: "2026-08-22T20:00:00Z", price: 399, lat: 26.92, lng: 75.80, demandLevel: "Medium", isFeatured: false, totalSeats: 2000, availableSeats: 800, image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800" },
  { title: "Dua Lipa India Tour", category: "Music", city: "Bangalore", date: "2026-09-15T19:00:00Z", price: 5999, lat: 12.96, lng: 77.64, demandLevel: "High", isFeatured: false, totalSeats: 8000, availableSeats: 200, image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800" },
  { title: "AI/ML Conference", category: "Tech", city: "Pune", date: "2026-09-20T10:00:00Z", price: 1999, lat: 18.56, lng: 73.90, demandLevel: "Medium", isFeatured: false, totalSeats: 1000, availableSeats: 400, image: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800" },
  { title: "Stand-Up Masala", category: "Comedy", city: "Hyderabad", date: "2026-08-30T21:00:00Z", price: 499, lat: 17.44, lng: 78.50, demandLevel: "Low", isFeatured: false, totalSeats: 500, availableSeats: 400, image: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800" },
  { title: "Kerala Food & Art Fest", category: "Food", city: "Kochi", date: "2026-10-05T11:00:00Z", price: 399, lat: 9.93, lng: 76.27, demandLevel: "Medium", isFeatured: false, totalSeats: 1500, availableSeats: 600, image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800" },
  { title: "Pro Wrestling India", category: "Sports", city: "Delhi", date: "2026-10-10T18:00:00Z", price: 799, lat: 28.56, lng: 77.34, demandLevel: "High", isFeatured: false, totalSeats: 3000, availableSeats: 100, image: "https://images.unsplash.com/photo-1540747913346-19e32dc3e97e?w=800" },
  { title: "DJ Hardik Live", category: "Music", city: "Goa", date: "2026-10-18T22:00:00Z", price: 1499, lat: 15.30, lng: 74.01, demandLevel: "High", isFeatured: false, totalSeats: 2000, availableSeats: 50, image: "https://images.unsplash.com/photo-1470229722913-7c0e2dbbafd3?w=800" },
  { title: "Ed Sheeran Tour", category: "Music", city: "Mumbai", date: "2026-11-05T20:00:00Z", price: 6999, lat: 19.01, lng: 72.85, demandLevel: "High", isFeatured: true, totalSeats: 6000, availableSeats: 120, image: "https://images.unsplash.com/photo-1540039155732-d6881bc334cc?w=800" },
  { title: "India Game Developer Conference", category: "Tech", city: "Hyderabad", date: "2026-11-15T09:00:00Z", price: 1299, lat: 17.41, lng: 78.47, demandLevel: "Medium", isFeatured: false, totalSeats: 1500, availableSeats: 800, image: "https://images.unsplash.com/photo-1556761175-5973dc0f32b7?w=800" },
  { title: "Kolkata Book Fair", category: "Food", city: "Kolkata", date: "2026-12-01T10:00:00Z", price: 99, lat: 22.56, lng: 88.36, demandLevel: "High", isFeatured: false, totalSeats: 10000, availableSeats: 4000, image: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=800" },
  { title: "ReactJS Global Summit", category: "Tech", city: "Bangalore", date: "2026-12-10T09:00:00Z", price: 2999, lat: 12.97, lng: 77.59, demandLevel: "High", isFeatured: true, totalSeats: 2500, availableSeats: 300, image: "https://images.unsplash.com/photo-1540575467063-178a50c2df87?w=800" },
  { title: "NYE Beach Party", category: "Music", city: "Goa", date: "2026-12-31T20:00:00Z", price: 3499, lat: 15.29, lng: 73.96, demandLevel: "High", isFeatured: true, totalSeats: 5000, availableSeats: 1000, image: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=800" },
  { title: "Marathon 2027 Kickoff", category: "Sports", city: "Mumbai", date: "2027-01-10T06:00:00Z", price: 499, lat: 19.07, lng: 72.87, demandLevel: "Medium", isFeatured: false, totalSeats: 10000, availableSeats: 8000, image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?w=800" },
  { title: "Vir Das Comedy Special", category: "Comedy", city: "Pune", date: "2027-01-20T21:00:00Z", price: 999, lat: 18.52, lng: 73.85, demandLevel: "High", isFeatured: false, totalSeats: 1200, availableSeats: 150, image: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800" },
  { title: "Taco Fest India", category: "Food", city: "Delhi", date: "2027-02-05T12:00:00Z", price: 299, lat: 28.61, lng: 77.20, demandLevel: "Low", isFeatured: false, totalSeats: 3000, availableSeats: 2500, image: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800" },
  { title: "Blockchain Expo", category: "Tech", city: "Hyderabad", date: "2027-02-15T10:00:00Z", price: 1499, lat: 17.40, lng: 78.48, demandLevel: "Medium", isFeatured: false, totalSeats: 2000, availableSeats: 1200, image: "https://images.unsplash.com/photo-1526304640581-d334cdbbf45e?w=800" },
  { title: "Indie Rock Night", category: "Music", city: "Bangalore", date: "2027-03-01T20:00:00Z", price: 699, lat: 12.93, lng: 77.62, demandLevel: "Low", isFeatured: false, totalSeats: 800, availableSeats: 600, image: "https://images.unsplash.com/photo-1493225457284-06f25ce78d28?w=800" },
  { title: "Gourmet Dessert Tasting", category: "Food", city: "Mumbai", date: "2027-03-12T14:00:00Z", price: 1299, lat: 19.06, lng: 72.83, demandLevel: "High", isFeatured: false, totalSeats: 300, availableSeats: 20, image: "https://images.unsplash.com/photo-1551024601-bec78aea704b?w=800" },
  { title: "International Yoga Day Retreat", category: "Sports", city: "Rishikesh", date: "2027-06-21T06:00:00Z", price: 4999, lat: 30.10, lng: 78.29, demandLevel: "High", isFeatured: true, totalSeats: 500, availableSeats: 50, image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=800" },
  { title: "Cybersecurity Summit", category: "Tech", city: "Delhi", date: "2027-04-10T09:00:00Z", price: 3999, lat: 28.53, lng: 77.20, demandLevel: "Medium", isFeatured: false, totalSeats: 1500, availableSeats: 600, image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800" },
  { title: "Jazz under the Stars", category: "Music", city: "Pune", date: "2027-04-20T19:00:00Z", price: 1599, lat: 18.53, lng: 73.84, demandLevel: "Medium", isFeatured: false, totalSeats: 1000, availableSeats: 300, image: "https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=800" },
  { title: "National Chess Championship", category: "Sports", city: "Chennai", date: "2027-05-05T10:00:00Z", price: 299, lat: 13.04, lng: 80.24, demandLevel: "Low", isFeatured: false, totalSeats: 2000, availableSeats: 1800, image: "https://images.unsplash.com/photo-1529699211952-734e80c4d42b?w=800" },
  { title: "Vegan Food Festival", category: "Food", city: "Bangalore", date: "2027-05-15T11:00:00Z", price: 199, lat: 12.95, lng: 77.60, demandLevel: "Medium", isFeatured: false, totalSeats: 4000, availableSeats: 2500, image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=800" },
  { title: "Open Mic Night", category: "Comedy", city: "Mumbai", date: "2027-05-25T20:00:00Z", price: 399, lat: 19.05, lng: 72.84, demandLevel: "Low", isFeatured: false, totalSeats: 200, availableSeats: 150, image: "https://images.unsplash.com/photo-1585699324551-f6c309eedeca?w=800" },
  { title: "Design Patterns Workshop", category: "Tech", city: "Remote", date: "2027-06-05T10:00:00Z", price: 999, lat: 0, lng: 0, demandLevel: "High", isFeatured: false, totalSeats: 5000, availableSeats: 400, image: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800" },
  // Local, NGO & Govt Events
  { title: "Beach Cleanup Drive by GreenEarth", category: "NGO", city: "Mumbai", date: "2026-05-18T07:00:00Z", price: 0, lat: 19.10, lng: 72.82, demandLevel: "Low", isFeatured: true, totalSeats: 500, availableSeats: 450, image: "https://images.unsplash.com/photo-1618477461853-cf6ed80fbfc9?w=800" },
  { title: "Govt Polio Vaccination Camp", category: "Government", city: "Delhi", date: "2026-05-20T09:00:00Z", price: 0, lat: 28.62, lng: 77.20, demandLevel: "High", isFeatured: false, totalSeats: 2000, availableSeats: 150, image: "https://images.unsplash.com/photo-1584362917165-526a968579e8?w=800" },
  { title: "Local Farmers Organic Market", category: "Local", city: "Pune", date: "2026-05-22T08:00:00Z", price: 50, lat: 18.52, lng: 73.85, demandLevel: "Medium", isFeatured: false, totalSeats: 1000, availableSeats: 800, image: "https://images.unsplash.com/photo-1488459716781-31db52582fe9?w=800" },
  { title: "Smile NGO Blood Donation Camp", category: "NGO", city: "Bangalore", date: "2026-05-24T10:00:00Z", price: 0, lat: 12.97, lng: 77.59, demandLevel: "Medium", isFeatured: true, totalSeats: 300, availableSeats: 120, image: "https://images.unsplash.com/photo-1615461066159-fea0960485d5?w=800" },
  { title: "Govt Women Empowerment Workshop", category: "Government", city: "Hyderabad", date: "2026-05-28T11:00:00Z", price: 0, lat: 17.38, lng: 78.48, demandLevel: "High", isFeatured: false, totalSeats: 500, availableSeats: 50, image: "https://images.unsplash.com/photo-1573164713988-8665fc963095?w=800" },
  { title: "Stray Dog Adoption Drive", category: "NGO", city: "Chennai", date: "2026-05-30T10:00:00Z", price: 0, lat: 13.08, lng: 80.27, demandLevel: "Low", isFeatured: false, totalSeats: 200, availableSeats: 180, image: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800" },
  { title: "Govt Digital India Seminar", category: "Government", city: "Jaipur", date: "2026-06-02T10:00:00Z", price: 0, lat: 26.91, lng: 75.78, demandLevel: "Medium", isFeatured: true, totalSeats: 1000, availableSeats: 400, image: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=800" },
  { title: "Local Art & Craft Exhibition", category: "Local", city: "Kolkata", date: "2026-06-05T10:00:00Z", price: 100, lat: 22.57, lng: 88.36, demandLevel: "Medium", isFeatured: false, totalSeats: 1000, availableSeats: 600, image: "https://images.unsplash.com/photo-1544531586-fde5298cdd40?w=800" },
  { title: "Tree Planting by GreenEarth", category: "NGO", city: "Goa", date: "2026-06-10T08:00:00Z", price: 0, lat: 15.29, lng: 73.96, demandLevel: "Low", isFeatured: false, totalSeats: 500, availableSeats: 300, image: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?w=800" },
  { title: "Govt Career Counseling for Youth", category: "Government", city: "Mumbai", date: "2026-06-15T09:00:00Z", price: 0, lat: 19.01, lng: 72.85, demandLevel: "High", isFeatured: false, totalSeats: 2000, availableSeats: 200, image: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d?w=800" },
  // Movies
  { title: "Pushpa 3: The Rampage", category: "Movies", city: "Mumbai", date: "2026-06-20T18:00:00Z", price: 350, lat: 19.07, lng: 72.87, demandLevel: "High", isFeatured: true, totalSeats: 300, availableSeats: 40, venue: "PVR INOX Nexus Mall", image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=800" },
  { title: "Jawan 2 — First Day First Show", category: "Movies", city: "Delhi", date: "2026-07-04T09:00:00Z", price: 499, lat: 28.63, lng: 77.22, demandLevel: "High", isFeatured: true, totalSeats: 250, availableSeats: 20, venue: "PVR Director's Cut Ambience", image: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800" },
  { title: "Stree 3 — Horror Comedy Night", category: "Movies", city: "Jaipur", date: "2026-07-18T20:30:00Z", price: 250, lat: 26.91, lng: 75.79, demandLevel: "Medium", isFeatured: false, totalSeats: 200, availableSeats: 100, venue: "Raj Mandir Cinema", image: "https://images.unsplash.com/photo-1440404653325-ab127d49abc1?w=800" },
  { title: "KGF Chapter 3 — IMAX Premiere", category: "Movies", city: "Bangalore", date: "2026-08-01T19:00:00Z", price: 600, lat: 12.97, lng: 77.59, demandLevel: "High", isFeatured: true, totalSeats: 350, availableSeats: 30, venue: "INOX Garuda Mall IMAX", image: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=800" },
  { title: "Brahmastra Part 2 — Dev", category: "Movies", city: "Mumbai", date: "2026-08-15T18:00:00Z", price: 450, lat: 19.02, lng: 72.84, demandLevel: "Medium", isFeatured: false, totalSeats: 280, availableSeats: 150, venue: "PVR IMAX Lower Parel", image: "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?w=800" },
  { title: "Animal Park — Advance Booking", category: "Movies", city: "Hyderabad", date: "2026-09-05T20:00:00Z", price: 380, lat: 17.39, lng: 78.49, demandLevel: "High", isFeatured: false, totalSeats: 300, availableSeats: 60, venue: "AMB Cinemas Gachibowli", image: "https://images.unsplash.com/photo-1478720568477-152d9b164e26?w=800" },
  // Dance
  { title: "Kathak Mahotsav — Classical Evening", category: "Dance", city: "Jaipur", date: "2026-06-10T18:30:00Z", price: 599, lat: 26.92, lng: 75.78, demandLevel: "Medium", isFeatured: true, totalSeats: 400, availableSeats: 200, venue: "Jawahar Kala Kendra", image: "https://images.unsplash.com/photo-1508807526345-15e9b5f4eaff?w=800" },
  { title: "Ghoomar Dance Festival", category: "Dance", city: "Udaipur", date: "2026-06-25T19:00:00Z", price: 799, lat: 24.58, lng: 73.68, demandLevel: "High", isFeatured: true, totalSeats: 500, availableSeats: 80, venue: "City Palace Courtyard", image: "https://images.unsplash.com/photo-1504609813442-a8924e83f76e?w=800" },
  { title: "Kuchipudi Night — Nritya Kala", category: "Dance", city: "Hyderabad", date: "2026-07-08T19:00:00Z", price: 499, lat: 17.44, lng: 78.47, demandLevel: "Medium", isFeatured: false, totalSeats: 350, availableSeats: 180, venue: "Ravindra Bharathi", image: "https://images.unsplash.com/photo-1547153760-18fc86c1ae08?w=800" },
  { title: "Bharatanatyam Recital — Natya Tarangini", category: "Dance", city: "Chennai", date: "2026-07-20T18:00:00Z", price: 399, lat: 13.06, lng: 80.25, demandLevel: "Medium", isFeatured: false, totalSeats: 300, availableSeats: 150, venue: "Music Academy Chennai", image: "https://images.unsplash.com/photo-1535525153412-5a42439a210d?w=800" },
  { title: "Odissi Dance Festival — Mangalajodi", category: "Dance", city: "Bhubaneswar", date: "2026-08-12T18:30:00Z", price: 350, lat: 20.27, lng: 85.84, demandLevel: "Low", isFeatured: false, totalSeats: 250, availableSeats: 200, venue: "Rabindra Mandap", image: "https://images.unsplash.com/photo-1504609813442-a8924e83f76e?w=800" },
  { title: "Garba Raas Dandiya Night", category: "Dance", city: "Ahmedabad", date: "2026-10-02T20:00:00Z", price: 699, lat: 23.02, lng: 72.57, demandLevel: "High", isFeatured: true, totalSeats: 2000, availableSeats: 300, venue: "GMDC Ground", image: "https://images.unsplash.com/photo-1547153760-18fc86c1ae08?w=800" },
  // Drama
  { title: "Mughal-e-Azam — The Musical", category: "Drama", city: "Mumbai", date: "2026-06-18T19:30:00Z", price: 1299, lat: 19.02, lng: 72.83, demandLevel: "High", isFeatured: true, totalSeats: 800, availableSeats: 100, venue: "NCPA Tata Theatre", image: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800" },
  { title: "Hamlet — Hindi Adaptation", category: "Drama", city: "Delhi", date: "2026-07-05T19:00:00Z", price: 499, lat: 28.61, lng: 77.21, demandLevel: "Medium", isFeatured: false, totalSeats: 400, availableSeats: 250, venue: "National School of Drama", image: "https://images.unsplash.com/photo-1503095396549-807759245b35?w=800" },
  { title: "Andha Yug — Classic Theatre", category: "Drama", city: "Pune", date: "2026-07-22T20:00:00Z", price: 599, lat: 18.52, lng: 73.86, demandLevel: "Medium", isFeatured: false, totalSeats: 350, availableSeats: 200, venue: "Bal Gandharva Rang Mandir", image: "https://images.unsplash.com/photo-1460723237483-7a6dc9d0b212?w=800" },
  { title: "Chanakya — A Political Drama", category: "Drama", city: "Jaipur", date: "2026-08-10T19:00:00Z", price: 399, lat: 26.91, lng: 75.79, demandLevel: "Low", isFeatured: false, totalSeats: 300, availableSeats: 220, venue: "Birla Auditorium", image: "https://images.unsplash.com/photo-1507676184212-d03ab07a01bf?w=800" },
  { title: "Devdas — The Stage Play", category: "Drama", city: "Kolkata", date: "2026-09-01T19:30:00Z", price: 799, lat: 22.57, lng: 88.36, demandLevel: "High", isFeatured: true, totalSeats: 600, availableSeats: 50, venue: "Academy of Fine Arts", image: "https://images.unsplash.com/photo-1503095396549-807759245b35?w=800" }
];

const seedDB = async () => {
  try {
    const eventCount = await Event.countDocuments();
    if (eventCount === 0) {
      console.log('Seeding Events into Database...');
      await Event.insertMany(eventSeedData);
    }

    const userCount = await User.countDocuments({ email: 'demo@ticketx.com' });
    if (userCount === 0) {
      console.log('Seeding Demo User...');
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash("demo123", salt);
      const user = new User({
        name: "Ricky Alt", email: "demo@ticketx.com", password: hashedPassword, city: "Delhi"
      });
      await user.save();
      
      const firstEvent = await Event.findOne();
      if (firstEvent) {
        for(let i=0; i<2; i++){
          const ticket = new Ticket({
            tokenId: uuidv4(),
            event: firstEvent._id,
            owner: user._id,
            purchasePrice: firstEvent.price,
            qrData: JSON.stringify({ tokenId: uuidv4(), isValid: true })
          });
          await ticket.save();
        }
      }
    }
  } catch (err) {
    console.error('Seeding DB failed:', err.message);
  }
};

const seedMemory = () => {
  if (memoryEvents.length === 0) {
    console.log('Seeding Events into Memory...');
    memoryEvents = eventSeedData.map((e, index) => ({ _id: "evt_" + index, ...e, date: new Date(e.date) }));
    require('../routes/events').setMemoryEvents(memoryEvents);

    // Seed tickets for demo user
    const firstEvent = memoryEvents[0];
    const ticketsRouter = require('../routes/tickets');
    const memoryTickets = [];
    for(let i=0; i<2; i++){
      memoryTickets.push({
        _id: 'ticket_' + i,
        tokenId: uuidv4(),
        event: firstEvent,
        owner: 'demo_user_id',
        purchasePrice: firstEvent.price,
        status: 'active',
        isResale: false,
        qrData: JSON.stringify({ tokenId: uuidv4(), isValid: true }),
        transactionHistory: [{
          from: null,
          to: 'demo_user_id',
          type: 'buy',
          amount: firstEvent.price,
          timestamp: new Date()
        }]
      });
    }
    
    // Seed 15 resale tickets
    const firstNames = ['Alex', 'Sam', 'Priya', 'Rahul', 'Ananya', 'Rohan', 'Sneha', 'Karan', 'Neha', 'Arjun', 'Simran', 'Vikram', 'Meera', 'Aditya', 'Kavya'];
    const lastNames = ['Fan', 'Seller', 'Verma', 'Desai', 'Gupta', 'Sharma', 'Patel', 'Singh', 'Reddy', 'Kumar', 'Iyer', 'Menon', 'Bose', 'Das', 'Joshi'];
    
    for (let i = 0; i < 15; i++) {
      // Pick a random event from the top 20
      const eventIndex = Math.floor(Math.random() * Math.min(20, memoryEvents.length));
      const resaleEvent = memoryEvents[eventIndex];
      
      // Calculate a random resale price multiplier between 0.6x and 2.5x
      const multiplier = 0.6 + (Math.random() * 1.9);
      const roundedPrice = Math.round((resaleEvent.price * multiplier) / 10) * 10;
      
      memoryTickets.push({
        _id: 'ticket_resale_auto_' + i,
        tokenId: uuidv4(),
        event: resaleEvent,
        owner: { _id: 'other_user_auto_' + i, name: `${firstNames[i]} ${lastNames[i]}` },
        purchasePrice: resaleEvent.price,
        resalePrice: roundedPrice,
        status: 'active',
        isResale: true,
        qrData: JSON.stringify({ tokenId: uuidv4(), isValid: true })
      });
    }

    ticketsRouter.setMemoryTickets(memoryTickets);
  }
};

module.exports = { seedDB, seedMemory, getMemoryEvents: () => memoryEvents };
