const express = require('express');
const router = express.Router();
const { addBus, addRoute, addSchedule, getBuses, getRoutes } = require('../controllers/adminController');
const authMiddleware = require('../middleware/authMiddleware');

// Middleware to check if admin (simplified)
const adminCheck = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        res.status(403).json({ message: 'Admin access required' });
    }
};

router.post('/bus', authMiddleware, adminCheck, addBus);
router.get('/buses', authMiddleware, adminCheck, getBuses);
router.post('/route', authMiddleware, adminCheck, addRoute);
router.get('/routes', authMiddleware, adminCheck, getRoutes);
router.post('/schedule', authMiddleware, adminCheck, addSchedule);

module.exports = router;
