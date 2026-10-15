const express = require('express');
const router = express.Router();
const {requireAuth, requireRole} = require('../middlewares/authMiddleware');
const { getAllProductsAndShelves, addProductToShelf, getByProductAndShelf, removeProductFromShelf, getShelfProducts,} = require('../repositories/shelfProductRepository');

router.use(requireAuth)

router.get('/', getAllProductsAndShelves);

router.post('/', requireRole('admin', 'root'), addProductToShelf);

router.delete('/:productId/:shelfId', requireRole('admin', 'root'), removeProductFromShelf);


module.exports = router;
