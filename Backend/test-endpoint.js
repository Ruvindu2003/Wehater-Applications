const axios = require('axios');

console.log('Testing /api/weather endpoint...');

axios.get('http://localhost:5000/api/weather')
    .then(response => {
        console.log('SUCCESS!');
        console.log('Data:', JSON.stringify(response.data, null, 2));
    })
    .catch(error => {
        console.log('ERROR!');
        console.log('Status:', error.response?.status);
        console.log('Data:', error.response?.data);
        console.log('Message:', error.message);
    });
