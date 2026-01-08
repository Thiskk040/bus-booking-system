const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

async function dropTables() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('Dropping all tables...');
        // Order matters due to foreign keys
        const tables = ['payments', 'bookings', 'schedules', 'routes', 'buses', 'provinces', 'admins', 'users'];

        for (const table of tables) {
            await connection.execute(`DROP TABLE IF EXISTS ${table}`);
            console.log(`Dropped ${table}`);
        }

        console.log('All tables dropped.');
        await connection.end();
    } catch (error) {
        console.error('Error dropping tables:', error);
    }
}

dropTables();
