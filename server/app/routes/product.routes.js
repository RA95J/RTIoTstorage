const express = require('express');
const router = express.Router();
const {requireAuth, requireRole} = require('../middlewares/authMiddleware');
const {findAllProducts,findByProductId, searchByProductName, createProduct, updateProduct, decreaseQuantities, increaseQuantities, deleteProduct} = require('../repositories/productRepository');

router.use(requireAuth);

router.get('/search', searchByProductName);

router.get('/', findAllProducts);

router.get('/:id', findByProductId);

router.post('/', requireRole('admin', 'root'), createProduct);

router.put('/decreaseqty', decreaseQuantities)

router.put('/increaseqty', increaseQuantities)

//router.put('/quantities', updateQuantities);

router.put('/:id', requireRole('admin', 'root'), updateProduct);

//router.put('/updqty/:id', updateQuantity);

router.delete('/:id', requireRole('admin', 'root'), deleteProduct);

module.exports = router;
