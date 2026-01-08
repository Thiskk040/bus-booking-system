const db = require('../config/db');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

exports.register = async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        return res.status(400).json({ message: 'Please provide all fields' });
    }

    try {
        // Check if user exists in USERS table
        const [existingUsers] = await db.execute('SELECT * FROM users WHERE email = ? OR username = ?', [email, username]);
        if (existingUsers.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Check if user exists in ADMINS table
        const [existingAdmins] = await db.execute('SELECT * FROM admins WHERE email = ? OR username = ?', [email, username]);
        if (existingAdmins.length > 0) {
            return res.status(400).json({ message: 'User already exists' });
        }

        // Hash password
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        // Insert user
        await db.execute('INSERT INTO users (username, email, password) VALUES (?, ?, ?)', [username, email, hashedPassword]);

        res.status(201).json({ message: 'User registered successfully' });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    console.log('Login attempt:', req.body); // DEBUG LOG

    if (!email || !password) {
        return res.status(400).json({ message: 'Please provide email and password' });
    }

    try {
        let user = null;
        let role = 'user';

        // Check users table first (by email or username)
        const [users] = await db.execute('SELECT * FROM users WHERE email = ? OR username = ?', [email, email]);

        if (users.length > 0) {
            user = users[0];
            role = user.role; // Use role from users table

            // DEBUG: Check if this user ALSO exists in admins table (Duplicate Account Warning)
            const [duplicateAdmins] = await db.execute('SELECT * FROM admins WHERE email = ? OR username = ?', [email, email]);
            if (duplicateAdmins.length > 0) {
                console.warn(`[WARNING] Duplicate account detected for ${email}! Exists in both 'users' and 'admins' tables. System is using the 'users' record.`);
            }

        } else {
            // Check admins table (by email or username)
            const [admins] = await db.execute('SELECT * FROM admins WHERE email = ? OR username = ?', [email, email]);
            if (admins.length > 0) {
                user = admins[0];
                role = 'admin'; // Force role to admin
            }
        }

        if (!user) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Check password
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid credentials' });
        }

        // Generate Token
        // Normalize ID based on role (user_id for 'user', admin_id for 'admin')
        const userId = role === 'admin' ? user.admin_id : user.user_id;

        const token = jwt.sign({ id: userId, role: role }, process.env.JWT_SECRET, { expiresIn: '1h' });

        res.json({
            token,
            user: {
                id: userId,
                username: user.username,
                email: user.email,
                role: role
            }
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Server error' });
    }
};
