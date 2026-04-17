const mongoose = require('mongoose');

const gasStationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Station name is required'],
      trim: true,
      maxlength: 100,
    },
    brand: {
      type: String,
      trim: true,
      default: 'Independent',
    },
    address: {
      type: String,
      required: [true, 'Address is required'],
      trim: true,
    },
    city: { type: String, trim: true },
    province: { type: String, trim: true },
    // GeoJSON Point for geospatial queries
    location: {
      type: {
        type: String,
        enum: ['Point'],
        required: true,
        default: 'Point',
      },
      coordinates: {
        type: [Number], // [longitude, latitude]
        required: true,
      },
    },
    amenities: {
      type: [String],
      default: [],
    },
    isApproved: {
      type: Boolean,
      default: false,
    },
    submittedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    latestPrices: {
      regular: { type: Number, default: null },
      premium: { type: Number, default: null },
      diesel: { type: Number, default: null },
      lastUpdated: { type: Date, default: null },
    },
    totalReports: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

// 2dsphere index for geospatial queries
gasStationSchema.index({ location: '2dsphere' });
gasStationSchema.index({ name: 'text', address: 'text' });
gasStationSchema.index({ isApproved: 1 });

module.exports = mongoose.model('GasStation', gasStationSchema);
