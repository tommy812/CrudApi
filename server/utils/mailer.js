const nodemailer = require('nodemailer');

let transporter = null;

// Lazily initialise transporter only when SMTP credentials are configured
function getTransporter() {
    if (transporter) return transporter;

    if (process.env.SMTP_USER && process.env.SMTP_PASS) {
        transporter = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port: parseInt(process.env.SMTP_PORT || '587', 10),
            secure: false,
            auth: {
                user: process.env.SMTP_USER,
                pass: process.env.SMTP_PASS,
            },
        });
    }

    return transporter;
}

/**
 * Send a rota notification to a single employee.
 * @param {object} employee  - { firstName, lastName, email }
 * @param {Array}  shifts    - [{ shiftDate, startTime, endTime, jobRole }]
 * @param {string} venueName
 */
async function sendRotaEmail(employee, shifts, venueName = 'the venue') {
    const name = `${employee.firstName} ${employee.lastName}`;
    const email = employee.email;

    // Sort shifts by date for the email
    const sorted = [...shifts].sort((a, b) => a.shiftDate < b.shiftDate ? -1 : 1);

    const shiftLines = sorted.map(s => {
        const date = new Date(s.shiftDate).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' });
        const role = s.jobRole?.name ? ` (${s.jobRole.name})` : '';
        return `  • ${date}: ${s.startTime} – ${s.endTime}${role}`;
    }).join('\n');

    const text = `Hi ${name},\n\nYour rota for the upcoming week at ${venueName} has been published:\n\n${shiftLines}\n\nSee you there!\n\nRotaScheduler`;

    const xport = getTransporter();
    if (!xport) {
        // Stub — log to console when no SMTP is configured
        console.log(`[mailer] Would send rota email to ${name} <${email}>:\n${text}\n`);
        return;
    }

    await xport.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: email,
        subject: `Your rota for ${venueName} is ready`,
        text,
    });

    console.log(`[mailer] Sent rota email to ${name} <${email}>`);
}

module.exports = { sendRotaEmail };
