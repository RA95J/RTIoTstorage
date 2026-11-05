const { Model, DataTypes} = require('sequelize');
const sequelize = require('./index');

class Shelf extends Model {}

Shelf.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    location: {
        type: DataTypes.STRING(255),
        allowNull: false,
    },
    shelf_space: {
        type: DataTypes.STRING(64),
        allowNull: false,
    },
},
{
    sequelize, // your Sequelize instance
    modelName: 'Shelf', 
    tableName: 'shelf',
    timestamps: false,
    indexes: [
    {
    unique: true,
    fields: ['location', 'shelf_space'],
    },
],
});


module.exports = Shelf;