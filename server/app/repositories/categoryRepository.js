const { Category, Product } = require('../models/associations');

exports.getAllCategories = async (req, res) => {
    try {
        const categories = await Category.findAll();

        res.status(200).json(categories);
    } catch (error) {
        res.status(500).json({ message: "ERROR FETCHING CATEGORIES: " + error.message });
    }
};

exports.getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await Category.findByPk(id);
        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }

        res.status(200).json(category);
    } catch (error) {
        res.status(500).json({ message: "ERROR FETCHING CATEGORY: " + error.message });
    }
};

const duplicateError = {
  error: "Category already exists",
  fields: { name: "This category already exists here" },
};

exports.createCategory = async (req, res) => {
  try {
    const name = req.body.name?.trim();
    const parent_id = req.body.parent_id || null;

    if (!name) {
      return res.status(400).json({
        error: "Missing required fields: name",
        fields: { name: "Name is required" },
      });
    }

    // Same name under the same parent (or both top-level)
    const exists = await Category.findOne({ where: { name, parent_id } });
    if (exists) return res.status(409).json(duplicateError);

    const category = await Category.create({ name, parent_id });

    res.status(201).json({
      message: "New category created successfully",
      category,
    });
  } catch (error) {
    // Safety net if two requests arrive at the same time
    if (error.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json(duplicateError);
    }
    res.status(500).json({
      error: "ERROR CREATING CATEGORY: " + error.message,
    });
  }
};

exports.updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, parent_id } = req.body;
        if (!name && parent_id === undefined) {
            return res.status(400).json({ message: "Nothing to update: provide name or parent_id" });
        }

        // A category can't be its own parent
        if (parent_id !== undefined && parent_id !== null && String(parent_id) === String(id)) {
            return res.status(400).json({ message: "A category cannot be its own parent" });
        }

        const existingCategory = await Category.findByPk(id);
        if (!existingCategory) {
            return res.status(404).json({ message: "Category not found" });
        }

        await Category.update(
            { name, parent_id },
            {
                where: { id },
            }
        );

        const category = await Category.findByPk(id);

        res.status(200).json({ message: "Category updated successfully", category });
    } catch (error) {
        res.status(500).json({ message: "ERROR UPDATING CATEGORY: " + error.message });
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
            return res.status(404).json({ message: "Category not found" });
        }

        res.status(200).json({ message: "Category deleted successfully" });
    } catch (error) {
        res.status(500).json({ message: "ERROR DELETING CATEGORY: " + error.message });
    }
};

exports.getCategoryWithProducts = async (req, res) => {
    try {
        const { id } = req.params;

        const category = await Category.findByPk(id, {
            include: Product,
        });

        if (!category) {
            return res.status(404).json({ message: "Category not found" });
        }

        res.status(200).json(category);
    } catch (error) {
        res.status(500).json({ message: "ERROR FETCHING CATEGORY PRODUCTS: " + error.message });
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
            return res.status(404).json({ message: "Category not found" });
        }

        res.status(200).json(category);
    } catch (error) {
        res.status(500).json({ message: "ERROR FETCHING CATEGORY HIERARCHY: " + error.message });
    }
};