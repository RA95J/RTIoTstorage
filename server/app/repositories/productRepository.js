const { Product, Shelf, ShelfProduct } = require('../models/associations');
const { Op, Sequelize } = require('sequelize');

const ProductRepository = {
    async getAll() {
        return await Product.findAll({
            attributes: {
                include: [
                    [
                        Sequelize.fn('SUM', Sequelize.col('ShelfProducts.quantity')),
                        'stock_quantity'
                    ]
                ]
            },
            include: [
                {
                    model: ShelfProduct,
                    attributes: [],
                    required: false
                }
            ],
            group: ['Product.id']
        });
    },

    async getById(id) {
        return await Product.findByPk(id);
    },

    async searchByName(name) {
        return await Product.findAll({
            where: {
                name: {
                    [Op.like]: `%${name}%`
                }
            }
        });
    },

    async create(data) {
        return await Product.create(data);
    },

    async update(id, data) {
        await Product.update(data, {
            where: { id }
        });

        return await Product.findByPk(id);
    },

    async delete(id) {
        return await Product.destroy({
            where: { id }
        });
    },

    async getWithShelves(id) {
        return await Product.findByPk(id, {
            include: {
                model: Shelf,
                through: {
                    attributes: ['quantity']
                }
            }
        });
    }
};

module.exports = ProductRepository;