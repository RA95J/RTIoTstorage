const { ShelfProduct, Product, Shelf } = require('../models/associations');
const { fn, col } = require('sequelize');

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

    async getAll() {
        return await ShelfProduct.findAll({
            include: [Product, Shelf]
        });
    },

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
};

module.exports = ShelfProductRepository;