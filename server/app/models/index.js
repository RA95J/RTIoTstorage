const dbConfig = require('../config/db.config');
const Sequelize = require('sequelize');

const sequelize = new Sequelize(dbConfig.database, dbConfig.user, dbConfig.password, {
    host: dbConfig.host,
    dialect: "mysql",
    operatorAliases: false
});

module.exports = sequelize;

// const db = {};

// db.Sequelize = Sequelize;
// db.sequelize = sequelize;




