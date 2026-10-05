const express = require('express');
const router = express.Router();
// const CategoryRepository = require('../repositories/categoryRepository');
const {getAllCategories, getCategoryById, createCategory, updateCategory, deleteCategory, getCategoryWithProducts, getCategoryHierarchy} = require('../repositories/categoryRepository');

router.get('/', getAllCategories);

router.get('/:id', getCategoryById);

router.get('/:id/products', getCategoryWithProducts);

router.get('/:id/tree', getCategoryHierarchy);

router.post('/', createCategory);

router.put('/:id', updateCategory);

router.delete('/:id', deleteCategory);

module.exports = router;
/*
router.get('/', async (req, res) => {
    try {
        const categories = await CategoryRepository.getAll();
        res.json(categories);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


router.get('/:id', async (req, res) => {
    try {
        const category = await CategoryRepository.getById(req.params.id);

        if (!category) {
            return res.status(404).json({ error: 'Kategoriaa ei löytynyt' });
        }

        res.json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id/products', async (req, res) => {
    try {
        const category = await CategoryRepository.getWithProducts(req.params.id);

        if (!category) {
            return res.status(404).json({ error: 'Kategoriaa ei löytynyt' });
        }

        res.json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id/tree', async (req, res) => {
    try {
        const category = await CategoryRepository.getWithParentAndChildren(req.params.id);

        if (!category) {
            return res.status(404).json({ error: 'Kategoriaa ei löytynyt' });
        }

        res.json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const category = await CategoryRepository.create(req.body);
        res.status(201).json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const category = await CategoryRepository.update(req.params.id, req.body);
        res.json(category);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const deleted = await CategoryRepository.delete(req.params.id);
        res.json({ deleted });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
*/
