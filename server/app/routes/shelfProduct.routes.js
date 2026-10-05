const express = require('express');
const router = express.Router();
//const ShelfProductRepository = require('../repositories/shelfProductRepository');

const { getAllProductsAndShelves, addProductToShelf, getByProductAndShelf, removeProductFromShelf, getShelfProducts,} = require('../repositories/shelfProductRepository');

router.get('/', getAllProductsAndShelves);

router.post('/', addProductToShelf);

router.delete('/:productId/:shelfId', removeProductFromShelf);


module.exports = router;
/*
router.get('/', async (req, res) => {
    try {
        const rows = await ShelfProductRepository.getAll();
        res.json(rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.post('/', async (req, res) => {
    try {
        const { productId, shelfId, quantity } = req.body;

        const row = await ShelfProductRepository.addProductToShelf(
            productId,
            shelfId,
            quantity
        );

        res.status(201).json(row);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// router.put('/', async (req, res) => {
//     try {
//         const { productId, shelfId, quantity } = req.body;

//         const row = await ShelfProductRepository.updateQuantity(
//             productId,
//             shelfId,
//             quantity
//         );

//         res.json(row);
//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
// });

// router.patch('/increase', async (req, res) => {
//     try {
//         const { productId, shelfId, amount } = req.body;

//         const row = await ShelfProductRepository.increaseQuantity(
//             productId,
//             shelfId,
//             amount
//         );

//         res.json(row);
//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
// });

// router.patch('/decrease', async (req, res) => {
//     try {
//         const { productId, shelfId, amount } = req.body;

//         const row = await ShelfProductRepository.decreaseQuantity(
//             productId,
//             shelfId,
//             amount
//         );

//         res.json(row);
//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
// });

router.delete('/', async (req, res) => {
    try {
        const { productId, shelfId } = req.body;

        const deleted = await ShelfProductRepository.removeProductFromShelf(
            productId,
            shelfId
        );

        res.json({ deleted });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
*/