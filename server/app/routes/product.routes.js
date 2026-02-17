// Routes to select, search, update, add, delete products
const express = require('express');
const { showAllProducts } = require('../controllers/productController');
const router = express.Router();

// Define routes

router.get('/products', showAllProducts);

module.exports = router;
