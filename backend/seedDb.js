const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

// Province Data (Approximate distances/prices/durations from Bangkok)
// Source: General estimation for seeding purposes
const provinces = [
    { name: 'Bangkok', dist: 0, hours: 0, price: 0 }, // Hub
    // North
    { name: 'Chiang Mai', dist: 696, hours: 10, price: 650 },
    { name: 'Chiang Rai', dist: 789, hours: 12, price: 750 },
    { name: 'Lampang', dist: 600, hours: 9, price: 550 },
    { name: 'Lamphun', dist: 670, hours: 9.5, price: 600 },
    { name: 'Mae Hong Son', dist: 900, hours: 15, price: 900 },
    { name: 'Nan', dist: 668, hours: 10, price: 600 },
    { name: 'Phayao', dist: 720, hours: 11, price: 680 },
    { name: 'Phrae', dist: 555, hours: 8, price: 500 },
    { name: 'Uttaradit', dist: 490, hours: 7, price: 450 },
    // Northeast (Isan)
    { name: 'Amnat Charoen', dist: 585, hours: 9, price: 550 },
    { name: 'Bueng Kan', dist: 750, hours: 12, price: 700 },
    { name: 'Buriram', dist: 410, hours: 6, price: 400 },
    { name: 'Chaiyaphum', dist: 340, hours: 5.5, price: 350 },
    { name: 'Kalasin', dist: 520, hours: 8, price: 500 },
    { name: 'Khon Kaen', dist: 450, hours: 7, price: 450 },
    { name: 'Loei', dist: 520, hours: 8.5, price: 500 },
    { name: 'Maha Sarakham', dist: 475, hours: 7.5, price: 480 },
    { name: 'Mukdahan', dist: 650, hours: 10, price: 600 },
    { name: 'Nakhon Phanom', dist: 740, hours: 11.5, price: 700 },
    { name: 'Nakhon Ratchasima', dist: 260, hours: 4, price: 250 },
    { name: 'Nong Bua Lamphu', dist: 510, hours: 8, price: 500 },
    { name: 'Nong Khai', dist: 615, hours: 10, price: 600 },
    { name: 'Roi Et', dist: 510, hours: 8, price: 500 },
    { name: 'Sakon Nakhon', dist: 647, hours: 10.5, price: 620 },
    { name: 'Sisaket', dist: 570, hours: 9, price: 550 },
    { name: 'Surin', dist: 457, hours: 7, price: 450 },
    { name: 'Ubon Ratchathani', dist: 630, hours: 10, price: 600 },
    { name: 'Udon Thani', dist: 564, hours: 9, price: 550 },
    { name: 'Yasothon', dist: 530, hours: 8.5, price: 520 },
    // Central
    { name: 'Ang Thong', dist: 105, hours: 2, price: 120 },
    { name: 'Chai Nat', dist: 194, hours: 3, price: 180 },
    { name: 'Kamphaeng Phet', dist: 358, hours: 5, price: 350 },
    { name: 'Lopburi', dist: 153, hours: 2.5, price: 150 },
    { name: 'Nakhon Nayok', dist: 107, hours: 2, price: 120 },
    { name: 'Nakhon Pathom', dist: 56, hours: 1, price: 80 },
    { name: 'Nakhon Sawan', dist: 240, hours: 3.5, price: 240 },
    { name: 'Nonthaburi', dist: 20, hours: 0.5, price: 50 },
    { name: 'Pathum Thani', dist: 46, hours: 1, price: 60 },
    { name: 'Phetchabun', dist: 346, hours: 5.5, price: 350 },
    { name: 'Phichit', dist: 344, hours: 5, price: 340 },
    { name: 'Phitsanulok', dist: 377, hours: 5.5, price: 380 },
    { name: 'Phra Nakhon Si Ayutthaya', dist: 80, hours: 1.5, price: 100 },
    { name: 'Samut Prakan', dist: 30, hours: 0.5, price: 50 },
    { name: 'Samut Sakhon', dist: 36, hours: 0.5, price: 50 },
    { name: 'Samut Songkhram', dist: 63, hours: 1, price: 80 },
    { name: 'Saraburi', dist: 108, hours: 2, price: 120 },
    { name: 'Sing Buri', dist: 142, hours: 2.5, price: 150 },
    { name: 'Sukhothai', dist: 427, hours: 6.5, price: 420 },
    { name: 'Suphan Buri', dist: 100, hours: 2, price: 120 },
    { name: 'Uthai Thani', dist: 219, hours: 3.5, price: 220 },
    // East
    { name: 'Chachoengsao', dist: 82, hours: 1.5, price: 100 },
    { name: 'Chanthaburi', dist: 245, hours: 4, price: 250 },
    { name: 'Chonburi', dist: 80, hours: 1.5, price: 100 },
    { name: 'Prachinburi', dist: 135, hours: 2.5, price: 150 },
    { name: 'Rayong', dist: 180, hours: 3, price: 180 },
    { name: 'Sa Kaeo', dist: 200, hours: 3.5, price: 200 },
    { name: 'Trat', dist: 315, hours: 5, price: 320 },
    // West
    { name: 'Kanchanaburi', dist: 130, hours: 2.5, price: 150 },
    { name: 'Phetchaburi', dist: 123, hours: 2, price: 130 },
    { name: 'Prachuap Khiri Khan', dist: 280, hours: 4, price: 280 },
    { name: 'Ratchaburi', dist: 80, hours: 1.5, price: 100 },
    { name: 'Tak', dist: 426, hours: 6.5, price: 420 },
    // South
    { name: 'Chumphon', dist: 463, hours: 7, price: 460 },
    { name: 'Krabi', dist: 814, hours: 12, price: 800 },
    { name: 'Nakhon Si Thammarat', dist: 780, hours: 11.5, price: 780 },
    { name: 'Narathiwat', dist: 1150, hours: 16, price: 1100 },
    { name: 'Pattani', dist: 1055, hours: 15, price: 1000 },
    { name: 'Phang Nga', dist: 788, hours: 11.5, price: 780 },
    { name: 'Phatthalung', dist: 850, hours: 12.5, price: 850 },
    { name: 'Phuket', dist: 860, hours: 13, price: 850 },
    { name: 'Ranong', dist: 568, hours: 8.5, price: 550 },
    { name: 'Satun', dist: 973, hours: 14, price: 950 },
    { name: 'Songkhla', dist: 950, hours: 14, price: 950 },
    { name: 'Surat Thani', dist: 644, hours: 9.5, price: 650 },
    { name: 'Trang', dist: 828, hours: 12, price: 820 },
    { name: 'Yala', dist: 1080, hours: 15.5, price: 1050 }
];

async function seedDb() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('Connected to MySQL.');

        // 1. Insert Admins
        console.log('Seeding Admins...');
        const adminPasswordHash = await bcrypt.hash('admin123', 10);
        const kPasswordHash = '$2a$10$V/CirDcqH/YxNq9wTDW4k.x6WjcC1sEI2aIjJuXEsbU7ImvAgp3XK'; // kay12

        const admins = [
            ['admin1', 'admin1@example.com', adminPasswordHash],
            ['admin2', 'admin2@example.com', adminPasswordHash],
            ['admin3', 'admin3@example.com', adminPasswordHash],
            ['admin4', 'admin4@example.com', adminPasswordHash],
            ['kay1', 'k@gmail.com', kPasswordHash]
        ];

        for (const admin of admins) {
            // Check if exists
            const [rows] = await connection.execute('SELECT * FROM admins WHERE email = ?', [admin[1]]);
            if (rows.length === 0) {
                await connection.execute('INSERT INTO admins (username, email, password) VALUES (?, ?, ?)', admin);
            }
        }

        // 2. Insert Provinces
        console.log('Seeding Provinces...');
        for (const prov of provinces) {
            const [rows] = await connection.execute('SELECT * FROM provinces WHERE name = ?', [prov.name]);
            if (rows.length === 0) {
                await connection.execute('INSERT INTO provinces (name) VALUES (?)', [prov.name]);
            }
        }

        // Get Bangkok ID
        const [bkkRows] = await connection.execute('SELECT province_id FROM provinces WHERE name = "Bangkok"');
        const bkkId = bkkRows[0].province_id;

        // 3. Insert Buses
        console.log('Seeding Buses...');
        const busTypes = ['VIP', 'Express', 'Standard'];
        const operators = ['Nakhonchai Air', 'Sombat Tour', 'The Transport Co', '999 Transport'];

        // Ensure enough buses for routes
        let busIds = [];
        for (let i = 1; i <= 50; i++) {
            const busNum = `B-${String(i).padStart(3, '0')}`;
            const operator = operators[Math.floor(Math.random() * operators.length)];
            const type = busTypes[Math.floor(Math.random() * busTypes.length)];
            const seats = type === 'VIP' ? 24 : (type === 'Express' ? 36 : 44);

            const [rows] = await connection.execute('SELECT bus_id FROM buses WHERE bus_number = ?', [busNum]);
            let bId;
            if (rows.length > 0) {
                bId = rows[0].bus_id;
            } else {
                const [res] = await connection.execute(
                    'INSERT INTO buses (bus_number, operator, total_seats, type) VALUES (?, ?, ?, ?)',
                    [busNum, operator, seats, type]
                );
                bId = res.insertId;
            }
            busIds.push(bId);
        }

        // 4. Generate Routes and Schedules
        console.log('Generating Routes & Schedules (This may take a moment)...');

        // Loop through all provinces (except Bangkok)
        let busIndex = 0;
        for (const prov of provinces) {
            if (prov.name === 'Bangkok') continue;

            const [provRows] = await connection.execute('SELECT province_id FROM provinces WHERE name = ?', [prov.name]);
            const provId = provRows[0].province_id;

            // Route 1: BKK -> Province
            const [r1] = await connection.execute(
                'INSERT INTO routes (origin_id, destination_id, distance_km, duration_hours, price) VALUES (?, ?, ?, ?, ?)',
                [bkkId, provId, prov.dist, prov.hours, prov.price]
            );
            const route1Id = r1.insertId;

            // Route 2: Province -> BKK
            const [r2] = await connection.execute(
                'INSERT INTO routes (origin_id, destination_id, distance_km, duration_hours, price) VALUES (?, ?, ?, ?, ?)',
                [provId, bkkId, prov.dist, prov.hours, prov.price]
            );
            const route2Id = r2.insertId;

            // Generate Schedules for next 7 days
            const startDate = new Date();
            for (let day = 0; day < 7; day++) {
                const date = new Date(startDate);
                date.setDate(date.getDate() + day);
                const dateStr = date.toISOString().split('T')[0];

                // Assign a bus (cycle through fleet)
                const busId = busIds[busIndex % busIds.length];
                busIndex++;

                // Check if Weekend (0 = Sunday, 6 = Saturday)
                const dayOfWeek = date.getDay();
                const isWeekend = (dayOfWeek === 0 || dayOfWeek === 6);

                // Schedule 1: Morning (08:00)
                await connection.execute(
                    'INSERT INTO schedules (route_id, bus_id, departure_time, arrival_time) VALUES (?, ?, ?, DATE_ADD(?, INTERVAL ? HOUR))',
                    [route1Id, busId, `${dateStr} 08:00:00`, `${dateStr} 08:00:00`, prov.hours]
                );
                // Return trip
                await connection.execute(
                    'INSERT INTO schedules (route_id, bus_id, departure_time, arrival_time) VALUES (?, ?, ?, DATE_ADD(?, INTERVAL ? HOUR))',
                    [route2Id, busId, `${dateStr} 09:00:00`, `${dateStr} 09:00:00`, prov.hours]
                );

                // Schedule 2: Evening (20:00)
                await connection.execute(
                    'INSERT INTO schedules (route_id, bus_id, departure_time, arrival_time) VALUES (?, ?, ?, DATE_ADD(?, INTERVAL ? HOUR))',
                    [route1Id, busId, `${dateStr} 20:00:00`, `${dateStr} 20:00:00`, prov.hours]
                );
                // Return trip
                await connection.execute(
                    'INSERT INTO schedules (route_id, bus_id, departure_time, arrival_time) VALUES (?, ?, ?, DATE_ADD(?, INTERVAL ? HOUR))',
                    [route2Id, busId, `${dateStr} 21:00:00`, `${dateStr} 21:00:00`, prov.hours]
                );

                // Schedule 3: Weekend Extra (14:00)
                if (isWeekend) {
                    await connection.execute(
                        'INSERT INTO schedules (route_id, bus_id, departure_time, arrival_time) VALUES (?, ?, ?, DATE_ADD(?, INTERVAL ? HOUR))',
                        [route1Id, busId, `${dateStr} 14:00:00`, `${dateStr} 14:00:00`, prov.hours]
                    );
                    // Return trip
                    await connection.execute(
                        'INSERT INTO schedules (route_id, bus_id, departure_time, arrival_time) VALUES (?, ?, ?, DATE_ADD(?, INTERVAL ? HOUR))',
                        [route2Id, busId, `${dateStr} 15:00:00`, `${dateStr} 15:00:00`, prov.hours]
                    );
                }
            }
        }

        console.log('Database seeded successfully!');
        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

seedDb();
