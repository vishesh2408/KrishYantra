import axios from 'axios';
const API_URL = 'http://localhost:5000/api';

async function test() {
    try {
        const res = await axios.get(`${API_URL}/admin/activities`);
        console.log('Success:', res.data);
    } catch (err) {
        console.log('Error Status:', err.response?.status);
        console.log('Error Data:', err.response?.data);
    }
}

test();
