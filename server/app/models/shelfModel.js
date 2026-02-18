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
    },

    getShelfSpacesByLocation: async (location) => {
    const [rows] = await db.query(
        'SELECT * FROM shelf WHERE location LIKE CONCAT("%", ?, "%")',
        [location]
    );


    return rows; 
}

    

};

module.exports = ShelfModel;