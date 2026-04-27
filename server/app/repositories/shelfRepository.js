const { Shelf, Product } = require('../models/associations');

const ShelfRepository = {
    async getAll() {
        return await Shelf.findAll();
    },

    async getById(id) {
        return await Shelf.findByPk(id);
    },

    async create(data) {
        return await Shelf.create(data);
    },

    async update(id, data) {
        await Shelf.update(data, {
            where: { id }
        });

        return await Shelf.findByPk(id);
    },

    async delete(id) {
        return await Shelf.destroy({
            where: { id }
        });
    },

//     async getWithProducts(id) {
//         return await Shelf.findByPk(id, {
//             include: {
//                 model: Product,
//                 through: {
//                     attributes: ['quantity']
//                 }
//             }
//         });
//     }
 };

module.exports = ShelfRepository;