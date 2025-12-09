require('dotenv').config();
const axios = require('axios');

const API_KEY = process.env.OPENWEATHER_API_KEY;
const cityId = 2643743; // London

console.log('Testing OpenWeather API...');
console.log('API Key:', API_KEY ? 'EXISTS' : 'MISSING');

axios.get(`https://api.openweathermap.org/data/2.5/weather?id=${cityId}&appid=${API_KEY}`)
    .then(response => {
        console.log('SUCCESS! City:', response.data.name);
        console.log('Temp:', response.data.main.temp);
    })
    .catch(error => {
        console.log('ERROR:', error.response?.status, error.response?.data || error.message);
    });
