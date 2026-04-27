const { Product, Shelf, ShelfProduct } = require('../models/associations');
const { Op, Sequelize, where } = require('sequelize');
const ShelfProductRepository = require('./shelfProductRepository');

const ProductRepository = {

    async getAll() {
    const products = await Product.findAll({
        attributes: {
            include: [
                'name',
                'part_number',
                'hyperlink',
                'manufacturer',
                'quantity', // Lisää Product-taulun quantity
            ]
        },
        include: [
            {
                model: ShelfProduct,
                attributes: ['shelf_id'], // Hyllytuotteen shelf_id otetaan mukaan
                required: false,
                include: [
                    {
                        model: Shelf, // Lisää Shelf-malli
                        attributes: ['id','location', 'shelf_space'], // Voit lisätä haluamiasi attribuutteja
                        required: false // Hylly voi olla valinnainen
                    }
                ]
            }
        ],
        //group: ['Product.id', 'Shelf.id'] // Ryhmitellään tuotteet, hyllyt ja shelf_id:t
    });

    return products;
},

    // async getAll() {
    //     const products = await Product.findAll({
    //         attributes: {
    //             include: [
    //                 'quantity' // Lisää vain Product-taulun quantity
    //             ]
    //         },
    //         include: [
    //             {
    //                 model: ShelfProduct,
    //                 attributes: ['shelf_id'], // Hyllytuotteen shelve_id otetaan mukaan
    //                 required: false
    //             }
    //         ],
    //         group: ['Product.id'] // Ryhmitellään tuotteet ja hyllyt
    //     });

    //     return products;
    // },



    async getById(id) {
        return await Product.findByPk(id, {
            include: [
                {
                    model: ShelfProduct,
                    attributes: ['shelf_id'],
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
            category_id,
            quantity 
        });

        if (shelf_id) {
            await ShelfProductRepository.addProductToShelf(
                product.id,
                shelf_id
            );
        }

        return await Product.findByPk(product.id, {
            include: [
                {
                    model: ShelfProduct,
                    attributes: ['shelf_id'],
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
                category_id,
                quantity
            },
            {
                where: { id }
            }
        );

        if (shelf_id) {
            // Etsi olemassa oleva ShelfProduct
            const existingShelfRow = await ShelfProduct.findOne({
                where: { product_id: id }
            });

            // Poista vanha ShelfProduct-rivi, jos näin on
            if (existingShelfRow) {
                await ShelfProduct.destroy({
                    where: { product_id: id }
                });
            }

            // Lisää tuote uuteen hyllyyn
            await ShelfProductRepository.addProductToShelf(id, shelf_id);
        }


        return await Product.findByPk(id, {
            include: [
                {
                    model: ShelfProduct,
                    attributes: ['shelf_id'],
                    required: false
                }
            ]
        });
    },

    async updateQuantity(id, quantity) {
        // Hae tuotetiedot
        const product = await Product.findByPk(id);
        if (!product) {
            throw new Error("Product wasn't found!");
        }

        const newQuantity = product.quantity + quantity; // Vähennetään määrä

        // Tarkista, ettei määrä mene negatiiviseksi
        if (newQuantity < 0) {
            throw new Error('Quantity cannot be negative!');
        }

        await Product.update(
            { quantity: newQuantity },
            {
                where: { id }
            }
        );

        return product;
    },


    async delete(id) {
        await ShelfProduct.destroy({
            where: { product_id: id }
        });

        return await Product.destroy({
            where: { id }
        });
    },

    // async getWithShelves(id) {
    //     return await Product.findByPk(id, {
    //         include: {
    //             model: Shelf,
    //             through: {
    //                 attributes: ['quantity']
    //             }
    //         }
    //     });
    // }
};

module.exports = ProductRepository;