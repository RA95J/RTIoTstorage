// Here make your database configurations

// const mysql = require('mysql2');
// require('dotenv').config();

// const HOST = process.env.DB_HOST;
// const USER = process.env.DB_USER;
// const PASSWORD = process.env.DB_PASSWORD;
// const DATABASE = process.env.DB_NAME;

// const db = mysql.createPool({
//     host: HOST,
//     user: USER,
//     password: PASSWORD,
//     database: DATABASE,
//     connectTimeout: 60000,
// });

// module.exports = db.promise();

//.promise() --------^

const mysql = require('mysql2');
require('dotenv').config();

const HOST = process.env.DB_HOST;
const USER = process.env.DB_USER;
const PASSWORD = process.env.DB_PASSWORD;
const DATABASE = process.env.DB_NAME;

const db = {
    host: HOST,
    user: USER,
    password: PASSWORD,
    database: DATABASE,
    connectTimeout: 60000
};

module.exports = db;