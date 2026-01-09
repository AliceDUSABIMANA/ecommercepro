const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const Order = require('../models/Order');

// @desc    Create a Stripe Payment Intent
// @route   POST /api/payments/create-payment-intent
// @access  Private
exports.createPaymentIntent = async (req, res) => {
    const { orderId } = req.body;

    try {
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ msg: 'Order not found' });
        }

        // Create a PaymentIntent with the order amount and currency
        // Note: Stripe amount is in cents, so we multiply by 100
        // If currency is FRW, Stripe handles it differently. 
        // For test purposes, we'll use 'usd' or 'eur' if FRW is not supported or needs conversion.
        // Let's assume the user wants the currency to be the same as they use (likely FRW).

        const paymentIntent = await stripe.paymentIntents.create({
            amount: Math.round(order.totalPrice), // Assuming price is already in minor units if needed or just round it
            currency: 'rwf', // Rwandan Franc
            metadata: { orderId: order._id.toString() },
            automatic_payment_methods: {
                enabled: true,
            },
        });

        res.json({
            clientSecret: paymentIntent.client_secret,
        });
    } catch (err) {
        console.error('Stripe PaymentIntent Error:', err.message);
        res.status(500).json({ msg: 'Stripe PaymentIntent failed', error: err.message });
    }
};

// @desc    Confirm Stripe Payment (Webhook can also handle this)
// @route   POST /api/payments/confirm-stripe
// @access  Private
exports.confirmStripePayment = async (req, res) => {
    const { orderId, paymentIntentId } = req.body;

    try {
        const order = await Order.findById(orderId);
        if (!order) {
            return res.status(404).json({ msg: 'Order not found' });
        }

        // Verify with Stripe (optional if we trust the frontend, but better to verify)
        const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);

        if (paymentIntent.status === 'succeeded') {
            order.paymentStatus = 'PAID';
            order.status = 'PAID';
            order.paymentReference = paymentIntentId;
            order.paymentMethod = 'Card';
            await order.save();
            res.json({ msg: 'Payment confirmed successfully', order });
        } else {
            res.status(400).json({ msg: 'Payment not successful', status: paymentIntent.status });
        }
    } catch (err) {
        console.error('Stripe Confirmation Error:', err.message);
        res.status(500).json({ msg: 'Stripe confirmation failed', error: err.message });
    }
};
