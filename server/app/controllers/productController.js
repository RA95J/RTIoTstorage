// Conttroller for product model

const ProductModel = require('../models/productModel')

const showAllProducts = async (req, res) => {
    try {
        const product = await ProductModel.getAllProducts(req.body);
        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ error: error.message})
    }
};

module.exports = {
    showAllProducts
};

