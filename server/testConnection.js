require('dotenv').config();         // Load environment variables
const db = require('./app/models/index');  // Adjust the path if necessary

const testConnection = async () => {
    try {
        await db.sequelize.authenticate();   // Test the connection
        console.log('Connection has been established successfully.');
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    } finally {
        await db.sequelize.close();           // Close connection after testing
    }
};

testConnection();
