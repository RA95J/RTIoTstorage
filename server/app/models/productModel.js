
const { Model, DataTypes} = require('sequelize');
const sequelize = require('./index');

class Product extends Model {}

Product.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
    },
    part_number: {
        type: DataTypes.STRING(255),
        allowNull: false,
        unique: true,
    },
    hyperlink: {
        type: DataTypes.STRING(255),
        allowNull: true,
    },
    manufacturer: {
        type: DataTypes.STRING(255),
        allowNull: false,
    },
    category_id: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0,
    },
}, {
    sequelize, // your Sequelize instance
    modelName: 'Product', 
    tableName: 'product',
    timestamps: false,
});

module.exports = Product;


