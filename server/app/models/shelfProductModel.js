const { Model, DataTypes} = require('sequelize');
const sequelize = require('./index');

class ShelfProduct extends Model {}

ShelfProduct.init({
    product_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
    },
    shelf_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },

}, {
    sequelize, // your Sequelize instance
    modelName: 'ShelfProduct', 
    tableName: 'shelf_product',
    timestamps: false,
});

module.exports = ShelfProduct;