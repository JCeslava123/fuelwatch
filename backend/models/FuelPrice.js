const mongoose = require('mongoose');

const fuelPriceSchema = new mongoose.Schema(
  {
    station_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'GasStation',
      required: true,
      index: true,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    regular: {
      type: Number,
      min: 0,
      max: 1000,
      default: null,
    },
    premium: {
      type: Number,
      min: 0,
      max: 1000,
      default: null,
    },
    diesel: {
      type: Number,
      min: 0,
      max: 1000,
      default: null,
    },
    isApproved: {
      type: Boolean,
      default: true,
    },
    isFlagged: {
      type: Boolean,
      default: false,
    },
    notes: {
      type: String,
      maxlength: 200,
      trim: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  { timestamps: true }
);

// Compound index for price history queries
fuelPriceSchema.index({ station_id: 1, timestamp: -1 });
fuelPriceSchema.index({ user_id: 1, timestamp: -1 });

module.exports = mongoose.model('FuelPrice', fuelPriceSchema);
