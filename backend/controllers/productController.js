const Product = require('../models/Product');
const User = require('../models/User');

const getProducts = async (req, res) => {
    const { category, minPrice, maxPrice, search, page = 1, limit = 10 } = req.query;
    const query = {};

    if (category) query.category = category;
    if (minPrice || maxPrice) {
        query.price = {};
        if (minPrice) query.price.$gte = Number(minPrice);
        if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (search) query.name = { $regex: search, $options: 'i' };

    try {
        const products = await Product.find(query)
            .populate('seller', 'name')
            .limit(limit * 1)
            .skip((page - 1) * limit)
            .exec();

        const count = await Product.countDocuments(query);

        res.json({
            products,
            totalPages: Math.ceil(count / limit),
            currentPage: page,
        });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id).populate('seller', 'name');
        if (!product) return res.status(404).json({ msg: 'Product not found' });
        res.json(product);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const createProduct = async (req, res) => {
    const { name, description, price, stock, category } = req.body;
    let { imageUrl } = req.body;

    // Handle uploaded file
    if (req.file) {
        imageUrl = `/uploads/${req.file.filename}`;
    }

    try {
        const newProduct = new Product({
            name,
            description,
            price,
            stock,
            category,
            imageUrl,
            seller: req.user.id,
        });
        const product = await newProduct.save();
        res.json(product);
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
};

const updateProduct = async (req, res) => {
    try {
        let product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: 'Product not found' });

        // Check ownership or admin
        if (product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        const updateData = { ...req.body };
        if (req.file) {
            updateData.imageUrl = `/uploads/${req.file.filename}`;
        }

        product = await Product.findByIdAndUpdate(req.params.id, { $set: updateData }, { new: true });
        res.json(product);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: 'Product not found' });

        if (product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ msg: 'User not authorized' });
        }

        await Product.findByIdAndDelete(req.params.id);
        res.json({ msg: 'Product removed' });
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const getRelatedProducts = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) return res.status(404).json({ msg: 'Product not found' });

        const related = await Product.find({
            category: product.category,
            _id: { $ne: product._id },
        }).limit(6);

        res.json(related);
    } catch (err) {
        res.status(500).send('Server error');
    }
};

const getSellerProducts = async (req, res) => {
    try {
        const products = await Product.find({ seller: req.user.id })
            .populate('seller', 'name')
            .sort({ createdAt: -1 });

        res.json({ products });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server error');
    }
};

module.exports = { getProducts, getProduct, createProduct, updateProduct, deleteProduct, getRelatedProducts, getSellerProducts };
