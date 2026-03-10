// Here, Put teh sql querys for CONTROLLERS, routesa and tests.
// This shouls use  db.config from config folder

// const db = require('../config/db.config'); // This is the exported pool

// const UserModel{

// };
const { Sequelize, DataTypes } = require('sequelize');
const sequelize = require('../models/index');

module.exports = (sequelize, DataTypes) => {
    const User = sequelize.define(
        'AppUser',
        {
            userName: {
                type: DataTypes.STRING,
                allowNull: false,
            },
            email:{
                type: DataTypes.STRING,
                allowNull: false,
            },
            passwordHash:{
                type: DataTypes.STRING,
                allowNull: false,
            },
            role:{
                type: DataTypes.STRING,
                allowNull: false,

            },
        });
        return User;
};
    // {
    //     //Other model options go here
    // },



console.log(User === sequelize.models.User)