// Routes to select, search, update, add, delete products
const express = require('express');
//const { showAllProducts, showOneProduct } = require('../controllers/productController');
const { findAllProducts, findProductsByName} = require('../repositories/productRepository');
const router = express.Router();

// Define routes

// router.get('/products', showAllProducts);
router.get('/products', findAllProducts);
router.get('/products/:name', findProductsByName);

module.exports = router;
