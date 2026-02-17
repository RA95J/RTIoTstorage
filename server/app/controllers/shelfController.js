// Controller for shelf model
const ShelfModel = require('../models/shelfModel');

const showAllShelves = async (request, response) => {
    try {
        const shelves = await ShelfModel.getAllShelves(request.body);
        response.status(201).json(shelves);
    } catch (error) {
        response.status(500).json({ error: error.message });
    }
};

module.exports = {
    showAllShelves
};


    