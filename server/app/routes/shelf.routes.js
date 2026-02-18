// Routes to select, search, update, add, delete shelves
const express = require('express');
const { showAllShelves, getShelfSpacesByLocation } = require('../controllers/shelfController');
const router = express.Router();

// Define routes

router.get('/shelves', showAllShelves);
router.get('/shelves/:location', getShelfSpacesByLocation);

module.exports = router; // Export the router