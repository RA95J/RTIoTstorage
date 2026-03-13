const db = require('../config/db.config'); // This is the exported pool

// Display all categories
const CategoryModel = {
    getAllCategories: async () => {
        try {
            const [rows] = await db.query('SELECT * FROM category')
            return rows;
        } catch (error) {
            throw error;
        }
    }
}


module.exports = CategoryModel