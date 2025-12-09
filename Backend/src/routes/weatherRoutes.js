const express = require('express');
const router = express.Router();
const { fetchWeatherData } = require('../service/weatherService');
const { calculateComfortIndex } = require('../service/comfortIndexService');
const cities = require('../../cities.json');
const checkJwt = require('../middleware/authMiddleware');


// Cache for the final processed list (optional but preferred)
const NodeCache = require('node-cache');
const listCache = new NodeCache({ stdTTL: 300 });


router.get('/weather', async (req, res) => {
    console.log('=== /weather endpoint called ===');
    const cacheKey = 'weather_list_processed';
    const cachedList = listCache.get(cacheKey);

    if (cachedList) {
        console.log('Returning cached data');
        return res.json({ data: cachedList, source: 'cache' });
    }

    try {
        const weatherPromises = cities.map(async (city) => {
            try {
                const { data: weather } = await fetchWeatherData(city.id);
                const score = calculateComfortIndex(weather);
                return {
                    city: city.name,
                    weather: weather.weather[0].description,
                    temp: (weather.main.temp - 273.15).toFixed(1), // Convert to Celsius
                    humidity: weather.main.humidity,
                    score: score,
                    details: weather
                };
            } catch (err) {
                console.error(`Failed to process city ${city.name}`);
                return null;
            }
        });

        const results = await Promise.all(weatherPromises);
        const validResults = results.filter(r => r !== null);

        // Sort by score descending
        validResults.sort((a, b) => b.score - a.score);

        // Add rank
        const rankedResults = validResults.map((item, index) => ({
            ...item,
            rank: index + 1
        }));

        listCache.set(cacheKey, rankedResults);
        res.json({ data: rankedResults, source: 'api' });
    } catch (error) {
        console.error('Error in /weather endpoint:', error);
        console.error('Error stack:', error.stack);
        res.status(500).json({ error: 'Failed to fetch weather data', message: error.message });
    }
});

router.use(checkJwt);
router.get('/abc', async (req, res) => {
    res.status(200).json({ error: 'abc', message: error.message });
});

const getProcessedCacheStats = () => ({
    keys: listCache.keys(),
    stats: listCache.getStats(),
});

module.exports = {
    router,
    getProcessedCacheStats,
};
