const Anthropic = require('@anthropic-ai/sdk');
const User = require('../models/user.model');
const Unavailability = require('../models/unavailability.model');
const Restaurant = require('../models/restaurant.model');

const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// Fetch 7-day weather forecast from Open-Meteo if the venue has lat/lng
async function fetchWeather(lat, lng, weekStart) {
    try {
        const url = new URL('https://api.open-meteo.com/v1/forecast');
        url.searchParams.set('latitude', lat);
        url.searchParams.set('longitude', lng);
        url.searchParams.set('daily', 'weathercode,temperature_2m_max,temperature_2m_min,precipitation_sum');
        url.searchParams.set('start_date', weekStart);
        url.searchParams.set('end_date', addDays(weekStart, 6));
        url.searchParams.set('timezone', 'auto');

        const res = await fetch(url.toString());
        if (!res.ok) return null;
        const data = await res.json();

        return data.daily.time.map((date, i) => ({
            date,
            weatherCode: data.daily.weathercode[i],
            maxTemp: data.daily.temperature_2m_max[i],
            minTemp: data.daily.temperature_2m_min[i],
            precipitation: data.daily.precipitation_sum[i],
        }));
    } catch {
        return null;
    }
}

function addDays(dateStr, days) {
    const d = new Date(dateStr);
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
}

function describeWeather(code, maxTemp, precip) {
    let desc = '';
    if (code <= 1) desc = 'Clear/sunny';
    else if (code <= 3) desc = 'Partly cloudy';
    else if (code <= 48) desc = 'Foggy';
    else if (code <= 67) desc = 'Rainy';
    else if (code <= 77) desc = 'Snowy';
    else if (code <= 82) desc = 'Rain showers';
    else desc = 'Stormy';
    return `${desc}, ${maxTemp}°C${precip > 2 ? `, ${precip}mm rain` : ''}`;
}

// Check if an employee is unavailable on a given date
function isUnavailable(unavailabilities, employeeId, dateStr) {
    const date = new Date(dateStr);
    const weekday = DAY_NAMES[date.getDay()];

    for (const ua of unavailabilities) {
        if (String(ua.employee) !== String(employeeId)) continue;
        if (ua.status !== 'approved') continue;

        if (ua.type === 'recurring' && ua.unavailableDays) {
            if (ua.unavailableDays.some(d => d.day === weekday)) return true;
        }
        if (ua.type === 'one-off') {
            if (ua.date) {
                const uaDate = new Date(ua.date).toISOString().slice(0, 10);
                if (uaDate === dateStr) return true;
            }
            if (ua.dateRange?.from && ua.dateRange?.to) {
                const from = new Date(ua.dateRange.from).toISOString().slice(0, 10);
                const to = new Date(ua.dateRange.to).toISOString().slice(0, 10);
                if (dateStr >= from && dateStr <= to) return true;
            }
        }
    }
    return false;
}

// POST /api/ai-schedule
const suggestSchedule = async (req, res) => {
    if (!process.env.ANTHROPIC_API_KEY) {
        return res.status(503).json({
            message: 'AI scheduling is not configured. Add ANTHROPIC_API_KEY to server/.env to enable it.',
        });
    }

    const { restaurant: restaurantId, weekStart } = req.body;
    if (!restaurantId || !weekStart) {
        return res.status(400).json({ message: 'restaurant and weekStart are required.' });
    }

    try {
        // Load restaurant
        const restaurant = await Restaurant.findById(restaurantId);
        if (!restaurant) return res.status(404).json({ message: 'Restaurant not found.' });

        // Load all employees for this restaurant
        const employees = await User.find({ restaurants: restaurantId, authRole: { $ne: 'superadmin' } })
            .select('_id firstName lastName jobRoles minHoursPerWeek maxHoursPerWeek payrate')
            .populate('jobRoles', 'name');

        if (employees.length === 0) {
            return res.status(400).json({ message: 'No employees found for this restaurant.' });
        }

        // Load approved unavailabilities
        const unavailabilities = await Unavailability.find({
            employee: { $in: employees.map(e => e._id) },
            status: 'approved',
            $or: [{ restaurant: restaurantId }, { restaurant: null }],
        });

        // Build week dates
        const weekDates = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

        // Build availability matrix
        const availabilityLines = employees.map(emp => {
            const name = `${emp.firstName} ${emp.lastName}`;
            const roles = emp.jobRoles?.map(r => r.name).join(', ') || 'General';
            const available = weekDates
                .filter(d => !isUnavailable(unavailabilities, emp._id, d))
                .map(d => {
                    const date = new Date(d);
                    return `${DAY_NAMES[date.getDay()]} ${d}`;
                });
            const unavailable = weekDates
                .filter(d => isUnavailable(unavailabilities, emp._id, d))
                .map(d => {
                    const date = new Date(d);
                    return DAY_NAMES[date.getDay()];
                });
            const hours = emp.minHoursPerWeek
                ? `target ${emp.minHoursPerWeek}–${emp.maxHoursPerWeek || emp.minHoursPerWeek + 16}h/week`
                : 'no hour targets';
            const unavailStr = unavailable.length ? ` | UNAVAILABLE: ${unavailable.join(', ')}` : '';
            return `- ${name} (${roles}, ${hours})${unavailStr}`;
        });

        // Fetch weather if available
        let weatherSection = '';
        if (restaurant.latitude && restaurant.longitude) {
            const forecast = await fetchWeather(restaurant.latitude, restaurant.longitude, weekStart);
            if (forecast) {
                const weatherLines = forecast.map(f => {
                    const day = DAY_NAMES[new Date(f.date).getDay()];
                    return `  ${day} ${f.date}: ${describeWeather(f.weatherCode, f.maxTemp, f.precipitation)}`;
                });
                weatherSection = `\n\nWeather forecast for ${restaurant.address?.city || 'venue'}:\n${weatherLines.join('\n')}`;
            }
        }

        // Opening hours
        const daysOfWeek = ['monday','tuesday','wednesday','thursday','friday','saturday','sunday'];
        const openingLines = daysOfWeek.map(d => {
            const h = restaurant.openingHours?.[d];
            if (!h?.open) return `  ${d}: closed`;
            return `  ${d}: ${h.open}–${h.close}`;
        });

        const prompt = `You are a hospitality scheduling assistant helping a manager at ${restaurant.name} build a staff rota.

Week: ${weekStart} to ${addDays(weekStart, 6)}

Opening hours:
${openingLines.join('\n')}${weatherSection}

Staff availability for this week:
${availabilityLines.join('\n')}

Please suggest a full week rota. Consider:
- Only schedule staff on their available days
- Respect each employee's minimum/maximum weekly hour targets
- Ensure adequate coverage during opening hours each day (at least 2 staff per open day)
- Use typical hospitality shift times (e.g. 08:00–16:00, 12:00–20:00, 16:00–23:00)
- On busier days (Friday/Saturday) suggest more staff if enough are available
- Consider weather: if rain/storms are forecast, reduce staffing slightly as footfall may drop

Respond ONLY with valid JSON in this exact format (no markdown, no commentary):
{
  "reasoning": "1-3 sentence explanation of your approach",
  "shifts": [
    {
      "employeeId": "<MongoDB _id string>",
      "employeeName": "<full name>",
      "shiftDate": "<YYYY-MM-DD>",
      "startTime": "<HH:MM>",
      "endTime": "<HH:MM>",
      "notes": "<optional short note>"
    }
  ]
}

Employee IDs:
${employees.map(e => `${e._id} = ${e.firstName} ${e.lastName}`).join('\n')}`;

        const client = new Anthropic();
        const message = await client.messages.create({
            model: 'claude-opus-4-8',
            max_tokens: 4096,
            thinking: { type: 'adaptive' },
            messages: [{ role: 'user', content: prompt }],
        });

        // Extract text content (skip thinking blocks)
        const textBlock = message.content.find(b => b.type === 'text');
        if (!textBlock) {
            return res.status(500).json({ message: 'AI returned no text response.' });
        }

        let parsed;
        try {
            parsed = JSON.parse(textBlock.text.trim());
        } catch {
            // Try to extract JSON from response if Claude added any preamble
            const match = textBlock.text.match(/\{[\s\S]*\}/);
            if (match) {
                parsed = JSON.parse(match[0]);
            } else {
                return res.status(500).json({ message: 'AI returned invalid JSON.', raw: textBlock.text });
            }
        }

        res.status(200).json(parsed);
    } catch (err) {
        console.error('AI schedule error:', err);
        res.status(500).json({ message: err.message });
    }
};

module.exports = { suggestSchedule };
