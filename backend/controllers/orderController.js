const Order = require('../models/Order');
const Product = require('../models/Product');

const createOrder = async (req, res) => {
    const { items, shippingDetails, paymentMethod, totalPrice, shippingFee } = req.body;
    try {
        const order = new Order({
            customer: req.user.id,
            items,
            shippingDetails,
            paymentMethod,
            totalPrice,
            shippingFee,
        });
        const savedOrder = await order.save();

        // Decrease stock for each product
        for (const item of items) {
            await Product.findByIdAndUpdate(item.product, { $inc: { stock: -item.quantity } });
        }

        res.status(201).json(savedOrder);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ customer: req.user.id }).sort('-createdAt');
        res.json(orders);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const getSellerOrders = async (req, res) => {
    try {
        // Orders that contain at least one item from this seller
        const orders = await Order.find({ 'items.seller': req.user.id }).populate('customer', 'name email').sort('-createdAt');

        // Filter items to show only what belongs to this seller if needed, 
        // but usually seller wants to see the whole order context but only their items
        const sellerSpecificOrders = orders.map(order => {
            const filteredItems = order.items.filter(item => item.seller.toString() === req.user.id);
            return { ...order._doc, items: filteredItems };
        });

        res.json(sellerSpecificOrders);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find().populate('customer', 'name email').sort('-createdAt');
        res.json(orders);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const updateOrderStatus = async (req, res) => {
    const { status, shippingStatus } = req.body;
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ msg: 'Order not found' });

        if (status) order.status = status;
        if (shippingStatus) order.shippingStatus = shippingStatus;

        await order.save();
        res.json(order);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const updatePaymentStatus = async (req, res) => {
    const { paymentStatus } = req.body;
    try {
        const order = await Order.findById(req.params.id);
        if (!order) return res.status(404).json({ msg: 'Order not found' });

        order.paymentStatus = paymentStatus;
        if (paymentStatus === 'PAID') order.status = 'PAID';

        await order.save();
        res.json(order);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

module.exports = { createOrder, getMyOrders, getSellerOrders, getAllOrders, updateOrderStatus, updatePaymentStatus };
