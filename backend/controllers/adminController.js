const User = require('../models/User');
const Order = require('../models/Order');
const SellerProfile = require('../models/SellerProfile');
const Product = require('../models/Product');

const getAdminStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments({ role: 'customer' });
        const pendingSellers = await SellerProfile.countDocuments({ status: 'pending' });

        // Active orders are any that are not cancelled
        const activeOrders = await Order.countDocuments({ status: { $ne: 'CANCELLED' } });

        // Calculate Total Revenue from PAID orders
        const orders = await Order.find({ paymentStatus: 'PAID' });
        const totalRevenue = orders.reduce((acc, curr) => acc + curr.totalPrice, 0);

        const totalProducts = await Product.countDocuments();
        const totalSellers = await User.countDocuments({ role: 'seller' });

        res.json({
            totalUsers,
            pendingSellers,
            activeOrders,
            totalRevenue,
            totalProducts,
            totalSellers
        });
    } catch (err) {
        console.error('Admin Stats Error:', err);
        res.status(500).json({ msg: 'Server Error fetching admin stats' });
    }
};

module.exports = { getAdminStats };
