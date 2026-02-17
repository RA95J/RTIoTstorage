const db = require('../config/db.config'); // This is the exported pool

// Display all shelves
const ShelfModel = {
    getAllShelves: async () => {
        try {
            const [rows] = await db.query('SELECT * FROM shelf');
            return rows;
        } catch (error) {
            throw error;
        }
    }

};

module.exports = ShelfModel;