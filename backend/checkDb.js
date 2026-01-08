const mysql = require('mysql2/promise');
const dotenv = require('dotenv');

dotenv.config();

async function checkDb() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('Connected to MySQL.');

        const [users] = await connection.execute('SELECT * FROM users WHERE email LIKE "gale%"');
        console.log('User gale search:', users);

        const [admins] = await connection.execute('SELECT * FROM admins WHERE email LIKE "gale%"');
        console.log('Admin gale search:', admins);

        await connection.end();



        await connection.end();
    } catch (error) {
        console.error('Error:', error);
    }
}

checkDb();
