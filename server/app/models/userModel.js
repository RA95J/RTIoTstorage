// Here, Put teh sql querys for CONTROLLERS, routesa and tests.
// This shouls use  db.config from config folder

// const db = require('../config/db.config'); // This is the exported pool

// const UserModel{

// };
// const { Sequelize, DataTypes } = require('sequelize');
// const sequelize = require('../models/index');
// -------------------------------
// module.exports = (sequelize, DataTypes) => {
//     const User = sequelize.define("app_user", {   
//         id: {
//             type: DataTypes.INTEGER,
//             primaryKey: true,
//             autoIncrement: true
//         },

//         userName: {
//             type: DataTypes.STRING,
//             allowNull: false,
//         },
//         email:{
//             type: DataTypes.STRING,
//             allowNull: false,
//         },
//         passwordHash:{
//             type: DataTypes.STRING,
//             allowNull: false,
//         },
//         role:{
//             type: DataTypes.STRING,
//             allowNull: false,

//         },
//     });
    
//     return User;
// };

//---------------------------
//     // {
    //     //Other model options go here
    // },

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

//User.hasMany(Loan, {foreignKey: 'user_id'});

//console.log("USER: " + User);

module.exports = User;


//console.log(User === sequelize.models.User)