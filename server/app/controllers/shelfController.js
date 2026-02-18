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

const getShelfSpacesByLocation = async (req, res) => {
    try {
        const spaces = await ShelfModel.getShelfSpacesByLocation(req.params.location);

        if (spaces.length === 0) {
            return res.status(404).json({ error: "Shelf not found" });
        }

        res.json(spaces);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = {
    showAllShelves,
    getShelfSpacesByLocation
};


    