// Routes to select category
const express = require('express');
const { showAllCategories } = require('../controllers/categoryController');
const router = express.Router();

// Define routes

router.get('/categories', showAllCategories);


module.exports = router;