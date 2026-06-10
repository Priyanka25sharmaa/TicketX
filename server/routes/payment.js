const express = require('express');
const Razorpay = require('razorpay');
const authMiddleware = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/order', authMiddleware, async (req, res, next) => {
  try {
    const { amount, eventId } = req.body;
    
    if (!process.env.RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID === 'rzp_test_placeholder') {
      // Demo fallback
      return res.json({ 
        success: true, 
        demo: true, 
        orderId: 'demo_' + Date.now(),
        amount: amount * 100
      });
    }

    const instance = new Razorpay({
      key_id: process.env.RAZORPAY_KEY_ID,
      key_secret: process.env.RAZORPAY_KEY_SECRET,
    });

    const options = {
      amount: amount * 100, // amount in the smallest currency unit
      currency: "INR",
      receipt: "receipt_order_" + Date.now(),
    };

    instance.orders.create(options, function(err, order) {
      if (err) {
        return res.status(500).json({ success: false, message: 'Razorpay Error', error: err });
      }
      res.json({ success: true, orderId: order.id, amount: order.amount, demo: false });
    });
  } catch (err) {
    next(err);
  }
});

router.post('/verify', authMiddleware, async (req, res, next) => {
  try {
    // In demo mode we simply assume success
    if (req.body.demo) {
       return res.json({ success: true });
    }

    // For real implementation, you'd verify signature using crypto module
    // const crypto = require('crypto');
    // const hmac = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET);
    // hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    // let expectedSignature = hmac.digest('hex');
    // if (expectedSignature === razorpay_signature) ...

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
