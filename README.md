# ⛽ FuelWatch — Real-Time Gas Price Tracker

FuelWatch is a full-stack web application that lets users discover nearby gas stations, view crowdsourced fuel prices, and submit real-time price updates — all on an interactive map.

---

## 🗂 Project Structure

```
fuelwatch/
├── backend/                # Node.js + Express + MongoDB API
│   ├── models/             # Mongoose schemas (User, GasStation, FuelPrice)
│   ├── routes/             # REST API routes
│   ├── middleware/         # Auth & admin middleware
│   ├── socket/             # Socket.io real-time handler
│   ├── scripts/            # Database seed script
│   └── server.js           # Entry point
│
├── frontend/               # React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── api/            # Axios client + Socket.io singleton
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Auth + Toast context providers
│   │   ├── hooks/          # Custom React hooks
│   │   ├── pages/          # Page-level components
│   │   └── utils/          # Helper functions
│   └── index.html
│
├── docker-compose.yml      # Full-stack Docker setup
└── README.md
```

---

## ✅ Features

| Feature | Description |
|---|---|
| 🗺 Interactive Map | Leaflet.js map with custom markers per fuel brand |
| 📍 GPS Detection | Browser Geolocation API with fallback to Manila |
| 🔄 Real-Time Updates | Socket.io broadcasts price changes to all users |
| 💰 Price Reporting | Submit Regular / Premium / Diesel prices |
| 📊 Price History | 30-day chart per station using Chart.js |
| 🏆 Cheapest Nearby | Ranked list of cheapest fuel by type |
| 🔍 Station Search | Full-text search on station name/address |
| 🔐 Auth System | JWT authentication, register/login |
| 🛡 Admin Dashboard | Approve stations, manage users, remove fake reports |
| 📱 Responsive | Works on mobile and desktop |

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- **Node.js** 18+ and **npm**
- **MongoDB** 6+ running locally, or a MongoDB Atlas connection string

### 1. Clone & Setup

```bash
git clone https://github.com/your-repo/fuelwatch.git
cd fuelwatch
```

### 2. Backend Setup

```bash
cd backend
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET
npm install
```

### 3. Seed the Database

```bash
npm run seed
```

This creates:
- Admin user: `admin@fuelwatch.ph` / `admin123`
- Test user: `user@fuelwatch.ph` / `user123`
- 8 approved gas stations in Metro Manila with 14-day price history

### 4. Start the Backend

```bash
npm run dev       # Development with nodemon
# or
npm start         # Production
```

Backend runs on **http://localhost:5000**

### 5. Frontend Setup

```bash
cd ../frontend
cp .env.example .env
npm install
npm run dev
```

Frontend runs on **http://localhost:5173**

---

## 🐳 Docker Compose (Recommended)

Run the entire stack with one command:

```bash
docker-compose up --build
```

This starts:
- **MongoDB** on port 27017
- **Backend API** on port 5000
- **Frontend** on port 5173

Seed the database after startup:
```bash
docker-compose exec backend npm run seed
```

---

## 🌐 API Reference

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/auth/register` | Register new user |
| POST | `/api/auth/login` | Login, returns JWT |
| GET  | `/api/auth/me` | Get current user (auth required) |
| PUT  | `/api/auth/profile` | Update profile (auth required) |

### Stations
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/stations/nearby?lat=&lng=&radius=` | Get nearby stations (sorted by distance) |
| GET | `/api/stations/cheapest?lat=&lng=&fuelType=` | Get cheapest stations near you |
| GET | `/api/stations/search?q=` | Full-text search |
| GET | `/api/stations/:id` | Station details + price history |
| POST | `/api/stations` | Submit new station (auth required) |

### Prices
| Method | Endpoint | Description |
|---|---|---|
| POST | `/api/prices/report` | Submit price report (auth required) |
| GET  | `/api/prices/station/:id` | Get paginated price reports for a station |
| GET  | `/api/prices/my-reports` | Your submitted reports (auth required) |

### Admin (admin role required)
| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/admin/stats` | Dashboard statistics |
| GET | `/api/admin/stations` | All stations with filtering |
| PUT | `/api/admin/stations/:id/approve` | Approve a station |
| DELETE | `/api/admin/stations/:id` | Delete station |
| GET | `/api/admin/reports` | All price reports |
| PUT | `/api/admin/reports/:id/flag` | Flag a report |
| DELETE | `/api/admin/reports/:id` | Remove report |
| GET | `/api/admin/users` | All users |
| PUT | `/api/admin/users/:id/toggle` | Enable/disable user |
| PUT | `/api/admin/users/:id/role` | Change user role |

### Health
| Method | Endpoint |
|---|---|
| GET | `/api/health` |

---

## 🔌 WebSocket Events

### Server → Client
| Event | Payload | Description |
|---|---|---|
| `price:update` | `{ stationId, updatedPrices, stationName, report, timestamp }` | New price report submitted |
| `station:approved` | `{ stationId, name }` | Admin approved a station |
| `users:online` | `number` | Live connected user count |

### Client → Server
| Event | Payload | Description |
|---|---|---|
| `station:subscribe` | `stationId` | Subscribe to a station's updates |
| `station:unsubscribe` | `stationId` | Unsubscribe |
| `location:update` | `{ lat, lng }` | Share user location |

---

## 🗄 Database Schema

### GasStations
```js
{
  name, brand, address, city, province,
  location: { type: 'Point', coordinates: [lng, lat] },  // GeoJSON
  latestPrices: { regular, premium, diesel, lastUpdated },
  isApproved, submittedBy, totalReports,
  createdAt, updatedAt
}
```

### FuelPrices
```js
{
  station_id, user_id,
  regular, premium, diesel,  // ₱ per liter
  notes, timestamp,
  isApproved, isFlagged,
  createdAt
}
```

### Users
```js
{
  name, email, password_hash,
  role: 'user' | 'admin',
  isActive, reportsCount, lastLogin,
  createdAt
}
```

---

## ⚙️ Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/fuelwatch
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

### Frontend (`frontend/.env`)
```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## 📦 Production Deployment

### Option 1: Render + MongoDB Atlas

1. Push to GitHub
2. Create a **MongoDB Atlas** free cluster, get the connection string
3. Deploy backend to [Render](https://render.com) as a Web Service:
   - Root: `backend/`
   - Build: `npm install`
   - Start: `node server.js`
   - Set env vars: `MONGODB_URI`, `JWT_SECRET`, `CLIENT_URL` (your frontend URL)
4. Deploy frontend to [Vercel](https://vercel.com):
   - Root: `frontend/`
   - Build: `npm run build`
   - Output: `dist/`
   - Set `VITE_API_URL` and `VITE_SOCKET_URL` to your Render backend URL

### Option 2: VPS (Ubuntu) with PM2 + Nginx

```bash
# Backend
cd backend
npm install --production
JWT_SECRET=... MONGODB_URI=... pm2 start server.js --name fuelwatch-api

# Frontend
cd ../frontend
npm install && npm run build
# Serve /dist with Nginx or Caddy
```

### Nginx config example
```nginx
server {
    listen 80;
    server_name yourdomain.com;

    # Frontend
    location / {
        root /var/www/fuelwatch/frontend/dist;
        try_files $uri /index.html;
    }

    # Backend API + WebSocket
    location /api/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
    }

    location /socket.io/ {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS |
| Map | Leaflet.js + react-leaflet |
| Charts | Chart.js + react-chartjs-2 |
| Backend | Node.js, Express.js |
| Database | MongoDB + Mongoose (2dsphere geospatial) |
| Real-Time | Socket.io |
| Auth | JWT (jsonwebtoken) + bcryptjs |
| Fonts | Rajdhani (display), DM Sans (body), JetBrains Mono |

---

## 🧑‍💻 Development Tips

- `npm run seed` resets the database and populates demo data
- The map defaults to Metro Manila if GPS is denied
- All price submissions are broadcast immediately via WebSocket
- Admin accounts can auto-approve their own station submissions
- Station search uses MongoDB full-text index on `name` + `address`

---

## 📄 License

MIT License — free to use, modify, and deploy.
#   T u p e - R e p o s i t o r y  
 