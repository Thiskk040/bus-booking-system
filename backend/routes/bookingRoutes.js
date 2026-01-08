const express = require('express');
const router = express.Router();
const bookingController = require('../controllers/bookingController'); // Changed to import the whole object
const authMiddleware = require('../middleware/authMiddleware'); // Need to create this

// Search routes
router.get('/routes', bookingController.searchRoutes);

// Get popular routes
router.get('/routes/popular', bookingController.getPopularRoutes); // Added this route

// Get provinces
router.get('/provinces', bookingController.getProvinces);
router.post('/book', authMiddleware, bookingController.createBooking); // Changed to use bookingController.createBooking
router.get('/my-bookings', authMiddleware, bookingController.getBookingsByUser); // Changed to use bookingController.getBookingsByUser
router.post('/payment', authMiddleware, bookingController.processPayment); // Changed to use bookingController.processPayment

module.exports = router;
