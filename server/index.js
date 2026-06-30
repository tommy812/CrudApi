const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const authRoute          = require('./routes/auth.route.js');
const userRoute          = require('./routes/user.route.js');
const roleRoute          = require('./routes/role.route.js');
const shiftRoute         = require('./routes/shift.route.js');
const restaurantRoute    = require('./routes/restaurant.route.js');
const unavailabilityRoute = require('./routes/unavailability.route.js');
const payrollRoute       = require('./routes/payroll.route.js');
const documentRoute      = require('./routes/document.route.js');
const aiScheduleRoute    = require('./routes/aiSchedule.route.js');
const holidayRoute       = require('./routes/holiday.route.js');
const shiftSwapRoute     = require('./routes/shiftSwap.route.js');
const forecastRoute      = require('./routes/forecast.route.js');

const app = express();

// Security headers
app.use(helmet());

// CORS — allow the Vite dev server and production build
app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://localhost:4173',
        process.env.FRONTEND_URL,
    ].filter(Boolean),
    credentials: true,
}));

// Rate limiting — 100 requests per 15 min per IP
app.use(rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests, please try again later.' },
}));

// Body parser
app.use(express.json({ limit: '10mb' }));

// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth',           authRoute);
app.use('/api/users',          userRoute);
app.use('/api/roles',          roleRoute);
app.use('/api/shifts',         shiftRoute);
app.use('/api/restaurants',    restaurantRoute);
app.use('/api/unavailability', unavailabilityRoute);
app.use('/api/payroll',        payrollRoute);
app.use('/api/documents',      documentRoute);
app.use('/api/ai-schedule',    aiScheduleRoute);
app.use('/api/holidays',       holidayRoute);
app.use('/api/shift-swaps',    shiftSwapRoute);
app.use('/api/forecasts',      forecastRoute);

// Health check
app.get('/', (_req, res) => res.json({ status: 'ok', version: '1.0.0' }));

// Global error handler
app.use((err, _req, res, _next) => {
    console.error(err);
    res.status(err.status || 500).json({ message: err.message || 'Internal Server Error' });
});

mongoose
    .connect(process.env.MONGODB)
    .then(() => {
        console.log('Connected to MongoDB');
        const port = process.env.PORT || 3000;
        app.listen(port, () => console.log(`Server running on port ${port}`));
    })
    .catch((err) => {
        console.error('Failed to connect to MongoDB:', err.message);
        process.exit(1);
    });
