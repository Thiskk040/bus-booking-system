const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

// List of "Big" provinces for 3 rounds/day
const BIG_PROVINCES = [
    'Chiang Mai', 'Phuket', 'Nakhon Ratchasima', 'Khon Kaen', 'Songkhla',
    'Ubon Ratchathani', 'Udon Thani', 'Surat Thani', 'Chonburi', 'Chiang Rai',
    'Nakhon Si Thammarat', 'Phitsanulok', 'Rayong', 'Buriram', 'Sakon Nakhon'
];

async function generateRoutes() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('Connected to MySQL.');

        // 1. Get All Provinces
        const [provinces] = await connection.execute('SELECT * FROM provinces');
        console.log(`Found ${provinces.length} provinces.`);

        const bangkok = provinces.find(p => p.name === 'Bangkok');
        if (!bangkok) {
            console.error('Bangkok not found in provinces! Please ensure provinces are seeded.');
            process.exit(1);
        }

        // 2. Generate Routes and Schedules
        const startDate = new Date(); // Start from today
        const daysToGenerate = 7;

        for (const province of provinces) {
            if (province.id === bangkok.id) continue;

            const isBig = BIG_PROVINCES.includes(province.name);
            const rounds = isBig ? 3 : 2;

            // Standard price/duration logic (mocked)
            // Distance approximation or random for demo
            const distance = Math.floor(Math.random() * 800) + 100; // 100-900km
            const duration = Math.floor(distance / 80) + 1; // Approx 80km/h + 1hr buffer
            const price = Math.floor(distance * 0.8); // 0.8 baht/km

            // --- Outbound: Bangkok -> Province ---
            let [existingRouteOut] = await connection.execute(
                'SELECT id FROM routes WHERE origin_id = ? AND destination_id = ?',
                [bangkok.id, province.id]
            );

            let routeOutId;
            if (existingRouteOut.length > 0) {
                routeOutId = existingRouteOut[0].id;
            } else {
                const [res] = await connection.execute(
                    'INSERT INTO routes (origin_id, destination_id, distance_km, duration_hours, price) VALUES (?, ?, ?, ?, ?)',
                    [bangkok.id, province.id, distance, duration, price]
                );
                routeOutId = res.insertId;
                console.log(`Created Route: Bangkok -> ${province.name}`);
            }

            // Create Schedules for Outbound
            await createSchedulesForRoute(connection, routeOutId, rounds, startDate, daysToGenerate, true);


            // --- Inbound: Province -> Bangkok ---
            let [existingRouteIn] = await connection.execute(
                'SELECT id FROM routes WHERE origin_id = ? AND destination_id = ?',
                [province.id, bangkok.id]
            );

            let routeInId;
            if (existingRouteIn.length > 0) {
                routeInId = existingRouteIn[0].id;
            } else {
                const [res] = await connection.execute(
                    'INSERT INTO routes (origin_id, destination_id, distance_km, duration_hours, price) VALUES (?, ?, ?, ?, ?)',
                    [province.id, bangkok.id, distance, duration, price]
                );
                routeInId = res.insertId;
                console.log(`Created Route: ${province.name} -> Bangkok`);
            }

            // Create Schedules for Inbound
            await createSchedulesForRoute(connection, routeInId, rounds, startDate, daysToGenerate, false);
        }

        console.log('Route generation complete!');
        await connection.end();

    } catch (error) {
        console.error('Error:', error);
    }
}

async function createSchedulesForRoute(connection, routeId, rounds, startDate, days, isOutbound) {
    // Times
    // 2 rounds: 09:00, 20:00
    // 3 rounds: 08:00, 13:00, 21:00
    let times = [];
    if (rounds === 3) {
        times = ['08:00:00', '13:00:00', '21:00:00'];
    } else {
        times = ['09:00:00', '20:00:00'];
    }

    // Reuse a dummy bus or create one? 
    // Creating one bus per route-schedule-instance is overkill. 
    // Let's create one bus per route to simplify, or just pick a random existing bus.
    // For simplicity, let's create a generic bus if not exists for this route, or just 1 bus per route.

    // Check if we have a bus for this route? No mapping table.
    // Let's just create a Bus for this route (simulating a dedicated bus).
    const busNumber = `BUS-${routeId}`;

    // Check/Insert Bus
    let [buses] = await connection.execute('SELECT id FROM buses WHERE bus_number = ?', [busNumber]);
    let busId;
    if (buses.length > 0) {
        busId = buses[0].id;
    } else {
        const [res] = await connection.execute(
            'INSERT INTO buses (bus_number, operator, total_seats, type) VALUES (?, ?, ?, ?)',
            [busNumber, 'Thai Transport Co.', 40, rounds === 3 ? 'VIP' : 'Standard']
        );
        busId = res.insertId;
    }

    // Loop Dates
    for (let i = 0; i < days; i++) {
        const date = new Date(startDate);
        date.setDate(date.getDate() + i);
        const dateStr = date.toISOString().slice(0, 10); // YYYY-MM-DD

        for (const time of times) {
            const departureDateTime = `${dateStr} ${time}`;

            // Calculate Arrival (approx duration)
            // Need duration from route? pass it or query it. 
            // Querying is cleaner but slower. Let's look up route duration.
            const [routeRow] = await connection.execute('SELECT duration_hours FROM routes WHERE id = ?', [routeId]);
            const duration = routeRow[0].duration_hours || 5;

            const depDateObj = new Date(departureDateTime);
            const arrDateObj = new Date(depDateObj.getTime() + duration * 60 * 60 * 1000);

            // Format for MySQL
            const fmt = (d) => d.toISOString().slice(0, 19).replace('T', ' ');

            // Check if schedule exists to avoid dupes on re-run
            const [exists] = await connection.execute(
                'SELECT id FROM schedules WHERE route_id = ? AND departure_time = ?',
                [routeId, fmt(depDateObj)]
            );

            if (exists.length === 0) {
                await connection.execute(
                    'INSERT INTO schedules (route_id, bus_id, departure_time, arrival_time) VALUES (?, ?, ?, ?)',
                    [routeId, busId, fmt(depDateObj), fmt(arrDateObj)]
                );
            }
        }
    }
}

generateRoutes();
