// Here make your database configurations

const mysql = require('mysql2');

const pool = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "Ku1li4!",
    database: "iot_varasto",
    connectTimeout: 60000
});

module.exports = pool.promise();