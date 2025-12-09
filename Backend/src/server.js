require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { router: weatherRoutes, getProcessedCacheStats } = require('./routes/weatherRoutes');
const { getWeatherCacheStats } = require('./service/weatherService');
const checkJwt = require('./middleware/authMiddleware');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Public endpoint (optional, for testing connectivity)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.get('/api/version', (req, res) => {
  res.json({ version: '1.0.1', message: 'Server restarted successfully' });
});

// Protected API router
const apiRouter = express.Router();
apiRouter.use(checkJwt);
apiRouter.get('/cache/status', (req, res) => {
  res.json({
    rawWeatherCache: getWeatherCacheStats(),
    processedWeatherCache: getProcessedCacheStats(),
  });
});
apiRouter.use(weatherRoutes);

app.use('/api', apiRouter);

// Error handling
app.use((err, req, res, next) => {
  console.error('=== ERROR HANDLER TRIGGERED ===');
  console.error('Error name:', err.name);
  console.error('Error message:', err.message);
  console.error('Error stack:', err.stack);

  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({ message: 'Invalid token' });
  }
  res.status(500).json({ message: 'Internal Server Error', error: err.message });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
