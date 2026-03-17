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