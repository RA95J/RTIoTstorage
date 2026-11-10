const { Model, DataTypes } = require('sequelize');
const sequelize = require('./index'); // This is the Sequelize instance

class Category extends Model {}

Category.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    name: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    parent_id: {
        type: DataTypes.INTEGER,
        allowNull: true,
    },

}, {
    sequelize,
    modelName: 'Category',
    tableName: 'category',
    timestamps: false,
});

module.exports = Category;