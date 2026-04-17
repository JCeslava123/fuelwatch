const express = require('express');
const GasStation = require('../models/GasStation');
const FuelPrice = require('../models/FuelPrice');
const User = require('../models/User');
const { protect } = require('../middleware/auth');
const { adminOnly } = require('../middleware/admin');

const router = express.Router();

// All admin routes require auth + admin role
router.use(protect, adminOnly);

// ─── GET /api/admin/stats ─────────────────────────────────────────────────
router.get('/stats', async (req, res) => {
  try {
    const [
      totalUsers,
      totalStations,
      approvedStations,
      pendingStations,
      totalReports,
      flaggedReports,
      recentReports,
    ] = await Promise.all([
      User.countDocuments(),
      GasStation.countDocuments(),
      GasStation.countDocuments({ isApproved: true }),
      GasStation.countDocuments({ isApproved: false }),
      FuelPrice.countDocuments(),
      FuelPrice.countDocuments({ isFlagged: true }),
      FuelPrice.find().sort({ timestamp: -1 }).limit(10)
        .populate('user_id', 'name email')
        .populate('station_id', 'name')
        .lean(),
    ]);

    res.json({
      totalUsers,
      totalStations,
      approvedStations,
      pendingStations,
      totalReports,
      flaggedReports,
      recentReports,
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load admin stats.' });
  }
});

// ─── GET /api/admin/stations/pending ─────────────────────────────────────
router.get('/stations/pending', async (req, res) => {
  try {
    const stations = await GasStation.find({ isApproved: false })
      .populate('submittedBy', 'name email')
      .sort({ createdAt: -1 })
      .lean();
    res.json({ stations });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch pending stations.' });
  }
});

// ─── GET /api/admin/stations ──────────────────────────────────────────────
router.get('/stations', async (req, res) => {
  try {
    const { page = 1, limit = 20, approved } = req.query;
    const filter = {};
    if (approved !== undefined) filter.isApproved = approved === 'true';

    const stations = await GasStation.find(filter)
      .populate('submittedBy', 'name email')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .lean();

    const total = await GasStation.countDocuments(filter);
    res.json({ stations, total });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch stations.' });
  }
});

// ─── PUT /api/admin/stations/:id/approve ─────────────────────────────────
router.put('/stations/:id/approve', async (req, res) => {
  try {
    const station = await GasStation.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    );
    if (!station) return res.status(404).json({ error: 'Station not found' });

    const io = req.app.get('io');
    if (io) io.emit('station:approved', { stationId: station._id, name: station.name });

    res.json({ message: 'Station approved', station });
  } catch (err) {
    res.status(500).json({ error: 'Failed to approve station.' });
  }
});

// ─── DELETE /api/admin/stations/:id ──────────────────────────────────────
router.delete('/stations/:id', async (req, res) => {
  try {
    await GasStation.findByIdAndDelete(req.params.id);
    await FuelPrice.deleteMany({ station_id: req.params.id });
    res.json({ message: 'Station and all related prices deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete station.' });
  }
});

// ─── GET /api/admin/reports ───────────────────────────────────────────────
router.get('/reports', async (req, res) => {
  try {
    const { page = 1, limit = 30, flagged } = req.query;
    const filter = {};
    if (flagged === 'true') filter.isFlagged = true;

    const reports = await FuelPrice.find(filter)
      .populate('user_id', 'name email')
      .populate('station_id', 'name address')
      .sort({ timestamp: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .lean();

    const total = await FuelPrice.countDocuments(filter);
    res.json({ reports, total });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch reports.' });
  }
});

// ─── DELETE /api/admin/reports/:id ───────────────────────────────────────
router.delete('/reports/:id', async (req, res) => {
  try {
    const report = await FuelPrice.findByIdAndDelete(req.params.id);
    if (!report) return res.status(404).json({ error: 'Report not found' });
    res.json({ message: 'Report deleted.' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete report.' });
  }
});

// ─── PUT /api/admin/reports/:id/flag ─────────────────────────────────────
router.put('/reports/:id/flag', async (req, res) => {
  try {
    const report = await FuelPrice.findByIdAndUpdate(
      req.params.id,
      { isFlagged: true, isApproved: false },
      { new: true }
    );
    res.json({ message: 'Report flagged', report });
  } catch (err) {
    res.status(500).json({ error: 'Failed to flag report.' });
  }
});

// ─── GET /api/admin/users ─────────────────────────────────────────────────
router.get('/users', async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const users = await User.find()
      .select('-password_hash')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .lean();
    const total = await User.countDocuments();
    res.json({ users, total });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch users.' });
  }
});

// ─── PUT /api/admin/users/:id/toggle ─────────────────────────────────────
router.put('/users/:id/toggle', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    if (user._id.equals(req.user._id)) return res.status(400).json({ error: 'Cannot deactivate yourself' });

    user.isActive = !user.isActive;
    await user.save();
    res.json({ message: `User ${user.isActive ? 'activated' : 'deactivated'}`, user: user.toSafeObject() });
  } catch (err) {
    res.status(500).json({ error: 'Failed to toggle user.' });
  }
});

// ─── PUT /api/admin/users/:id/role ───────────────────────────────────────
router.put('/users/:id/role', async (req, res) => {
  try {
    const { role } = req.body;
    if (!['user', 'admin'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
    const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true }).select('-password_hash');
    res.json({ user, message: 'Role updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update role.' });
  }
});

module.exports = router;
