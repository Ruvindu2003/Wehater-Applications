const axios = require('axios');
const NodeCache = require('node-cache');
require('dotenv').config();

const weatherCache = new NodeCache({ stdTTL: 300 }); // 5 minutes cache

const API_KEY = process.env.OPENWEATHER_API_KEY;
if (!API_KEY) {
    console.error('[WeatherService] OPENWEATHER_API_KEY is not configured. Requests will fail.');
}
const BASE_URL = 'https://api.openweathermap.org/data/2.5/weather';

const fetchWeatherData = async (cityId) => {
    const cacheKey = `weather_${cityId}`;
    const cachedData = weatherCache.get(cacheKey);

    if (cachedData) {
        return { data: cachedData, source: 'cache' };
    }

    try {
        const response = await axios.get(`${BASE_URL}?id=${cityId}&appid=${API_KEY}`);
        weatherCache.set(cacheKey, response.data);
        return { data: response.data, source: 'api' };
    } catch (error) {
        console.error(`Error fetching weather for city ${cityId}:`, error.message);
        throw error;
    }
};

module.exports = { fetchWeatherData };
module.exports.getWeatherCacheStats = () => ({
    keys: weatherCache.keys(),
    stats: weatherCache.getStats(),
});
