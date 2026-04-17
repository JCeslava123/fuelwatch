const express = require('express');
const { body, validationResult } = require('express-validator');
const rateLimit = require('express-rate-limit');
const FuelPrice = require('../models/FuelPrice');
const GasStation = require('../models/GasStation');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Limit price submissions
const reportLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 30,
  message: { error: 'Too many price reports. Please wait before submitting again.' },
});

// ─── POST /api/prices/report ──────────────────────────────────────────────
router.post(
  '/report',
  protect,
  reportLimiter,
  [
    body('station_id').isMongoId().withMessage('Invalid station ID'),
    body('regular').optional({ nullable: true }).isFloat({ min: 1, max: 500 }),
    body('premium').optional({ nullable: true }).isFloat({ min: 1, max: 500 }),
    body('diesel').optional({ nullable: true }).isFloat({ min: 1, max: 500 }),
    body('notes').optional().isLength({ max: 200 }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { station_id, regular, premium, diesel, notes } = req.body;

    // At least one price must be provided
    if (!regular && !premium && !diesel) {
      return res.status(400).json({ error: 'At least one fuel price must be provided.' });
    }

    try {
      const station = await GasStation.findById(station_id);
      if (!station) return res.status(404).json({ error: 'Station not found.' });
      if (!station.isApproved) return res.status(400).json({ error: 'Station not yet approved.' });

      // Create price report
      const report = await FuelPrice.create({
        station_id,
        user_id: req.user._id,
        regular: regular || null,
        premium: premium || null,
        diesel: diesel || null,
        notes,
        timestamp: new Date(),
      });

      // Update station's latestPrices cache
      const updates = { 'latestPrices.lastUpdated': new Date() };
      if (regular) updates['latestPrices.regular'] = regular;
      if (premium) updates['latestPrices.premium'] = premium;
      if (diesel) updates['latestPrices.diesel'] = diesel;

      await GasStation.findByIdAndUpdate(station_id, {
        $set: updates,
        $inc: { totalReports: 1 },
      });

      // Update user report count
      await require('../models/User').findByIdAndUpdate(req.user._id, {
        $inc: { reportsCount: 1 },
      });

      // Emit real-time update via Socket.io
      const io = req.app.get('io');
      if (io) {
        const populatedReport = await FuelPrice.findById(report._id)
          .populate('user_id', 'name')
          .populate('station_id', 'name address')
          .lean();

        io.emit('price:update', {
          report: populatedReport,
          stationId: station_id,
          updatedPrices: { regular, premium, diesel },
          stationName: station.name,
          timestamp: new Date(),
        });
      }

      res.status(201).json({
        message: 'Price report submitted successfully!',
        report,
      });
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: 'Failed to submit price report.' });
    }
  }
);

// ─── GET /api/prices/station/:id ──────────────────────────────────────────
router.get('/station/:id', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const reports = await FuelPrice.find({
      station_id: req.params.id,
      isApproved: true,
    })
      .populate('user_id', 'name')
      .sort({ timestamp: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .lean();

    const total = await FuelPrice.countDocuments({ station_id: req.params.id, isApproved: true });

    res.json({ reports, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch price reports.' });
  }
});

// ─── GET /api/prices/my-reports ──────────────────────────────────────────
router.get('/my-reports', protect, async (req, res) => {
  try {
    const reports = await FuelPrice.find({ user_id: req.user._id })
      .populate('station_id', 'name address')
      .sort({ timestamp: -1 })
      .limit(50)
      .lean();
    res.json({ reports });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch your reports.' });
  }
});

module.exports = router;
