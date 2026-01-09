const nodemailer = require('nodemailer');
require('dotenv').config();

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.GMAIL_USER,
        pass: process.env.GMAIL_PASS,
    },
});

const sendEmail = async (to, subject, text, html) => {
    if (!process.env.GMAIL_USER || !process.env.GMAIL_PASS) {
        console.log('--- Email Simulation ---');
        console.log(`To: ${to}`);
        console.log(`Subject: ${subject}`);
        console.log(`Content (Text): ${text}`);
        if (html) console.log(`Content (HTML): [Styled HTML Content]`);
        console.log('------------------------');
        return;
    }

    const mailOptions = {
        from: `ACD Women shop <${process.env.GMAIL_USER}>`,
        to,
        subject,
        text,
        html: html || text,
    };

    try {
        await transporter.sendMail(mailOptions);
    } catch (err) {
        console.error('Email send error:', err);
    }
};

module.exports = sendEmail;
