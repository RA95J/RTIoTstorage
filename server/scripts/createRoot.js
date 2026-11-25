require('dotenv').config();

const { hashPassword } = require('../app/utils/password');
const sequelize = require('../app/models/index');
const User = require('../app/models/userModel');

async function createRoot() {
    try {
        await sequelize.authenticate();

        const existingRoot = await User.findOne({
            where: { role: 'root' }
        });

        if (existingRoot) {
            console.log('Root user already exists.');
            return;
        }

        const email = process.env.ROOT_EMAIL;
        const password = process.env.ROOT_PASSWORD;

        if (!email || !password) {
            throw new Error('ROOT_EMAIL or ROOT_PASSWORD is missing.');
        }

        const passwordHash = await hashPassword(password);

        await User.create({
            username: process.env.ROOT_USERNAME || 'root',
            email: email,
            password_hash: passwordHash,
            role: 'root'
        });

        console.log('Root user created successfully.');

    } catch (error) {
        console.error(error.message);
        process.exitCode = 1;
    } finally {
        await sequelize.close();
    }
}

createRoot();