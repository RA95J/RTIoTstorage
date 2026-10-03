const { Category, Product } = require('../models/associations');

exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.findAll();

        res.status(200).send({ categories });
    } catch (error) {
        res.status(500).send({ message: "ERROR FETCHING CATEGORIES: " + error.message });
    }
};

exports.getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await Category.findByPk(id);
        if (!category) {
            return res.status(404).send({ message: "Category not found" });
        }

        res.status(200).send({ category });
    } catch (error) {
        res.status(500).send({ message: "ERROR FETCHING CATEGORY: " + error.message });
    }
};

exports.createCategory = async (req, res) => {
    try {
        // Ensure that all required fields are present in the request body
        const { name, parent_id } = req.body;
        if (!name) {
            return res.status(400).send({ message: "Missing required fields: name" });
        }

        // Create a new category entry
        const category = await Category.create({
            name,
            parent_id: parent_id || null, // Default to null for top-level categories
        });

        // Respond with the created category information
        res.status(201).send({ message: "New category created successfully", category });
    } catch (error) {
        res.status(500).send({ message: "ERROR CREATING CATEGORY: " + error.message });
    }
};

exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, parent_id } = req.body;
        if (!name && parent_id === undefined) {
            return res.status(400).send({ message: "Nothing to update: provide name or parent_id" });
        }

        // A category can't be its own parent
        if (parent_id !== undefined && parent_id !== null && String(parent_id) === String(id)) {
            return res.status(400).send({ message: "A category cannot be its own parent" });
        }

        const existingCategory = await Category.findByPk(id);
        if (!existingCategory) {
            return res.status(404).send({ message: "Category not found" });
        }

        await Category.update(
            { name, parent_id },
            {
                where: { id },
            }
        );

        const category = await Category.findByPk(id);

        res.status(200).send({ message: "Category updated successfully", category });
    } catch (error) {
        res.status(500).send({ message: "ERROR UPDATING CATEGORY: " + error.message });
    }
};

exports.deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;

        // destroy() returns the number of deleted rows
        const deletedCount = await Category.destroy({
            where: { id },
        });

        if (deletedCount === 0) {
            return res.status(404).send({ message: "Category not found" });
        }

        res.status(200).send({ message: "Category deleted successfully" });
    } catch (error) {
        res.status(500).send({ message: "ERROR DELETING CATEGORY: " + error.message });
    }
};

exports.getCategoryWithProducts = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await Category.findByPk(id, {
            include: Product,
        });

        if (!category) {
            return res.status(404).send({ message: "Category not found" });
        }

        res.status(200).send({ category });
    } catch (error) {
        res.status(500).send({ message: "ERROR FETCHING CATEGORY PRODUCTS: " + error.message });
    }
};

exports.getCategoryHierarchy = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await Category.findByPk(id, {
            include: [
                { model: Category, as: 'Parent' },
                { model: Category, as: 'Children' },
            ],
        });

        if (!category) {
            return res.status(404).send({ message: "Category not found" });
        }

        res.status(200).send({ category });
    } catch (error) {
        res.status(500).send({ message: "ERROR FETCHING CATEGORY HIERARCHY: " + error.message });
    }
};


/*
const { Category, Product } = require('../models/associations');

const CategoryRepository = {
    async getAll() {
        return await Category.findAll();
    },

    async getById(id) {
        return await Category.findByPk(id);
    },

    async create(data) {
        return await Category.create(data);
    },

    async update(id, data) {
        await Category.update(data, {
            where: { id }
        });

        return await Category.findByPk(id);
    },

    async delete(id) {
        return await Category.destroy({
            where: { id }
        });
    },

    async getWithProducts(id) {
        return await Category.findByPk(id, {
            include: Product
        });
    },

    async getWithParentAndChildren(id) {
        return await Category.findByPk(id, {
            include: [
                { model: Category, as: 'Parent' },
                { model: Category, as: 'Children' }
            ]
        });
    }
};

module.exports = CategoryRepository;
*/