// Routes to select, search, update, add, delete shelves
const express = require('express');
const router = express.Router();
const {getAllShelves, getShelfById, createShelf, updateShelf, deleteShelf} = require('../repositories/shelfRepository');
const {requireAuth, requireRole} = require('../middlewares/authMiddleware');

router.use(requireAuth);

router.get('/', getAllShelves);

router.get('/:id', getShelfById);

router.post('/', requireRole('admin'), createShelf);

router.put('/:id', requireRole('admin'), updateShelf);

router.delete('/:id', requireRole('admin'), deleteShelf);

module.exports = router;
