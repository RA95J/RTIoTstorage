const { Product, Shelf, ShelfProduct } = require('../models/associations');
const { Op, Sequelize } = require('sequelize');
const ShelfProductRepository = require('./shelfProductRepository');

const ProductRepository = {
    async getAll() {
        const products = await Product.findAll({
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
                    attributes: ['shelf_id', 'quantity'],
                    required: false
                }
            ],
            group: ['Product.id', 'ShelfProducts.product_id', 'ShelfProducts.shelf_id', 'ShelfProducts.quantity']
        });

        return products;
    },

    async getById(id) {
        return await Product.findByPk(id, {
            include: [
                {
                    model: ShelfProduct,
                    attributes: ['shelf_id', 'quantity'],
                    required: false
                }
            ]
        });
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
        const {
            name,
            part_number,
            hyperlink,
            manufacturer,
            category_id,
            shelf_id,
            quantity
        } = data;

        const product = await Product.create({
            name,
            part_number,
            hyperlink,
            manufacturer,
            category_id
        });

        if (shelf_id && quantity !== undefined) {
            await ShelfProductRepository.addProductToShelf(
                product.id,
                shelf_id,
                quantity
            );
        }

        return await Product.findByPk(product.id, {
            include: [
                {
                    model: ShelfProduct,
                    attributes: ['shelf_id', 'quantity'],
                    required: false
                }
            ]
        });
    },

    async update(id, data) {
        const {
            name,
            part_number,
            hyperlink,
            manufacturer,
            category_id,
            shelf_id,
            quantity
        } = data;

        await Product.update(
            {
                name,
                part_number,
                hyperlink,
                manufacturer,
                category_id
            },
            {
                where: { id }
            }
        );

        if (shelf_id) {
            const existingShelfRow = await ShelfProduct.findOne({
                where: { product_id: id }
            });

            if (existingShelfRow) {
                if (existingShelfRow.shelf_id === Number(shelf_id)) {
                    await ShelfProductRepository.updateQuantity(
                        id,
                        shelf_id,
                        quantity
                    );
                } else {
                    await ShelfProduct.destroy({
                        where: { product_id: id }
                    });

                    await ShelfProductRepository.addProductToShelf(
                        id,
                        shelf_id,
                        quantity
                    );
                }
            } else {
                await ShelfProductRepository.addProductToShelf(
                    id,
                    shelf_id,
                    quantity
                );
            }
        }

        return await Product.findByPk(id, {
            include: [
                {
                    model: ShelfProduct,
                    attributes: ['shelf_id', 'quantity'],
                    required: false
                }
            ]
        });
    },

    async delete(id) {
        await ShelfProduct.destroy({
            where: { product_id: id }
        });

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