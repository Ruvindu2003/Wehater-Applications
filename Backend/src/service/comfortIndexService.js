const calculateComfortIndex = (weatherData) => {
    const { main, clouds, wind, visibility } = weatherData;
    const tempK = main.temp;
    const humidity = main.humidity;
    const cloudiness = clouds.all;

    // 1. Temperature Score (Ideal: 22°C = 295.15K)
    // Penalize deviation from ideal temperature
    const idealTemp = 295.15;
    const tempDiff = Math.abs(tempK - idealTemp);
    // If temp is within +/- 10 degrees of ideal, score is high.
    // 10 degrees diff => 20 penalty.
    let tempScore = 100 - (tempDiff * 3);
    tempScore = Math.max(0, Math.min(100, tempScore));

    // 2. Humidity Score (Lower is generally better for "comfort" in this simple model, 
    // but too dry is also bad. Let's assume 40-60% is ideal.
    // For simplicity: Score = 100 - |Humidity - 50| * 2
    let humidityScore = 100 - Math.abs(humidity - 50) * 2;
    humidityScore = Math.max(0, Math.min(100, humidityScore));

    // 3. Cloudiness Score (Sunny is "better" for this index)
    let cloudScore = 100 - cloudiness;

    // Weighted Average
    // Temp: 50%, Humidity: 30%, Clouds: 20%
    const totalScore = (tempScore * 0.5) + (humidityScore * 0.3) + (cloudScore * 0.2);

    return Math.round(totalScore);
};

module.exports = { calculateComfortIndex };
