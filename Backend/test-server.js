const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());

// Simple test route
app.get('/test', async (req, res) => {
    console.log('Test route called');
    try {
        const cities = require('./cities.json');
        console.log('Cities loaded:', cities.length);

        const { fetchWeatherData } = require('./src/service/weatherService');
        console.log('Weather service loaded');

        const { calculateComfortIndex } = require('./src/service/comfortIndexService');
        console.log('Comfort service loaded');

        // Test fetching one city
        const result = await fetchWeatherData(cities[0].id);
        console.log('Weather data fetched:', result.data.name);

        const score = calculateComfortIndex(result.data);
        console.log('Comfort score:', score);

        res.json({ success: true, city: result.data.name, score });
    } catch (error) {
        console.error('ERROR:', error.message);
        console.error('Stack:', error.stack);
        res.status(500).json({ error: error.message, stack: error.stack });
    }
});

app.listen(5001, () => {
    console.log('Test server running on port 5001');
});
