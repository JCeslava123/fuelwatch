require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const GasStation = require('../models/GasStation');
const FuelPrice = require('../models/FuelPrice');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/fuelwatch';

const stations = [
  {
    name: 'Petron Station - EDSA',
    brand: 'Petron',
    address: 'EDSA, Quezon City, Metro Manila',
    city: 'Quezon City',
    province: 'Metro Manila',
    latitude: 14.6563,
    longitude: 121.0308,
    isApproved: true,
    latestPrices: { regular: 65.50, premium: 72.00, diesel: 60.00, lastUpdated: new Date() },
  },
  {
    name: 'Shell - Katipunan',
    brand: 'Shell',
    address: 'Katipunan Ave, Quezon City',
    city: 'Quezon City',
    province: 'Metro Manila',
    latitude: 14.6494,
    longitude: 121.0710,
    isApproved: true,
    latestPrices: { regular: 66.10, premium: 72.50, diesel: 60.50, lastUpdated: new Date() },
  },
  {
    name: 'Caltex - Commonwealth',
    brand: 'Caltex',
    address: 'Commonwealth Ave, Quezon City',
    city: 'Quezon City',
    province: 'Metro Manila',
    latitude: 14.7000,
    longitude: 121.0542,
    isApproved: true,
    latestPrices: { regular: 65.90, premium: 71.80, diesel: 59.90, lastUpdated: new Date() },
  },
  {
    name: 'PTT - BGC',
    brand: 'PTT',
    address: '9th Ave, Bonifacio Global City, Taguig',
    city: 'Taguig',
    province: 'Metro Manila',
    latitude: 14.5498,
    longitude: 121.0523,
    isApproved: true,
    latestPrices: { regular: 64.80, premium: 71.20, diesel: 59.50, lastUpdated: new Date() },
  },
  {
    name: 'Seaoil - Makati',
    brand: 'Seaoil',
    address: 'Ayala Ave, Makati City',
    city: 'Makati',
    province: 'Metro Manila',
    latitude: 14.5547,
    longitude: 121.0244,
    isApproved: true,
    latestPrices: { regular: 64.20, premium: 70.80, diesel: 59.20, lastUpdated: new Date() },
  },
  {
    name: 'Phoenix - Mandaluyong',
    brand: 'Phoenix',
    address: 'Shaw Blvd, Mandaluyong City',
    city: 'Mandaluyong',
    province: 'Metro Manila',
    latitude: 14.5832,
    longitude: 121.0347,
    isApproved: true,
    latestPrices: { regular: 63.90, premium: 70.50, diesel: 58.80, lastUpdated: new Date() },
  },
  {
    name: 'Petron - Manila Bay',
    brand: 'Petron',
    address: 'Roxas Blvd, Pasay City',
    city: 'Pasay',
    province: 'Metro Manila',
    latitude: 14.5390,
    longitude: 120.9930,
    isApproved: true,
    latestPrices: { regular: 65.30, premium: 71.90, diesel: 59.80, lastUpdated: new Date() },
  },
  {
    name: 'Shell - Alabang',
    brand: 'Shell',
    address: 'Filinvest Ave, Alabang, Muntinlupa',
    city: 'Muntinlupa',
    province: 'Metro Manila',
    latitude: 14.4200,
    longitude: 121.0400,
    isApproved: true,
    latestPrices: { regular: 65.70, premium: 72.20, diesel: 60.30, lastUpdated: new Date() },
  },
{
    name: 'Petron - Cabanatuan',
    brand: 'Petron',
    address: 'Maharlika Highway, Cabanatuan City, Nueva Ecija',
    city: 'Cabanatuan',
    province: 'Nueva Ecija',
    latitude: 15.4867,
    longitude: 120.9661,
    isApproved: true,
    latestPrices: { regular: 72.50, premium: 74.90, diesel: 80.75, lastUpdated: new Date() },
  },
  {
    name: 'Shell - Cabanatuan',
    brand: 'Shell',
    address: 'Burgos Ave, Cabanatuan City, Nueva Ecija',
    city: 'Cabanatuan',
    province: 'Nueva Ecija',
    latitude: 15.4900,
    longitude: 120.9700,
    isApproved: true,
    latestPrices: { regular: 72.20, premium: 71.50, diesel: 79.30, lastUpdated: new Date() },
  },
  {
    name: 'Caltex - Cabanatuan',
    brand: 'Caltex',
    address: 'Rizal St, Cabanatuan City, Nueva Ecija',
    city: 'Cabanatuan',
    province: 'Nueva Ecija',
    latitude: 15.4850,
    longitude: 120.9640,
    isApproved: true,
    latestPrices: { regular: 74.80, premium: 76.10, diesel: 78.90, lastUpdated: new Date() },
  },


];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await GasStation.deleteMany({});
    await FuelPrice.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@fuelwatch.ph',
      password_hash: 'admin123',
      role: 'admin',
    });
    console.log(`👤 Admin created: admin@fuelwatch.ph / admin123`);

    // Create test user
    const testUser = await User.create({
      name: 'Test User',
      email: 'user@fuelwatch.ph',
      password_hash: 'user123',
      role: 'user',
    });
    console.log(`👤 User created: user@fuelwatch.ph / user123`);

    // Create stations
    const createdStations = [];
    for (const s of stations) {
      const station = await GasStation.create({
        name: s.name,
        brand: s.brand,
        address: s.address,
        city: s.city,
        province: s.province,
        location: { type: 'Point', coordinates: [s.longitude, s.latitude] },
        isApproved: s.isApproved,
        submittedBy: adminUser._id,
        latestPrices: s.latestPrices,
      });
      createdStations.push(station);
    }
    console.log(`⛽ Created ${createdStations.length} gas stations`);

    // Create price history for each station (last 14 days)
    const now = new Date();
    let priceCount = 0;
    for (const station of createdStations) {
      for (let d = 14; d >= 0; d--) {
        const date = new Date(now - d * 24 * 60 * 60 * 1000);
        const variation = () => (Math.random() - 0.5) * 2; // ±1 peso variation

        await FuelPrice.create({
          station_id: station._id,
          user_id: d % 2 === 0 ? adminUser._id : testUser._id,
          regular: +(station.latestPrices.regular + variation()).toFixed(2),
          premium: +(station.latestPrices.premium + variation()).toFixed(2),
          diesel: +(station.latestPrices.diesel + variation()).toFixed(2),
          timestamp: date,
          isApproved: true,
        });
        priceCount++;
      }
    }
    console.log(`📊 Created ${priceCount} price history records`);

    console.log('\n✅ Database seeded successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin: admin@fuelwatch.ph / admin123');
    console.log('User:  user@fuelwatch.ph  / user123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
