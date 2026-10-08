const express = require('express');
const router = express.Router();
const {requireAuth, requireRole} = require('../middlewares/authMiddleware');
const {findAllProducts,findByProductId, searchByProductName, createProduct, updateProduct, updateQuantity, deleteProduct} = require('../repositories/productRepository');

router.use(requireAuth);

router.get('/search', searchByProductName);

router.get('/', findAllProducts);

router.get('/:id', findByProductId);

router.post('/', requireRole('admin'), createProduct);

router.put('/:id', requireRole('admin'), updateProduct);

router.put('/updqty/:id', updateQuantity);

router.delete('/:id', requireRole('admin'), deleteProduct);

module.exports = router;
