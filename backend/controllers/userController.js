const User = require('../models/User');

const getUsers = async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const updateUserStatus = async (req, res) => {
    const { status } = req.body;
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        user.status = status;
        await user.save();
        res.json(user);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const updateUserRole = async (req, res) => {
    const { role } = req.body;
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        user.role = role;
        await user.save();
        res.json(user);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

module.exports = { getUsers, updateUserStatus, updateUserRole };
