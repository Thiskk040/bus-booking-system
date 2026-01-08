const axios = require('axios');

const API_URL = 'http://localhost:5000/api';

async function runTests() {
    console.log('Starting API Tests...');

    let userToken = '';
    let adminToken = '';
    const testUser = {
        username: `user_${Date.now()}`,
        email: `user_${Date.now()}@example.com`,
        password: 'password123'
    };

    // 1. Register User
    try {
        console.log(`\n[TEST] Register User (${testUser.username})...`);
        const res = await axios.post(`${API_URL}/auth/register`, testUser);
        console.log('✅ Success:', res.data);
    } catch (error) {
        console.error('❌ Failed:', error.response ? error.response.data : error.message);
    }

    // 2. Login User
    try {
        console.log('\n[TEST] Login User...');
        const res = await axios.post(`${API_URL}/auth/login`, {
            email: testUser.email,
            password: testUser.password
        });
        userToken = res.data.token;
        console.log('✅ Success. Token received.');
    } catch (error) {
        console.error('❌ Failed:', error.response ? error.response.data : error.message);
    }

    // 3. Login Admin
    try {
        console.log('\n[TEST] Login Admin...');
        const res = await axios.post(`${API_URL}/auth/login`, {
            email: 'test_admin@example.com',
            password: 'password123'
        });
        adminToken = res.data.token;
        console.log('✅ Success. Admin Token received.');
    } catch (error) {
        console.error('❌ Failed:', error.response ? error.response.data : error.message);
    }

    // 4. Admin: Add Bus
    if (adminToken) {
        try {
            console.log('\n[TEST] Admin: Add Bus...');
            const busData = {
                bus_number: `BUS-${Date.now()}`,
                operator: 'Test Express',
                total_seats: 40,
                type: 'VIP'
            };
            const res = await axios.post(`${API_URL}/admin/bus`, busData, {
                headers: { 'x-auth-token': adminToken }
            });
            console.log('✅ Success:', res.data);

            console.log('\n[TEST] Admin: Get Buses...');
            const busesRes = await axios.get(`${API_URL}/admin/buses`, {
                headers: { 'x-auth-token': adminToken }
            });
            console.log('✅ Success:', busesRes.data.length ? `Found ${busesRes.data.length} buses` : 'No buses found');

            console.log('\n[TEST] Admin: Get Routes...');
            const routesRes = await axios.get(`${API_URL}/admin/routes`, {
                headers: { 'x-auth-token': adminToken }
            });
            console.log('✅ Success:', routesRes.data.length ? `Found ${routesRes.data.length} routes` : 'No routes found');

        } catch (error) {
            console.error('❌ Failed:', error.response ? error.response.data : error.message);
        }
    }

    // 5. User: Search Routes
    try {
        console.log('\n[TEST] User: Search Routes...');
        const res = await axios.get(`${API_URL}/bookings/routes?origin=Bangkok&destination=Chiang Mai&date=2025-12-25`);
        console.log('✅ Success:', res.data.length ? `Found ${res.data.length} routes` : 'No routes found (expected if DB empty)');
    } catch (error) {
        console.error('❌ Failed:', error.response ? error.response.data : error.message);
    }

    console.log('\nTests Completed.');
}

runTests();
