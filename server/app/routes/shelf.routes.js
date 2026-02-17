// Routes to select, search, update, add, delete shelves
const express = require('express');
const { showAllShelves } = require('../controllers/shelfController');
const router = express.Router();

// Define routes

router.get('/shelves', showAllShelves);

module.exports = router; // Export the router