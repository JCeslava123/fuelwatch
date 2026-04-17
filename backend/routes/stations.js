const express = require('express');
const { body, query, validationResult } = require('express-validator');
const GasStation = require('../models/GasStation');
const FuelPrice = require('../models/FuelPrice');
const { protect, optionalAuth } = require('../middleware/auth');

const router = express.Router();

// ─── GET /api/stations/nearby ─────────────────────────────────────────────
// ?lat=14.5995&lng=120.9842&radius=5000&fuelType=regular
router.get(
  '/nearby',
  [
    query('lat').isFloat({ min: -90, max: 90 }).withMessage('Valid latitude required'),
    query('lng').isFloat({ min: -180, max: 180 }).withMessage('Valid longitude required'),
    query('radius').optional().isFloat({ min: 100, max: 50000 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { lat, lng, radius = 5000, fuelType } = req.query;

    try {
      const stations = await GasStation.find({
        isApproved: true,
        location: {
          $nearSphere: {
            $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
            $maxDistance: parseFloat(radius),
          },
        },
      })
        .limit(50)
        .lean();

      // Calculate distance for each station
      const withDistance = stations.map((s) => {
        const [sLng, sLat] = s.location.coordinates;
        const dist = haversineDistance(parseFloat(lat), parseFloat(lng), sLat, sLng);
        return { ...s, distance: Math.round(dist) };
      });

      // Sort by cheapest fuel if requested
      if (fuelType && ['regular', 'premium', 'diesel'].includes(fuelType)) {
        withDistance.sort((a, b) => {
          const pA = a.latestPrices?.[fuelType] ?? Infinity;
          const pB = b.latestPrices?.[fuelType] ?? Infinity;
          return pA - pB;
        });
      }

      res.json({ stations: withDistance, count: withDistance.length });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to fetch nearby stations.' });
    }
  }
);

// ─── GET /api/stations/cheapest ──────────────────────────────────────────
router.get('/cheapest', async (req, res) => {
  const { lat, lng, radius = 10000, fuelType = 'regular' } = req.query;
  if (!lat || !lng) return res.status(400).json({ error: 'lat and lng required' });

  try {
    const stations = await GasStation.find({
      isApproved: true,
      [`latestPrices.${fuelType}`]: { $ne: null, $gt: 0 },
      location: {
        $nearSphere: {
          $geometry: { type: 'Point', coordinates: [parseFloat(lng), parseFloat(lat)] },
          $maxDistance: parseFloat(radius),
        },
      },
    })
      .sort({ [`latestPrices.${fuelType}`]: 1 })
      .limit(10)
      .lean();

    const withDistance = stations.map((s) => {
      const [sLng, sLat] = s.location.coordinates;
      return { ...s, distance: Math.round(haversineDistance(parseFloat(lat), parseFloat(lng), sLat, sLng)) };
    });

    res.json({ stations: withDistance, fuelType });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch cheapest stations.' });
  }
});

// ─── GET /api/stations/search ────────────────────────────────────────────
router.get('/search', async (req, res) => {
  const { q } = req.query;
  if (!q || q.trim().length < 2) return res.status(400).json({ error: 'Query too short' });

  try {
    const stations = await GasStation.find({
      isApproved: true,
      $text: { $search: q },
    })
      .limit(20)
      .lean();
    res.json({ stations });
  } catch (err) {
    res.status(500).json({ error: 'Search failed' });
  }
});

// ─── GET /api/stations/:id ────────────────────────────────────────────────
router.get('/:id', async (req, res) => {
  try {
    const station = await GasStation.findById(req.params.id).lean();
    if (!station) return res.status(404).json({ error: 'Station not found' });

    // Get price history (last 30 days, 1 per day aggregated)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const priceHistory = await FuelPrice.aggregate([
      {
        $match: {
          station_id: station._id,
          isApproved: true,
          timestamp: { $gte: thirtyDaysAgo },
        },
      },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$timestamp' } },
          regular: { $avg: '$regular' },
          premium: { $avg: '$premium' },
          diesel: { $avg: '$diesel' },
          date: { $first: '$timestamp' },
          reportCount: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Recent individual reports
    const recentReports = await FuelPrice.find({ station_id: req.params.id, isApproved: true })
      .populate('user_id', 'name')
      .sort({ timestamp: -1 })
      .limit(10)
      .lean();

    res.json({ station, priceHistory, recentReports });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch station details.' });
  }
});

// ─── POST /api/stations ──────────────────────────────────────────────────
router.post(
  '/',
  protect,
  [
    body('name').trim().notEmpty().isLength({ max: 100 }),
    body('address').trim().notEmpty(),
    body('latitude').isFloat({ min: -90, max: 90 }),
    body('longitude').isFloat({ min: -180, max: 180 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { name, brand, address, city, province, latitude, longitude, amenities } = req.body;

    try {
      const station = await GasStation.create({
        name,
        brand,
        address,
        city,
        province,
        location: { type: 'Point', coordinates: [parseFloat(longitude), parseFloat(latitude)] },
        amenities: amenities || [],
        submittedBy: req.user._id,
        isApproved: req.user.role === 'admin', // Auto-approve admin submissions
      });

      res.status(201).json({
        message: req.user.role === 'admin'
          ? 'Station created and approved'
          : 'Station submitted for review',
        station,
      });
    } catch (err) {
      res.status(500).json({ error: 'Failed to create station.' });
    }
  }
);

// ─── Helpers ─────────────────────────────────────────────────────────────
function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371000; // meters
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

module.exports = router;
