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
//  operatorAliases: false---^

// Loan.belongsTo(User, {foreignKey: 'user_id'});
// User.hasMany(Loan, {foreignKey: 'user_id'});

module.exports = sequelize;
//const User = require('./userModel')(sequelize, Sequelize.DataTypes); // Pass sequelize instance to the model

// Load models
//const User = loadUser(sequelize, DataTypes);
// const db = {
//     User,
//     sequelize,
//     Sequelize

// };

//const models = {User};

//module.exports = db;

//export {sequelize, models};

// const db = {};

// db.Sequelize = Sequelize;
// db.sequelize = sequelize;

// db.User = require("./userModel")(sequelize, DataTypes);

// module.exports = db;




