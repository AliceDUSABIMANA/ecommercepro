const SellerProfile = require('../models/SellerProfile');
const User = require('../models/User');

const getSellers = async (req, res) => {
    try {
        const sellers = await SellerProfile.find().populate('user', 'name email');
        res.json(sellers);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const getSellerProfile = async (req, res) => {
    try {
        let profile = await SellerProfile.findOne({ user: req.user.id });
        if (!profile) {
            profile = new SellerProfile({ user: req.user.id, storeName: 'New Store' });
            await profile.save();
        }
        res.json(profile);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const updateSellerProfile = async (req, res) => {
    try {
        const profile = await SellerProfile.findOneAndUpdate(
            { user: req.user.id },
            { $set: req.body },
            { new: true, upsert: true }
        );
        res.json(profile);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const approveSeller = async (req, res) => {
    const { status } = req.body;
    try {
        const profile = await SellerProfile.findById(req.params.id);
        if (!profile) return res.status(404).json({ msg: 'Seller profile not found' });

        profile.status = status;
        await profile.save();

        // If active, ensure user role is seller (if not already)
        if (status === 'active') {
            await User.findByIdAndUpdate(profile.user, { role: 'seller' });
        }

        res.json(profile);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

module.exports = { getSellers, getSellerProfile, updateSellerProfile, approveSeller };
