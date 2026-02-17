const db = require('../config/db.config'); // This is the exported pool

const ProductModel = {
    getAllProducts: async () => {
        try {
            const [rows] = await db.query('SELECT * FROM product')
            return rows; // Return the retrieved results
        } catch (error) {
            throw error; // Throw the error for handling in the calling code
        }
    }
};

module.exports = ProductModel;


