// Routes to select, search, update, add, delete shelves
const express = require('express');
const router = express.Router();
const {getAllShelves, getShelfById, createShelf, updateShelf, deleteShelf} = require('../repositories/shelfRepository');
/*



*/ 

router.get('/', getAllShelves);

router.get('/:id', getShelfById);

router.post('/', createShelf);

router.put('/:id', updateShelf);

router.delete('/:id', deleteShelf);

module.exports = router;
/*
router.get('/', async (req, res) => {
    try {
        const shelves = await ShelfRepository.getAll();
        res.json(shelves);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.get('/:id', async (req, res) => {
    try {
        const shelf = await ShelfRepository.getById(req.params.id);
        if (!shelf) {
            return res.status(404).json({ error: 'Hyllyä ei löytynyt' });
        }
        res.json(shelf);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});



// router.get('/:id/products', async (req, res) => {
//     try {
//         const shelf = await ShelfRepository.getWithProducts(req.params.id);
//         if (!shelf) {
//             return res.status(404).json({ error: 'Hyllyä ei löytynyt' });
//         }
//         res.json(shelf);
//     } catch (error) {
//         res.status(500).json({ error: error.message });
//     }
// });

router.post('/', async (req, res) => {
    try {
        const shelf = await ShelfRepository.create(req.body);
        res.status(201).json(shelf);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.put('/:id', async (req, res) => {
    try {
        const shelf = await ShelfRepository.update(req.params.id, req.body);
        res.json(shelf);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

router.delete('/:id', async (req, res) => {
    try {
        const deleted = await ShelfRepository.delete(req.params.id);
        res.json({ deleted });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});
*/
