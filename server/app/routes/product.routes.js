const express = require('express');
const router = express.Router();
//const ProductRepository = require('../repositories/productRepository');
const {findAllProducts,findByProductId, searchByProductName, createProduct, updateProduct, updateQuantity, deleteProduct} = require('../repositories/productRepository');


router.get('/', findAllProducts);

router.get('/:id', findByProductId);

router.get('search/:name', searchByProductName);

//router.get('/:id/shelves')

router.post('/', createProduct);

router.put('/:id', updateProduct);

router.put('/updqty/:id', updateQuantity);

router.delete('/:id', deleteProduct);
/*
router.get('/', async (req, res) => {
    try {
        const products = await ProductRepository.getAll();
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/search/:name', async (req, res) => {
    try {
        const products = await ProductRepository.searchByName(req.params.name);
        res.json(products);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const product = await ProductRepository.getById(req.params.id);
        if (!product) {
            return res.status(404).json({ error: 'Tuotetta ei löytynyt' });
        }
        res.json(product);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// router.get('/:id/shelves', async (req, res) => {
//     try {
//         const product = await ProductRepository.getWithShelves(req.params.id);
//         if (!product) {
//             return res.status(404).json({ error: 'Tuotetta ei löytynyt' });
//         }
//         res.json(product);
//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
// });

router.post('/', async (req, res) => {
    try {
        const product = await ProductRepository.create(req.body);
        res.status(201).json(product);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const product = await ProductRepository.update(req.params.id, req.body);
        res.json(product);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/updquantity/:id', async (req, res) => {
    try {
        const quantityChange = req.body.quantity; // Tämä voi olla positiivinen tai negatiivinen
        if (typeof quantityChange !== 'number') {
            return res.status(400).json({ error: 'Amount must be a number.' });
        }

        const product = await ProductRepository.updateQuantity(req.params.id, quantityChange);
        
        // Tarkista, että tuotetta on löytynyt
        if (!product) {
            return res.status(404).json({ error: "Product wasn't found." });
        }

        res.json(product);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const deleted = await ProductRepository.delete(req.params.id);
        res.json({ deleted });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
*/
module.exports = router;
