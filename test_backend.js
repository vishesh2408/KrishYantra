const axios = require('axios');
axios.get('http://localhost:5000/api/weather/detailed?lat=28.61&lon=77.20')
    .then(res => console.log('SUCCESS:', res.data))
    .catch(err => console.error('FAILED:', err.response?.data || err.message));
