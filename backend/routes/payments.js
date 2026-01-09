const express = require('express');
const router = express.Router();
const { auth } = require('../middleware/auth');
const Order = require('../models/Order');
const { createPaymentIntent, confirmStripePayment } = require('../controllers/paymentController');

const momoService = require('../services/momoService');

// MTN MoMo Payment Integration
router.post('/momo', auth, async (req, res) => {
    const { orderId, phoneNumber } = req.body;
    try {
        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ msg: 'Order not found' });

        console.log(`🚀 Initiating real MoMo payment for order ${orderId} (${order.totalPrice} FRW)`);

        /**
         * IMPORTANT: In Sandbox, currency is often fixed to EUR for tests.
         * We pass the amount as is or could do a conversion if needed, 
         * but for sandbox 'EUR' + original price is usually fine to trigger the mock prompt.
         */
        const referenceId = await momoService.requestToPay(
            order.totalPrice,
            phoneNumber,
            `EXT-${orderId}`,
            orderId
        );

        // Save reference for status tracking
        order.paymentReference = referenceId;
        await order.save();

        // Start a background polling for status (simplified for demo)
        // In production, you'd use a Webhook (Callback URL)
        const pollStatus = setInterval(async () => {
            try {
                const statusData = await momoService.getTransactionStatus(referenceId);
                if (statusData.status === 'SUCCESSFUL') {
                    order.paymentStatus = 'PAID';
                    order.status = 'PAID';
                    await order.save();
                    console.log(`✅ Order ${orderId} MARKED AS PAID via MoMo`);
                    clearInterval(pollStatus);
                } else if (statusData.status === 'FAILED' || statusData.status === 'REJECTED') {
                    order.paymentStatus = 'FAILED';
                    await order.save();
                    console.log(`❌ MoMo Payment FAILED for order ${orderId}`);
                    clearInterval(pollStatus);
                }
            } catch (err) {
                console.error('Polling error:', err.message);
            }
        }, 5000); // Poll every 5 seconds

        // Stop polling after 2 minutes if no result
        setTimeout(() => clearInterval(pollStatus), 120000);

        res.json({
            msg: 'Payment initiated. Check your phone for the MoMo prompt.',
            referenceId
        });
    } catch (err) {
        console.error('MoMo Route Error:', err.message);
        res.status(500).json({ msg: 'MoMo Payment failed to initiate', error: err.message });
    }
});

// Second Method: PayPal/Stripe (Simulated)
router.post('/other', auth, async (req, res) => {
    const { orderId, method } = req.body;
    try {
        const order = await Order.findById(orderId);
        if (!order) return res.status(404).json({ msg: 'Order not found' });

        order.paymentStatus = 'PAID';
        order.paymentMethod = method;
        order.status = 'PAID';
        await order.save();

        res.json({ msg: `Payment via ${method} successful.` });
    } catch (err) {
        res.status(500).send('Server error');
    }
});

// Stripe Payment Integration
router.post('/create-payment-intent', auth, createPaymentIntent);
router.post('/confirm-stripe', auth, confirmStripePayment);

module.exports = router;
