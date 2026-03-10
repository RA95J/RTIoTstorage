const dbConfig = require('../config/db.config');
const Sequelize = require('sequelize');

const sequelize = new Sequelize(dbConfig.database, dbConfig.user, dbConfig.password, {
    host: dbConfig.host,
    dialect: "mysql",
    operatorAliases: false
});

const User = require('./userModel')(sequelize, Sequelize.DataTypes); // Pass sequelize instance to the model

const db = {
    User,
    sequelize,
    Sequelize

};

module.exports = db;

// const db = {};

// db.Sequelize = Sequelize;
// db.sequelize = sequelize;




