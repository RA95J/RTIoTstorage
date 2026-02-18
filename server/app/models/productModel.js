const db = require('../config/db.config'); // This is the exported pool

const ProductModel = {
    getAllProducts: async () => {
        try {
            const [rows] = await db.query('SELECT * FROM product')
            return rows; // Return the retrieved results
        } catch (error) {
            throw error; // Throw the error for handling in the calling code
        }
    },
    geProductByName: async (name) => {
        try {
            //Rowsin ympärille [rows] hakasulkeet koska muuten json objectissa on ärsyttävä buffer
            const [rows] = await db.query('SELECT * FROM product WHERE name LIKE ?', [`%${name}%`]);
            return rows
        }catch (error) {
            throw error;
        }
    }
};

module.exports = ProductModel;


