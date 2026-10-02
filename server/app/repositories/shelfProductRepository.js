const { ShelfProduct, Product, Shelf } = require('../models/associations');
const { fn, col } = require('sequelize');


const { ShelfProduct, Product, Shelf } = require('../models/associations');

exports.addProductToShelf = async (req, res) => {
    try {
        // Ensure that all required fields are present in the request body
        const { productId, shelfId } = req.body;
        if (!productId || !shelfId) {
            return res.status(400).send({ message: "Missing required fields: productId, shelfId" });
        }

        // Create a new shelf-product entry
        const shelfProduct = await ShelfProduct.create({
            product_id: productId,
            shelf_id: shelfId,
        });

        // Respond with the created shelf-product information
        res.status(201).send({ message: "Product added to shelf successfully", shelfProduct });
    } catch (error) {
        res.status(500).send({ message: "ERROR ADDING PRODUCT TO SHELF: " + error.message });
    }
};

exports.getByProductAndShelf = async (req, res) => {
    try {
        const { productId, shelfId } = req.params;
        if (!productId || !shelfId) {
            return res.status(400).send({ message: "Missing required fields: productId, shelfId" });
        }

        const shelfProduct = await ShelfProduct.findOne({
            where: {
                product_id: productId,
                shelf_id: shelfId,
            },
        });

        if (!shelfProduct) {
            return res.status(404).send({ message: "Product not found on this shelf" });
        }

        res.status(200).send({ shelfProduct });
    } catch (error) {
        res.status(500).send({ message: "ERROR FETCHING SHELF PRODUCT: " + error.message });
    }
};

exports.removeProductFromShelf = async (req, res) => {
    try {
        const { productId, shelfId } = req.params;
        if (!productId || !shelfId) {
            return res.status(400).send({ message: "Missing required fields: productId, shelfId" });
        }

        // destroy() returns the number of deleted rows
        const deletedCount = await ShelfProduct.destroy({
            where: {
                product_id: productId,
                shelf_id: shelfId,
            },
        });

        if (deletedCount === 0) {
            return res.status(404).send({ message: "Product not found on this shelf" });
        }

        res.status(200).send({ message: "Product removed from shelf successfully" });
    } catch (error) {
        res.status(500).send({ message: "ERROR REMOVING PRODUCT FROM SHELF: " + error.message });
    }
};

exports.getShelfProducts = async (req, res) => {
    try {
        const { shelfId } = req.params;
        if (!shelfId) {
            return res.status(400).send({ message: "Missing required fields: shelfId" });
        }

        const shelf = await Shelf.findByPk(shelfId, {
            include: {
                model: Product,
                through: {
                    attributes: ['quantity'],
                },
            },
        });

        if (!shelf) {
            return res.status(404).send({ message: "Shelf not found" });
        }

        res.status(200).send({ shelf });
    } catch (error) {
        res.status(500).send({ message: "ERROR FETCHING SHELF PRODUCTS: " + error.message });
    }
};

exports.getAllProductsAndShelves = async (req, res) => {
    try {
        const shelfProducts = await ShelfProduct.findAll({
            include: [Product, Shelf],
        });

        res.status(200).send({ shelfProducts });
    } catch (error) {
        res.status(500).send({ message: "ERROR FETCHING SHELF PRODUCTS: " + error.message });
    }
};

/*
const ShelfProductRepository = {
    async addProductToShelf(productId, shelfId) {
        return await ShelfProduct.create({
            product_id: productId,
            shelf_id: shelfId
        });
    },

    async getByProductAndShelf(productId, shelfId) {
        return await ShelfProduct.findOne({
            where: {
                product_id: productId,
                shelf_id: shelfId
            }
        });
    },

        async removeProductFromShelf(productId, shelfId) {
        return await ShelfProduct.destroy({
            where: {
                product_id: productId,
                shelf_id: shelfId
            }
        });
    },

    async getShelfProducts(shelfId) {
        return await Shelf.findByPk(shelfId, {
            include: {
                model: Product,
                through: {
                    attributes: ['quantity']
                }
            }
        });
    },

    async getAll() {
        return await ShelfProduct.findAll({
            include: [Product, Shelf]
        });
    },

};

module.exports = ShelfProductRepository;
*/

    // async updateQuantity(productId, shelfId, quantity) {
    //     await ShelfProduct.update(
    //         { quantity },
    //         {
    //             where: {
    //                 product_id: productId,
    //                 shelf_id: shelfId
    //             }
    //         }
    //     );

    //     return await ShelfProduct.findOne({
    //         where: {
    //             product_id: productId,
    //             shelf_id: shelfId
    //         }
    //     });
    // },

    // async increaseQuantity(productId, shelfId, amount) {
    //     const row = await ShelfProduct.findOne({
    //         where: {
    //             product_id: productId,
    //             shelf_id: shelfId
    //         }
    //     });

    //     if (!row) {
    //         throw new Error('Tuotetta ei löytynyt hyllystä');
    //     }

    //     row.quantity += amount;
    //     return await row.save();
    // },

    // async decreaseQuantity(productId, shelfId, amount) {
    //     const row = await ShelfProduct.findOne({
    //         where: {
    //             product_id: productId,
    //             shelf_id: shelfId
    //         }
    //     });

    //     if (!row) {
    //         throw new Error('Tuotetta ei löytynyt hyllystä');
    //     }

    //     if (row.quantity - amount < 0) {
    //         throw new Error('Määrä ei voi mennä negatiiviseksi');
    //     }

    //     row.quantity -= amount;
    //     return await row.save();
    // },



    // async getProductShelves(productId) {
    //     return await Product.findByPk(productId, {
    //         include: {
    //             model: Shelf,
    //             through: {
    //                 attributes: ['quantity']
    //             }
    //         }
    //     });
    // },


    // async getTotalQuantityByProduct(productId) {
    //     return await ShelfProduct.findOne({
    //         attributes: [
    //             [fn('SUM', col('quantity')), 'totalQuantity']
    //         ],
    //         where: {
    //             product_id: productId
    //         },
    //         raw: true
    //     });
    // }
