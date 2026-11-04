const { Product, ShelfProduct, Shelf , LoanProduct} = require('../models/associations');
const sequelize = require('../models/index');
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
            return res.status(404).send({ message: "Product not found FINDPRODUCTBYID-Route" });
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
    const { name, part_number, hyperlink, manufacturer, category_id, shelf_id, quantity } = req.body;

    // Validate BEFORE opening a transaction
    if (!name || !part_number) {
        return res.status(400).json({ message: "Missing required fields: name, part_number" });
    }

    const t = await sequelize.transaction();
    try {
        const product = await Product.create(
            { name, part_number, hyperlink, manufacturer, category_id, quantity },
            { transaction: t }
        );

        if (shelf_id) {
            await ShelfProduct.create(
                { product_id: product.id, shelf_id },
                { transaction: t }
            );
        }

        await t.commit();

        const createdProduct = await Product.findByPk(product.id, { include: includeShelfId });
        return res.status(201).json({ message: "New product created successfully", product: createdProduct });
    } catch (error) {
        // Only roll back if the transaction hasn't already finished
        if (!t.finished) {
            await t.rollback();
        }

        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ message: "Product name or part number already exists." });
        }
        return res.status(500).json({ message: "ERROR CREATING PRODUCT: " + error.message });
    }
};

exports.updateProduct = async (req, res) => {
    const { id } = req.params;
    const { name, part_number, hyperlink, manufacturer, category_id, shelf_id, quantity } = req.body;

    // Validate and check existence BEFORE opening a transaction
    if (!id) {
        return res.status(400).json({ message: "Missing required fields: id" });
    }

    const existingProduct = await Product.findByPk(id);
    if (!existingProduct) {
        return res.status(404).json({ message: "Product not found" });
    }

    const t = await sequelize.transaction();
    try {
        await Product.update(
            { name, part_number, hyperlink, manufacturer, category_id, quantity },
            { where: { id }, transaction: t }
        );

        // Move the product to the new shelf (remove old shelf row first, if any)
        if (shelf_id) {
            await ShelfProduct.destroy({
                where: { product_id: id },
                transaction: t,
            });

            await ShelfProduct.create(
                { product_id: id, shelf_id },
                { transaction: t }
            );
        }

        await t.commit();

        const updatedProduct = await Product.findByPk(id, { include: includeShelfId });
        return res.status(200).json({ message: "Product updated successfully", product: updatedProduct });
    } catch (error) {
        if (!t.finished) {
            await t.rollback();
        }

        if (error.name === "SequelizeUniqueConstraintError") {
            return res.status(409).json({ message: "Product name or part number already exists." });
        }
        return res.status(500).json({ message: "ERROR UPDATING PRODUCT: " + error.message });
    }
};

// exports.updateQuantity = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const { quantity } = req.body; // Positive adds, negative subtracts
//         if (!id || typeof quantity !== 'number') {
//             return res.status(400).json({ message: "Missing required fields: id, quantity (number)" });
//         }

//         const product = await Product.findByPk(id);
//         if (!product) {
//             return res.status(404).json({ message: "Product wasn't found!" });
//         }

//         const newQuantity = product.quantity + quantity;

//         // Make sure the quantity doesn't go negative
//         if (newQuantity < 0) {
//             return res.status(400).json({ message: "Quantity cannot be negative!" });
//         }

//         await Product.update(
//             { quantity: newQuantity },
//             {
//                 where: { id },
//             }
//         );

//         product.quantity = newQuantity;

//         res.status(200).json({ message: "Quantity updated successfully", product });
//     } catch (error) {
//         res.status(500).json({ message: "ERROR UPDATING QUANTITY: " + error.message });
//     }
// };
/*
exports.updateQuantities = async (req, res) => {
    let t;
    try {
        const { updates } = req.body; // Each quantity: positive adds, negative subtracts

        if (!Array.isArray(updates) || updates.length === 0) {
            return res.status(400).json({ message: "Missing required field: updates (non-empty array)" });
        }

        const valid = updates.every(
            (u) => u && u.id && typeof u.quantity === 'number'
        );
        if (!valid) {
            return res.status(400).json({ message: "Each update needs: id, quantity (number)" });
        }

        // Reject duplicate ids so the same product isn't changed twice in one request
        const ids = updates.map((u) => u.id);
        if (new Set(ids).size !== ids.length) {
            return res.status(400).json({ message: "Duplicate product ids in updates" });
        }

        t = await sequelize.transaction();
        const updatedProducts = [];

        for (const { id, quantity } of updates) {
            // Lock the row so concurrent requests can't overwrite each other
            const product = await Product.findByPk(id, {
                transaction: t,
                lock: t.LOCK.UPDATE,
            });

            if (!product) {
                await t.rollback();
                return res.status(404).json({ message: `Product ${id} wasn't found!` });
            }

            const newQuantity = product.quantity + quantity;

            // Make sure the quantity doesn't go negative
            if (newQuantity < 0) {
                await t.rollback();
                return res.status(400).json({ message: `Quantity cannot be negative for product ${id}!` });
            }

            await product.update({ quantity: newQuantity }, { transaction: t });
            updatedProducts.push(product);
        }

        await t.commit();

        res.status(200).json({ message: "Quantities updated successfully", products: updatedProducts });
    } catch (error) {
        if (t) await t.rollback();
        res.status(500).json({ message: "ERROR UPDATING QUANTITIES: " + error.message });
    }
};
*/
// For loaning, we decrease amount from stock
exports.decreaseQuantities = async (req, res) => {
    let t;
    try {
        const { updates } = req.body; // Each quantity is a POSITIVE number: how many to remove

        // 1. Validate the input
        if (!Array.isArray(updates) || updates.length === 0) {
            return res.status(400).json({ message: "Missing required field: updates (non-empty array)" });
        }

        const valid = updates.every(
            (u) => u && u.id && Number.isInteger(u.quantity) && u.quantity > 0
        );
        if (!valid) {
            return res.status(400).json({ message: "Each update needs: id, quantity (positive whole number)" });
        }

        const ids = updates.map((u) => u.id);
        if (new Set(ids).size !== ids.length) {
            return res.status(400).json({ message: "Duplicate product ids in updates" });
        }

        // 2. Open the transaction
        t = await sequelize.transaction();
        const updatedProducts = [];

        // 3. Go through each product
        for (const { id, quantity } of updates) {
            const product = await Product.findByPk(id, {
                transaction: t,
                lock: t.LOCK.UPDATE,
            });

            if (!product) {
                await t.rollback();
                return res.status(404).json({ message: `Product ${id} wasn't found!` });
            }

            // The most we are allowed to remove is what is in stock
            const maxQuantity = product.quantity;

            if (quantity > maxQuantity) {
                await t.rollback();
                return res.status(400).json({
                    message: `Cannot decrease product ${id} by ${quantity}. Only ${maxQuantity} in stock!`,
                });
            }

            const newQuantity = maxQuantity - quantity;

            await product.update({ quantity: newQuantity }, { transaction: t });
            updatedProducts.push(product);
        }

        // 4. Everything was OK, so save it all
        await t.commit();

        res.status(200).json({ message: "Quantities decreased successfully", products: updatedProducts });
    } catch (error) {
        if (t && !t.finished) await t.rollback();
        res.status(500).json({ message: "ERROR DECREASING QUANTITIES: " + error.message });
    }
};

// For lreturning, we increase amount to stock

exports.increaseQuantities = async (req, res) => {
    let t;
    try {
        const { loanId, updates } = req.body; // quantity = how many are returned NOW

        // 1. Validate the input
        if (!loanId || !Array.isArray(updates) || updates.length === 0) {
            return res.status(400).json({ message: "Missing required fields: loanId, updates (non-empty array)" });
        }

        const valid = updates.every(
            (u) => u && u.productId && Number.isInteger(u.quantity) && u.quantity > 0
        );
        if (!valid) {
            return res.status(400).json({ message: "Each update needs: productId, quantity (positive whole number)" });
        }

        const ids = updates.map((u) => u.productId);
        if (new Set(ids).size !== ids.length) {
            return res.status(400).json({ message: "Duplicate product ids in updates" });
        }

        // 2. Open the transaction
        t = await sequelize.transaction();
        const results = [];

        // 3. Go through each returned product
        for (const { productId, quantity } of updates) {

            // The loan row: "how many are still out for this loan?"
            const loanProduct = await LoanProduct.findOne({
                where: { loan_id: loanId, product_id: productId },
                transaction: t,
                lock: t.LOCK.UPDATE,
            });

            if (!loanProduct) {
                await t.rollback();
                return res.status(404).json({ message: `Product ${productId} isn't part of loan ${loanId}!` });
            }

            // The most that can still be returned
            const maxReturnable = loanProduct.quantity;

            if (quantity > maxReturnable) {
                await t.rollback();
                return res.status(400).json({
                    message: `Cannot return ${quantity} of product ${productId}. Only ${maxReturnable} left to return!`,
                });
            }

            // The product row: the shelf stock
            const product = await Product.findByPk(productId, {
                transaction: t,
                lock: t.LOCK.UPDATE,
            });

            if (!product) {
                await t.rollback();
                return res.status(404).json({ message: `Product ${productId} wasn't found!` });
            }

            // Put the items back on the shelf
            await product.update({ quantity: product.quantity + quantity }, { transaction: t });

            // Fewer items left to return on this loan
            const stillToReturn = maxReturnable - quantity;
            await loanProduct.update({ quantity: stillToReturn }, { transaction: t });

            results.push({
                productId,
                returned: quantity,
                stillToReturn,
                totalLoaned: loanProduct.total_quantity,
                stockNow: product.quantity,
            });
        }

        // 4. Everything was OK, so save it all
        await t.commit();

        res.status(200).json({ message: "Products returned successfully", results });
    } catch (error) {
        if (t && !t.finished) await t.rollback();
        res.status(500).json({ message: "ERROR RETURNING PRODUCTS: " + error.message });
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
            return res.status(404).json({ message: "Product not found DELETE-Route" });
        }

        res.status(200).json({ message: "Product deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "ERROR DELETING PRODUCT: " + error.message });
    }
};

