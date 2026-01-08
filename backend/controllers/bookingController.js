const db = require('../config/db');

exports.searchRoutes = async (req, res) => {
    const { origin, destination, date } = req.query;

    try {
        let sql = `
            SELECT r.route_id as id, p1.name as origin, p2.name as destination, r.price, r.duration_hours, 
                   s.departure_time, s.arrival_time, b.operator, b.type as bus_type, b.total_seats, s.schedule_id as schedule_id
            FROM routes r
            JOIN provinces p1 ON r.origin_id = p1.province_id
            JOIN provinces p2 ON r.destination_id = p2.province_id
            JOIN schedules s ON r.route_id = s.route_id
            JOIN buses b ON s.bus_id = b.bus_id
            WHERE 1=1
        `;
        const params = [];

        if (origin) {
            sql += ' AND p1.name LIKE ?';
            params.push(`%${origin}%`);
        }
        if (destination) {
            sql += ' AND p2.name LIKE ?';
            params.push(`%${destination}%`);
        }
        if (date) {
            sql += ' AND DATE(s.departure_time) = ?';
            params.push(date);
        } else {
            // If no date provided, show upcoming schedules (e.g. next 7 days or all future)
            sql += ' AND s.departure_time >= NOW()';
        }

        sql += ' ORDER BY s.departure_time ASC';

        const [routes] = await db.execute(sql, params);
        res.json(routes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getPopularRoutes = async (req, res) => {
    try {
        // Fetch specific popular destinations (e.g. Chiang Mai, Phuket, Khon Kaen, Chonburi)
        // We select one schedule per destination to represent the route
        const popularDestinations = ['Chiang Mai', 'Phuket', 'Khon Kaen', 'Chonburi', 'Nakhon Ratchasima', 'Surat Thani'];
        const placeholders = popularDestinations.map(() => '?').join(',');

        const sql = `
            SELECT DISTINCT p2.name as destination, p2.name as name, 
                   r.price, r.duration_hours, p1.name as origin,
                   (SELECT province_id FROM provinces WHERE name = 'Bangkok') as origin_id,
                   p2.province_id as destination_id
            FROM routes r
            JOIN provinces p1 ON r.origin_id = p1.province_id
            JOIN provinces p2 ON r.destination_id = p2.province_id
            WHERE p1.name = 'Bangkok' AND p2.name IN (${placeholders})
            GROUP BY p2.name
        `;

        const [routes] = await db.execute(sql, popularDestinations);

        // Load images from JSON
        const provinceImages = require('../data/provinceImages.json');

        const routesWithImages = routes.map(r => {
            const imgObj = provinceImages.find(img => img.province === r.destination);
            return {
                ...r,
                image: imgObj ? imgObj.image : `https://source.unsplash.com/800x600/?thailand,${r.destination}` // Fallback
            };
        });

        res.json(routesWithImages);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getProvinces = async (req, res) => {
    try {
        const [provinces] = await db.execute('SELECT * FROM provinces ORDER BY name');
        res.json(provinces);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.createBooking = async (req, res) => {
    const { user_id, schedule_id, seat_number } = req.body;

    try {
        // Check if seat is available
        const [existingBooking] = await db.execute(
            'SELECT * FROM bookings WHERE schedule_id = ? AND seat_number = ? AND status != "cancelled"',
            [schedule_id, seat_number]
        );

        if (existingBooking.length > 0) {
            return res.status(400).json({ message: 'Seat already booked' });
        }

        const [result] = await db.execute(
            'INSERT INTO bookings (user_id, schedule_id, seat_number) VALUES (?, ?, ?)',
            [user_id, schedule_id, seat_number]
        );

        res.status(201).json({ message: 'Booking created', bookingId: result.insertId });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getBookingsByUser = async (req, res) => {
    const userId = req.user.id;
    try {
        const [bookings] = await db.execute(`
            SELECT b.booking_id as id, b.seat_number, b.status, b.booking_date,
                   p1.name as origin, p2.name as destination, s.departure_time,
                   pay.payment_status
            FROM bookings b
            JOIN schedules s ON b.schedule_id = s.schedule_id
            JOIN routes r ON s.route_id = r.route_id
            JOIN provinces p1 ON r.origin_id = p1.province_id
            JOIN provinces p2 ON r.destination_id = p2.province_id
            LEFT JOIN payments pay ON b.booking_id = pay.booking_id
            WHERE b.user_id = ?
        `, [userId]);
        res.json(bookings);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

const { generatePromptPayQR } = require('../services/qrcodeService');

exports.processPayment = async (req, res) => {
    const { booking_id, amount, payment_method } = req.body;

    try {
        if (payment_method === 'promptpay') {
            const qrCode = await generatePromptPayQR(amount);
            return res.json({ message: 'QR Code generated', qrCode, status: 'pending' });
        }

        // Mock credit card payment processing
        const paymentStatus = 'paid'; // Assume success for card

        await db.execute(
            'INSERT INTO payments (booking_id, amount, payment_method, payment_status) VALUES (?, ?, ?, ?)',
            [booking_id, amount, payment_method, paymentStatus]
        );

        await db.execute('UPDATE bookings SET status = "confirmed" WHERE booking_id = ?', [booking_id]);

        res.json({ message: 'Payment successful', status: paymentStatus });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
