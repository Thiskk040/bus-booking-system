const axios = require('axios');
const API_URL = 'http://localhost:5000/api';

async function testAdminLogin() {
    try {
        console.log('Attempting login for admin1@example.com with password "admin123"...');
        const res = await axios.post(`${API_URL}/auth/login`, {
            email: 'admin1@example.com',
            password: 'admin123'
        });
        console.log('✅ Login SUCCESS!');
        console.log('Token:', res.data.token ? 'Received' : 'Missing');
        console.log('User Role:', res.data.user.role);
    } catch (error) {
        console.error('❌ Login FAILED:', error.response ? error.response.data : error.message);
    }
}

testAdminLogin();
