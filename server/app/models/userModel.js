// Here, Put teh sql querys for CONTROLLERS, routesa and tests.
// This shouls use  db.config from config folder

// const db = require('../config/db.config'); // This is the exported pool

// const UserModel{

// };

const { Sequelize, DataTypes } = require('sequelize');
const { password } = require('../config/db.config');
const sequelize = new Sequelize('./app/models/index');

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
    },
    {
        //Other model options go here
    },
);