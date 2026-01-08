const db = require('../config/db');

exports.addBus = async (req, res) => {
    const { bus_number, operator, total_seats, type } = req.body;
    try {
        await db.execute('INSERT INTO buses (bus_number, operator, total_seats, type) VALUES (?, ?, ?, ?)',
            [bus_number, operator, total_seats, type]);
        res.status(201).json({ message: 'Bus added' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.addRoute = async (req, res) => {
    const { origin_id, destination_id, distance_km, duration_hours, price } = req.body;
    try {
        await db.execute('INSERT INTO routes (origin_id, destination_id, distance_km, duration_hours, price) VALUES (?, ?, ?, ?, ?)',
            [origin_id, destination_id, distance_km, duration_hours, price]);
        res.status(201).json({ message: 'Route added' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.addSchedule = async (req, res) => {
    const { route_id, bus_id, departure_time, arrival_time } = req.body;
    try {
        await db.execute('INSERT INTO schedules (route_id, bus_id, departure_time, arrival_time) VALUES (?, ?, ?, ?)',
            [route_id, bus_id, departure_time, arrival_time]);
        res.status(201).json({ message: 'Schedule added' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getBuses = async (req, res) => {
    try {
        const [buses] = await db.execute('SELECT * FROM buses');
        res.json(buses);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getRoutes = async (req, res) => {
    try {
        const [routes] = await db.execute(`
            SELECT r.route_id as id, p1.name as origin, p2.name as destination, r.distance_km, r.duration_hours, r.price
            FROM routes r
            JOIN provinces p1 ON r.origin_id = p1.province_id
            JOIN provinces p2 ON r.destination_id = p2.province_id
        `);
        res.json(routes);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
