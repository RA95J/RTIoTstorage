const { Model, DataTypes} = require('sequelize');
const sequelize = require('./index');
const Loan = require('./loanModel');

class User extends Model {}

User.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    username: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    email: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    password_hash:{
        type: DataTypes.STRING,
        allowNull: false,
    },
    role:{
        type: DataTypes.STRING,
        allowNull: false,

    },
}, {
    sequelize, // your Sequelize instance
    modelName: 'User', 
    tableName: 'app_user',
    timestamps: false,
});

module.exports = User;