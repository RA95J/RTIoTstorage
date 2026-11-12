const dbConfig = require('../config/db.config');

// import { Sequelize, DataTypes } from 'sequelize';
// import loadUser from "./userModel.js";

const {Sequelize, DataTypes} = require('sequelize');
// const User = require('./userModel');
// const Loan = require('./loanModel');
//const UserModel = require('../models/userModel.js')

const sequelize = new Sequelize(dbConfig.database, dbConfig.user, dbConfig.password, {
    host: dbConfig.host,
    dialect: "mysql",
    operatorAliases: false,
    logging: false,

    pool: {
        max: 5,
        min: 0,
        acquire: 30000,
        idle: 10000,
    },

});

module.exports = sequelize;





