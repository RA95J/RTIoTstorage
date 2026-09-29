// make intermediate table model here for loan product

const { Model, DataTypes} = require('sequelize');
const sequelize = require('./index');

class LoanProduct extends Model {}

LoanProduct.init({
    loan_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
    },
    product_id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        allowNull: false,
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    total_quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
    }

}, {
    sequelize, // your Sequelize instance
    modelName: 'LoanProduct', 
    tableName: 'loan_product',
    timestamps: false,
});

module.exports = LoanProduct;