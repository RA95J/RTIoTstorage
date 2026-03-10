require('dotenv').config();         // Load environment variables
const sequelize = require('./app/models/index');  // Adjust the path if necessary

const testConnection = async () => {
    try {
        await sequelize.authenticate();   // Test the connection
        console.log('Connection has been established successfully.');
    } catch (error) {
        console.error('Unable to connect to the database:', error);
    } finally {
        await sequelize.close();           // Close connection after testing
    }
};

testConnection();
