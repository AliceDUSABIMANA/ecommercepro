const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    customer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    items: [{
        product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
        seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
        name: String,
        quantity: { type: Number, required: true },
        price: { type: Number, required: true },
    }],
    totalPrice: { type: Number, required: true },
    shippingFee: { type: Number, default: 0 },
    paymentMethod: { type: String, enum: ['MoMo', 'Card', 'PayPal'], required: true },
    paymentStatus: { type: String, enum: ['PENDING', 'PAID', 'FAILED'], default: 'PENDING' },
    shippingDetails: {
        fullName: String,
        phone: String,
        city: String,
        addressLine: String,
    },
    status: { type: String, enum: ['PENDING', 'PAID', 'SHIPPED', 'DELIVERED', 'CANCELLED'], default: 'PENDING' },
    shippingStatus: { type: String, enum: ['NOT_SHIPPED', 'IN_TRANSIT', 'DELIVERED'], default: 'NOT_SHIPPED' },
    paymentReference: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Order', orderSchema);
