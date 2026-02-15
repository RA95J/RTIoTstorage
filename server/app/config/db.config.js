// Here make your database configurations

const mysql = require('mysql2');

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "Viltti!123",
    database: "iot_varasto",
    connectTimeout: 60000
});

module.exports = pool.promise();