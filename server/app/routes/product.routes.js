// Routes to select, search, update, add, delete products
const express = require('express');
const { showAllProducts, showOneProduct } = require('../controllers/productController');
const router = express.Router();

// Define routes

router.get('/products', showAllProducts);

router.get('/products/:name', showOneProduct)

module.exports = router;
