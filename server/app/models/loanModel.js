// Make loan model for sequelize

const { Model, DataTypes} = require('sequelize');
const sequelize = require('./index');
const User = require('./userModel');


class Loan extends Model {}

Loan.init({
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true,
    },
    started_at: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    },
    ended_at: {
        type: DataTypes.DATE,
        allowNull: false,
    },
    note: {
        type: DataTypes.STRING(510),
        allowNull: true,
    },
},{
    sequelize, // your Sequelize instance
    modelName: 'Loan', 
    tableName: 'loan',
    timestamps: false,
});


Loan.belongsTo(User, {foreignKey: 'user_id'});

console.log("LOAN: "+ Loan);

module.exports = Loan;

