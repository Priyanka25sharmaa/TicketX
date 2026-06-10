# TicketX

A COMPLETE, PRODUCTION-READY, DEMO-SAFE full-stack web application.

## Tech Stack
- **Frontend**: React + Vite, Tailwind CSS, Framer Motion, React Router, Axios, React-Leaflet, qrcode.react, jsQR, jsPDF, html2canvas, canvas-confetti, Lucide React.
- **Backend**: Node.js + Express.js, MongoDB Atlas (with in-memory fallback), Mongoose, bcryptjs, jsonwebtoken, uuid, qrcode, razorpay.

## Setup Instructions

1. Ensure you have Node.js installed.
2. Install dependencies:
   ```bash
   npm run install:all
   ```
3. Set up environment variables:
   - Provide a valid `MONGO_URL` in `server/.env` to persist data, otherwise the app falls back to an in-memory mock database.
   - Razorpay keys are optional. If missing, a "Demo Pay" flow handles purchases.
4. Run the application:
   ```bash
   npm start
   ```

## Demo Credentials
- **Email**: `demo@ticketx.com`
- **Password**: `demo123`

## Features
- Cinematic LiveLoop UI with Framer Motion animations.
- Voice Assistant (Bottom right mic button) for navigation and filtering.
- QR Ticket Generation and Validation (`/validate` scanner).
- Resale Marketplace.
- Complete checkout flow with Confetti and PDF download.
