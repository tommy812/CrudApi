/**
 * Seed script — populates DB with realistic mock data for one restaurant.
 *
 * Usage: from server/  →  node scripts/seedMockData.js
 *
 * Creates: 1 superadmin (if missing), 1 manager, 1 restaurant, 4 roles,
 *          8 employees (each with job roles + payrate + hours), a full
 *          week of shifts for the current week, and a saved weekly forecast.
 *
 * Safe to re-run — uses upserts keyed on email/name/date.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const { startOfWeek, addDays, format } = require('date-fns');

const User       = require('../models/user.model');
const Restaurant = require('../models/restaurant.model');
const Role       = require('../models/role.model');
const Shift      = require('../models/shift.model');
const Forecast   = require('../models/forecast.model');

const MONGO_URI = process.env.MONGODB || process.env.MONGO_URI || 'mongodb://localhost:27017/rotaScheduler';

const ROLES = [
    { name: 'Chef',          color: '#ef4444' },
    { name: 'Pizza Chef',    color: '#f97316' },
    { name: 'Waiter',        color: '#3b82f6' },
    { name: 'Manager',       color: '#8b5cf6' },
];

const EMPLOYEES = [
    { firstName: 'Lucia',   lastName: 'Rossi',    role: 'Pizza Chef', payrate: 16, min: 35, max: 45 },
    { firstName: 'Marco',   lastName: 'Bianchi',  role: 'Chef',       payrate: 15, min: 30, max: 45 },
    { firstName: 'Sofia',   lastName: 'Ferrari',  role: 'Waiter',     payrate: 12, min: 20, max: 40 },
    { firstName: 'Luca',    lastName: 'Esposito', role: 'Waiter',     payrate: 12, min: 20, max: 40 },
    { firstName: 'Giulia',  lastName: 'Romano',   role: 'Waiter',     payrate: 13, min: 25, max: 40 },
    { firstName: 'Matteo',  lastName: 'Greco',    role: 'Pizza Chef', payrate: 17, min: 35, max: 45 },
    { firstName: 'Chiara',  lastName: 'Conti',    role: 'Manager',    payrate: 20, min: 40, max: 45 },
    { firstName: 'Alessandro', lastName: 'Russo', role: 'Chef',       payrate: 15, min: 30, max: 45 },
];

const SHIFT_PATTERN = {
    Chef:       { start: '15:00', end: '23:00', break: 30 },
    'Pizza Chef': { start: '15:30', end: '23:30', break: 30 },
    Waiter:     { start: '17:00', end: '23:30', break: 15 },
    Manager:    { start: '14:00', end: '22:00', break: 30 },
};

const FORECAST_DAILY = [3200, 3000, 3500, 3800, 4800, 5400, 4600]; // Mon..Sun

(async () => {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');

    // 1) Restaurant
    let restaurant = await Restaurant.findOne({ name: 'Franco Manca — Brixton' });
    if (!restaurant) {
        restaurant = await Restaurant.create({
            name: 'Franco Manca — Brixton',
            address: { line1: '4 Market Row', city: 'London', postcode: 'SW9 8LD', country: 'UK' },
            latitude: 51.4626, longitude: -0.1146,
            phone: '020 7738 3021',
            email: 'brixton@francomanca.co.uk',
            openingHours: {
                monday:    { open: '12:00', close: '23:00' },
                tuesday:   { open: '12:00', close: '23:00' },
                wednesday: { open: '12:00', close: '23:00' },
                thursday:  { open: '12:00', close: '23:00' },
                friday:    { open: '12:00', close: '23:30' },
                saturday:  { open: '12:00', close: '23:30' },
                sunday:    { open: '12:00', close: '22:30' },
            },
        });
        console.log('✓ Created restaurant:', restaurant.name);
    } else {
        console.log('• Restaurant exists:', restaurant.name);
    }

    // 2) Roles
    const roleDocs = {};
    for (const r of ROLES) {
        let role = await Role.findOne({ name: r.name, restaurant: restaurant._id });
        if (!role) {
            role = await Role.create({ ...r, restaurant: restaurant._id });
            console.log('✓ Created role:', r.name);
        }
        roleDocs[r.name] = role;
    }

    // 3) Manager user
    let manager = await User.findOne({ email: 'manager@francomanca.dev' });
    if (!manager) {
        manager = new User({
            firstName: 'Site',
            lastName: 'Manager',
            email: 'manager@francomanca.dev',
            password: 'Test1234!',
            authRole: 'manager',
            jobRoles: [roleDocs['Manager']._id],
            restaurants: [restaurant._id],
            payrate: 22,
            minHoursPerWeek: 40,
            maxHoursPerWeek: 48,
            hireDate: new Date('2023-01-01'),
        });
        await manager.save();
        console.log('✓ Created manager: manager@francomanca.dev / Test1234!');
    } else {
        // Ensure manager is assigned to this restaurant
        const ids = (manager.restaurants || []).map(String);
        if (!ids.includes(String(restaurant._id))) {
            manager.restaurants.push(restaurant._id);
            await manager.save();
            console.log('• Manager updated: added restaurant link');
        } else {
            console.log('• Manager exists');
        }
    }

    // 4) Employees
    const empDocs = [];
    for (const e of EMPLOYEES) {
        const email = `${e.firstName.toLowerCase()}.${e.lastName.toLowerCase()}@francomanca.dev`;
        let emp = await User.findOne({ email });
        if (!emp) {
            emp = new User({
                firstName: e.firstName,
                lastName:  e.lastName,
                email,
                password: 'Staff1234!',
                authRole: 'staff',
                jobRoles: [roleDocs[e.role]._id],
                restaurants: [restaurant._id],
                payrate: e.payrate,
                minHoursPerWeek: e.min,
                maxHoursPerWeek: e.max,
                hireDate: new Date('2024-03-01'),
            });
            await emp.save();
            console.log('✓ Created employee:', emp.firstName, emp.lastName);
        } else {
            // Ensure assignment + jobRole present
            let changed = false;
            if (!(emp.restaurants || []).map(String).includes(String(restaurant._id))) {
                emp.restaurants.push(restaurant._id); changed = true;
            }
            if (!(emp.jobRoles || []).map(String).includes(String(roleDocs[e.role]._id))) {
                emp.jobRoles = [roleDocs[e.role]._id]; changed = true;
            }
            if (changed) { await emp.save(); console.log('• Employee updated:', emp.firstName); }
            else console.log('• Employee exists:', emp.firstName);
        }
        empDocs.push({ doc: emp, role: e.role });
    }

    // 5) Shifts for the current week (Mon–Sun)
    const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 });
    const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

    // Clear existing shifts for this restaurant + week to avoid duplicates
    await Shift.deleteMany({
        restaurant: restaurant._id,
        shiftDate: { $gte: weekDates[0], $lte: weekDates[6] },
    });

    let shiftsCreated = 0;
    for (const date of weekDates) {
        const dayOfWeek = date.getDay(); // 0=Sun..6=Sat
        // Each weekday: rotate ~6 of 8 staff. Busy days (Fri/Sat) → all 8.
        const isBusy = dayOfWeek === 5 || dayOfWeek === 6 || dayOfWeek === 0;
        const count  = isBusy ? empDocs.length : Math.max(4, empDocs.length - 2);

        // Rotate selection so different people work different days
        const startIdx = dayOfWeek % empDocs.length;
        for (let i = 0; i < count; i++) {
            const { doc: emp, role } = empDocs[(startIdx + i) % empDocs.length];
            const p = SHIFT_PATTERN[role] || SHIFT_PATTERN.Waiter;
            await Shift.create({
                employee: emp._id,
                restaurant: restaurant._id,
                jobRole: roleDocs[role]._id,
                shiftDate: date,
                startTime: p.start,
                endTime: p.end,
                breakDuration: p.break,
                notes: '',
                status: 'draft',
            });
            shiftsCreated++;
        }
    }
    console.log(`✓ Created ${shiftsCreated} shifts for week of ${format(weekStart, 'yyyy-MM-dd')}`);

    // 6) Weekly forecast
    const weekStartStr = format(weekStart, 'yyyy-MM-dd');
    await Forecast.findOneAndUpdate(
        { restaurant: restaurant._id, weekStartDate: weekStartStr },
        {
            restaurant: restaurant._id,
            weekStartDate: weekStartStr,
            days: weekDates.map((d, i) => ({
                date: format(d, 'yyyy-MM-dd'),
                salesForecast: FORECAST_DAILY[i],
                covers: Math.round(FORECAST_DAILY[i] / 28),
                notes: [5, 6].includes(d.getDay()) ? 'Peak service' : '',
            })),
            createdBy: manager._id,
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
    );
    console.log('✓ Saved forecast for week of', weekStartStr);

    console.log('\n=== Done ===');
    console.log('Login as manager:  manager@francomanca.dev  /  Test1234!');
    console.log('Login as staff:    lucia.rossi@francomanca.dev  /  Staff1234!');
    process.exit(0);
})().catch(err => { console.error(err); process.exit(1); });
