const User = require('../models/User');
const SellerProfile = require('../models/SellerProfile');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const { OAuth2Client } = require('google-auth-library');

const signup = async (req, res) => {
    const { name, email, password, role } = req.body;
    try {
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        user = new User({ name, email, password, role: role || 'customer' });

        if (role === 'seller') {
            const { storeName, phone } = req.body;
            if (!storeName) return res.status(400).json({ msg: 'Store name is required for sellers' });

            const sellerProfile = new SellerProfile({
                user: user._id,
                storeName,
                phone
            });
            await sellerProfile.save();
            user.sellerProfile = sellerProfile._id;
            user.status = 'pending'; // Sellers might need admin approval
        }

        // Generate OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = otp;
        user.otpExpire = Date.now() + 10 * 1000 * 60; // 10 mins

        await user.save();

        const html = `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 12px; background-color: #ffffff;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #8b5cf6; margin: 0; font-size: 28px; font-weight: 800;">ACD Women shop</h1>
                </div>
                <div style="padding: 20px; text-align: center; background-color: #f9fafb; border-radius: 8px;">
                    <h2 style="color: #1f2937; margin-bottom: 10px;">Verify Your Email</h2>
                    <p style="color: #6b7280; font-size: 16px; margin-bottom: 24px;">Please use the verification code below to complete your registration.</p>
                    <div style="display: inline-block; padding: 16px 32px; background-color: #ffffff; border: 2px solid #8b5cf6; border-radius: 8px; font-size: 32px; font-weight: 800; letter-spacing: 4px; color: #8b5cf6; margin-bottom: 24px;">
                        ${otp}
                    </div>
                    <p style="color: #6b7280; font-size: 14px;">This code is valid for <strong>10 minutes</strong>. If you didn't request this, please ignore this email.</p>
                </div>
                <div style="margin-top: 30px; border-top: 1px solid #e5e7eb; padding-top: 20px; text-align: center; color: #9ca3af; font-size: 12px;">
                    &copy; 2026 ACD Women shop. All rights reserved.
                </div>
            </div>
        `;

        await sendEmail(email, 'Verify Your Email', `Your OTP for ACD Women shop is: ${otp}`, html);

        res.status(201).json({ msg: 'Registration successful. Please verify your email with the OTP sent.' });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

        if (!user.isVerified) return res.status(403).json({ msg: 'Please verify your email first' });
        if (user.status === 'blocked') return res.status(403).json({ msg: 'Your account is blocked' });

        const isMatch = await user.comparePassword(password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

        // Generate and send OTP for 2FA
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = otp;
        user.otpExpire = Date.now() + 10 * 1000 * 60; // 10 mins
        await user.save();

        const html = `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 12px; background-color: #ffffff;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #8b5cf6; margin: 0; font-size: 28px; font-weight: 800;">ACD Women shop</h1>
                </div>
                <div style="padding: 20px; text-align: center; background-color: #f9fafb; border-radius: 8px;">
                    <h2 style="color: #1f2937; margin-bottom: 10px;">Login Verification</h2>
                    <p style="color: #6b7280; font-size: 16px; margin-bottom: 24px;">Please use the verification code below to complete your sign-in.</p>
                    <div style="display: inline-block; padding: 16px 32px; background-color: #ffffff; border: 2px solid #8b5cf6; border-radius: 8px; font-size: 32px; font-weight: 800; letter-spacing: 4px; color: #8b5cf6; margin-bottom: 24px;">
                        ${otp}
                    </div>
                    <p style="color: #6b7280; font-size: 14px;">This code is valid for <strong>10 minutes</strong>. For your security, never share this code.</p>
                </div>
                <div style="margin-top: 30px; border-top: 1px solid #e5e7eb; padding-top: 20px; text-align: center; color: #9ca3af; font-size: 12px;">
                    &copy; 2026 ACD Women shop. All rights reserved.
                </div>
            </div>
        `;

        await sendEmail(email, 'Login Verification Code', `Your login verification code for ACD Women shop is: ${otp}`, html);

        res.json({ msg: 'OTP sent to email', requires2FA: true });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user.id).select('-password');
        res.json(user);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const forgotPassword = async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) return res.status(404).json({ msg: 'User not found' });

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        user.otp = otp;
        user.otpExpire = Date.now() + 10 * 60 * 1000;
        await user.save();

        const html = `
            <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e5e7eb; border-radius: 12px; background-color: #ffffff;">
                <div style="text-align: center; margin-bottom: 30px;">
                    <h1 style="color: #8b5cf6; margin: 0; font-size: 28px; font-weight: 800;">ACD Women shop</h1>
                </div>
                <div style="padding: 20px; text-align: center; background-color: #f9fafb; border-radius: 8px;">
                    <h2 style="color: #1f2937; margin-bottom: 10px;">Reset Your Password</h2>
                    <p style="color: #6b7280; font-size: 16px; margin-bottom: 24px;">Please use the verification code below to reset your password.</p>
                    <div style="display: inline-block; padding: 16px 32px; background-color: #ffffff; border: 2px solid #8b5cf6; border-radius: 8px; font-size: 32px; font-weight: 800; letter-spacing: 4px; color: #8b5cf6; margin-bottom: 24px;">
                        ${otp}
                    </div>
                    <p style="color: #6b7280; font-size: 14px;">This code is valid for <strong>10 minutes</strong>. If you didn't request a password reset, please ignore this email.</p>
                </div>
                <div style="margin-top: 30px; border-top: 1px solid #e5e7eb; padding-top: 20px; text-align: center; color: #9ca3af; font-size: 12px;">
                    &copy; 2026 ACD Women shop. All rights reserved.
                </div>
            </div>
        `;

        await sendEmail(email, 'Password Reset OTP', `Your OTP is: ${otp}`, html);
        res.json({ msg: 'OTP sent to email' });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const verifyOTP = async (req, res) => {
    const { email, otp } = req.body;
    try {
        const user = await User.findOne({ email, otp, otpExpire: { $gt: Date.now() } });
        if (!user) return res.status(400).json({ msg: 'Invalid or expired OTP' });

        user.isVerified = true;
        user.otp = undefined;
        user.otpExpire = undefined;
        await user.save();

        const payload = { user: { id: user.id, role: user.role } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' }, (err, token) => {
            if (err) throw err;
            res.json({
                msg: 'OTP verified successfully',
                token,
                user: { id: user.id, name: user.name, email: user.email, role: user.role }
            });
        });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const resetPassword = async (req, res) => {
    const { email, password } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user || !user.isVerified) return res.status(400).json({ msg: 'User not verified' });

        user.password = password;
        await user.save();

        res.json({ msg: 'Password reset successfully' });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const googleLogin = async (req, res) => {
    const { tokenId } = req.body;
    const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

    try {
        const ticket = await client.verifyIdToken({
            idToken: tokenId,
            audience: process.env.GOOGLE_CLIENT_ID,
        });
        const { name, email, sub: googleId } = ticket.getPayload();

        let user = await User.findOne({ email });
        if (!user) {
            user = new User({ name, email, googleId, isVerified: true });
            await user.save();
        }

        const payload = { user: { id: user.id, role: user.role } };
        jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1d' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
        });
    } catch (err) {
        console.error('Google Auth Error:', err.message);
        res.status(500).json({ msg: 'Google login failed', error: err.message });
    }
};

module.exports = { signup, login, getMe, forgotPassword, verifyOTP, resetPassword, googleLogin };
