const { Product, ShelfProduct, Shelf } = require('../models/associations');
const { Op } = require('sequelize');

// Reusable include: product with the shelf_id of its shelf row
const includeShelfId = [
    {
        model: ShelfProduct,
        attributes: ['shelf_id'],
        required: false,
    },
];

exports.findAllProducts = async (req, res) => {
    try {
        const products = await Product.findAll({
            attributes: {
                include: [
                    'name',
                    'part_number',
                    'manufacturer',
                    'hyperlink',
                    'quantity',
                ],
            },
            include: [
                {
                    model: ShelfProduct,
                    attributes: ['shelf_id'],
                    required: false,
                    include: [
                        {
                            model: Shelf,
                            attributes: ['id', 'location', 'shelf_space'],
                            required: false, // Shelf is optional
                        },
                    ],
                },
            ],
        });

        //res.status(200).send(products);
        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: "ERROR FETCHING PRODUCTS: " + error.message });
    }
};

exports.findByProductId = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).send({ message: "Missing required fields: id" });
        }

        const product = await Product.findByPk(id, { include: includeShelfId });

        if (!product) {
            return res.status(404).send({ message: "Product not found" });
        }

        res.status(200).json(product);
    } catch (error) {
        res.status(500).json({ message: "ERROR FETCHING PRODUCT: " + error.message });
    }
};

exports.searchByProductName = async (req, res) => {
    try {
        const { name } = req.query;
        if (!name) {
            return res.status(400).send({ message: "Missing required fields: name" });
        }

        const products = await Product.findAll({
            where: {
                name: {
                    [Op.like]: `%${name}%`,
                },
            },
        });

        res.status(200).json(products);
    } catch (error) {
        res.status(500).json({ message: "ERROR SEARCHING PRODUCTS: " + error.message });
    }
};

exports.createProduct = async (req, res) => {
    try {
        // Ensure that all required fields are present in the request body
        const { name, part_number, hyperlink, manufacturer, category_id, shelf_id, quantity } = req.body;
        if (!name) {
            return res.status(400).send({ message: "Missing required fields: name" });
        }

        // Create a new product entry
        const product = await Product.create({
            name,
            part_number,
            hyperlink,
            manufacturer,
            category_id,
            quantity,
        });

        // Link the product to a shelf if one was given
        if (shelf_id) {
            await ShelfProduct.create({
                product_id: product.id,
                shelf_id,
            });
        }

        // Respond with the created product, including its shelf information
        const createdProduct = await Product.findByPk(product.id, { include: includeShelfId });

        res.status(201).json({ message: "New product created successfully", product: createdProduct });
    } catch (error) {
        res.status(500).json({ message: "ERROR CREATING PRODUCT: " + error.message });
    }
};

exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, part_number, hyperlink, manufacturer, category_id, shelf_id, quantity } = req.body;
        if (!id) {
            return res.status(400).send({ message: "Missing required fields: id" });
        }

        const existingProduct = await Product.findByPk(id);
        if (!existingProduct) {
            return res.status(404).json({ message: "Product not found" });
        }

        await Product.update(
            {
                name,
                part_number,
                hyperlink,
                manufacturer,
                category_id,
                quantity,
            },
            {
                where: { id },
            }
        );

        // Move the product to the new shelf (remove old shelf row first, if any)
        if (shelf_id) {
            await ShelfProduct.destroy({
                where: { product_id: id },
            });

            await ShelfProduct.create({
                product_id: id,
                shelf_id,
            });
        }

        const updatedProduct = await Product.findByPk(id, { include: includeShelfId });

        res.status(200).json({ message: "Product updated successfully", product: updatedProduct });
    } catch (error) {
        res.status(500).json({ message: "ERROR UPDATING PRODUCT: " + error.message });
    }
};

exports.updateQuantity = async (req, res) => {
    try {
        const { id } = req.params;
        const { quantity } = req.body; // Positive adds, negative subtracts
        if (!id || typeof quantity !== 'number') {
            return res.status(400).json({ message: "Missing required fields: id, quantity (number)" });
        }

        const product = await Product.findByPk(id);
        if (!product) {
            return res.status(404).json({ message: "Product wasn't found!" });
        }

        const newQuantity = product.quantity + quantity;

        // Make sure the quantity doesn't go negative
        if (newQuantity < 0) {
            return res.status(400).json({ message: "Quantity cannot be negative!" });
        }

        await Product.update(
            { quantity: newQuantity },
            {
                where: { id },
            }
        );

        product.quantity = newQuantity;

        res.status(200).json({ message: "Quantity updated successfully", product });
    } catch (error) {
        res.status(500).json({ message: "ERROR UPDATING QUANTITY: " + error.message });
    }
};

exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        if (!id) {
            return res.status(400).json({ message: "Missing required fields: id" });
        }

        // Remove shelf links first, then the product itself
        await ShelfProduct.destroy({
            where: { product_id: id },
        });

        const deletedCount = await Product.destroy({
            where: { id },
        });

        if (deletedCount === 0) {
            return res.status(404).json({ message: "Product not found" });
        }

        res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "ERROR DELETING PRODUCT: " + error.message });
    }
};



// const { Product, Shelf, ShelfProduct, User } = require('../models/associations');
// const { Op, Sequelize, where } = require('sequelize');
// const ShelfProductRepository = require('./shelfProductRepository');


// exports.findAllProducts = async (req, res) => {
//     try {
//         const products = await Product.findAll({
//         attributes: [
//                 'name',
//                 'part_number',
//                 'hyperlink',
//                 'manufacturer',
//                 'quantity', // Lisää Product-taulun quantity
//         ],
//         include: [
//             {
//                 model: ShelfProduct,
//                 attributes: ['shelf_id'], // Hyllytuotteen shelf_id otetaan mukaan
//                 required: false,
//                 include: [
//                     {
//                         model: Shelf, // Lisää Shelf-malli
//                         attributes: ['id','location', 'shelf_space'], // Voit lisätä haluamiasi attribuutteja
//                         required: false // Hylly voi olla valinnainen
//                     }
//                 ]
//             }
//         ],
//         //group: ['Product.id', 'Shelf.id'] // Ryhmitellään tuotteet, hyllyt ja shelf_id:t
//         });
//         return res.status(200).json(products);
//     } catch (error) {
//         res.status(500).send({message: "ERROR FINDING PRODUCTS: " + error.message});
//     }
// }

// Mansikka on hyvää koska se on Mansikka, nam Mansikka.

// exports.deleteProduct = async (req, res) => {
//   try {
//     const { id } = req.params;

//     const product = await Product.findByPk(id);

//     if (!product) {
//       return res.status(404).json({
//         message: 'Product not found!'
//       });
//     }

//     await ShelfProduct.destroy({
//       where: { product_id: id }
//     });

//     await product.destroy();

//     return res.status(200).json({
//       message: `Product ${id} deleted`
//     });
//   } catch (error) {
//     return res.status(500).json({
//       message: 'ERROR DELETING PRODUCT: ' + error.message
//     });
//   }
// };

// exports.createProduct = async (req, res) => {
//     try {
//         const {product_name, part_number, hyperlink, manufacturer, category_id, shelf_id, quantity} = req.body;

//         const product = await User.create({
//             name: product_name,
//             part_number,
//             hyperlink,
//             manufacturer,
//             category_id,
//             quantity
//         });
        

//     } catch (error) {
        
//     }
// }


// const ProductRepository = {

//     async getAll() {
//     const products = await Product.findAll({
//         attributes: {
//             include: [
//                 'name',
//                 'part_number',
//                 'hyperlink',
//                 'manufacturer',
//                 'quantity', // Lisää Product-taulun quantity
//             ]
//         },
//         include: [
//             {
//                 model: ShelfProduct,
//                 attributes: ['shelf_id'], // Hyllytuotteen shelf_id otetaan mukaan
//                 required: false,
//                 include: [
//                     {
//                         model: Shelf, // Lisää Shelf-malli
//                         attributes: ['id','location', 'shelf_space'], // Voit lisätä haluamiasi attribuutteja
//                         required: false // Hylly voi olla valinnainen
//                     }
//                 ]
//             }
//         ],
//         //group: ['Product.id', 'Shelf.id'] // Ryhmitellään tuotteet, hyllyt ja shelf_id:t
//     });

//     return products;
// },

//     async getById(id) {
//         return await Product.findByPk(id, {
//             include: [
//                 {
//                     model: ShelfProduct,
//                     attributes: ['shelf_id'],
//                     required: false
//                 }
//             ]
//         });
//     },

//     async searchByName(name) {
//         return await Product.findAll({
//             where: {
//                 name: {
//                     [Op.like]: `%${name}%`
//                 }
//             }
//         });
//     },

//     async create(data) {
//         const {
//             name,
//             part_number,
//             hyperlink,
//             manufacturer,
//             category_id,
//             shelf_id,
//             quantity
//         } = data;

//         const product = await Product.create({
//             name,
//             part_number,
//             hyperlink,
//             manufacturer,
//             category_id,
//             quantity 
//         });

//         if (shelf_id) {
//             await ShelfProductRepository.addProductToShelf(
//                 product.id,
//                 shelf_id
//             );
//         }

//         return await Product.findByPk(product.id, {
//             include: [
//                 {
//                     model: ShelfProduct,
//                     attributes: ['shelf_id'],
//                     required: false
//                 }
//             ]
//         });
//     },

//     async update(id, data) {
//         const {
//             name,
//             part_number,
//             hyperlink,
//             manufacturer,
//             category_id,
//             shelf_id,
//             quantity
//         } = data;

//         await Product.update(
//             {
//                 name,
//                 part_number,
//                 hyperlink,
//                 manufacturer,
//                 category_id,
//                 quantity
//             },
//             {
//                 where: { id }
//             }
//         );

//         if (shelf_id) {
//             // Etsi olemassa oleva ShelfProduct
//             const existingShelfRow = await ShelfProduct.findOne({
//                 where: { product_id: id }
//             });

//             // Poista vanha ShelfProduct-rivi, jos näin on
//             if (existingShelfRow) {
//                 await ShelfProduct.destroy({
//                     where: { product_id: id }
//                 });
//             }

//             // Lisää tuote uuteen hyllyyn
//             await ShelfProductRepository.addProductToShelf(id, shelf_id);
//         }


//         return await Product.findByPk(id, {
//             include: [
//                 {
//                     model: ShelfProduct,
//                     attributes: ['shelf_id'],
//                     required: false
//                 }
//             ]
//         });
//     },

//     async updateQuantity(id, quantity) {
//         // Hae tuotetiedot
//         const product = await Product.findByPk(id);
//         if (!product) {
//             throw new Error("Product wasn't found!");
//         }

//         const newQuantity = product.quantity + quantity; // Vähennetään määrä

//         // Tarkista, ettei määrä mene negatiiviseksi
//         if (newQuantity < 0) {
//             throw new Error('Quantity cannot be negative!');
//         }

//         await Product.update(
//             { quantity: newQuantity },
//             {
//                 where: { id }
//             }
//         );

//         return product;
//     },


//     async delete(id) {
//         await ShelfProduct.destroy({
//             where: { product_id: id }
//         });

//         return await Product.destroy({
//             where: { id }
//         });
//     },

//     // async getWithShelves(id) {
//     //     return await Product.findByPk(id, {
//     //         include: {
//     //             model: Shelf,
//     //             through: {
//     //                 attributes: ['quantity']
//     //             }
//     //         }
//     //     });
//     // }
// };

// module.exports = ProductRepository;

// */

