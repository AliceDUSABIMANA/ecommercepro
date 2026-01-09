const Review = require('../models/Review');
const Product = require('../models/Product');

const addReview = async (req, res) => {
    const { product, rating, comment } = req.body;
    try {
        // Optional: check if product exists or if user bought it (requirement says "they have bought it before" in frontend requirements)
        const newReview = new Review({
            user: req.user.id,
            product,
            rating,
            comment
        });
        await newReview.save();
        res.json(newReview);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const getProductReviews = async (req, res) => {
    try {
        const reviews = await Review.find({ product: req.params.productId }).populate('user', 'name');
        res.json(reviews);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const deleteReview = async (req, res) => {
    try {
        const review = await Review.findById(req.params.id);
        if (!review) return res.status(404).json({ msg: 'Review not found' });

        if (review.user.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await Review.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Review removed' });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

module.exports = { addReview, getProductReviews, deleteReview };
