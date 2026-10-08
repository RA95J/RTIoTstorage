const express = require('express');
const router = express.Router();
const {requireAuth, requireRole} = require('../middlewares/authMiddleware');
const {getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory, getCategoryWithProducts, getCategoryHierarchy} = require('../repositories/categoryRepository');

router.use(requireAuth);
// kaikki kirjautuneet käyttäjät voivat käyttää näitä reittejä
router.get('/', getAllCategories);

router.get('/:id', getCategoryById);

router.get('/:id/products', getCategoryWithProducts);

router.get('/:id/tree', getCategoryHierarchy);
// Paitsi vain admin voi käyttää näitä reittejä
router.post('/',requireRole('admin'), createCategory);

router.put('/:id',requireRole('admin'), updateCategory);

router.delete('/:id',requireRole('admin'), deleteCategory);

module.exports = router;
