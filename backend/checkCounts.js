const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

async function checkCounts() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('Connected to MySQL.');

        const [provinces] = await connection.execute('SELECT COUNT(*) as count FROM provinces');
        console.log('Provinces:', provinces[0].count);

        const [users] = await connection.execute('SELECT COUNT(*) as count FROM users');
        console.log('Users:', users[0].count);

        const [admins] = await connection.execute('SELECT COUNT(*) as count FROM admins');
        console.log('Admins:', admins[0].count);

        const [buses] = await connection.execute('SELECT COUNT(*) as count FROM buses');
        console.log('Buses:', buses[0].count);

        const [routes] = await connection.execute('SELECT COUNT(*) as count FROM routes');
        console.log('Routes:', routes[0].count);

        const [schedules] = await connection.execute('SELECT COUNT(*) as count FROM schedules');
        console.log('Schedules:', schedules[0].count);

        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

checkCounts();
