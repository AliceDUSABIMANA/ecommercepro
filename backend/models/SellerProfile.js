const mongoose = require('mongoose');

const sellerProfileSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    storeName: { type: String, required: true },
    storeDescription: { type: String },
    phone: { type: String },
    logoUrl: { type: String },
    status: { type: String, enum: ['pending', 'active', 'blocked'], default: 'pending' },
}, { timestamps: true });

module.exports = mongoose.model('SellerProfile', sellerProfileSchema);
