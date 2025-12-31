const { Sequelize } = require('sequelize');
require('dotenv').config();

const sequelize = new Sequelize(
    process.env.DB_NAME || 'integralis',
    process.env.DB_USER || 'integralis',
    process.env.DB_PASSWORD || 'integralis',
    {
        host: process.env.DB_HOST || 'database',
        port: process.env.DB_PORT || 3306,
        dialect: 'mysql',
        logging: process.env.NODE_ENV === 'development' ? console.log : false,
        pool: {
            max: 5,
            min: 0,
            acquire: 30000,
            idle: 10000
        },
        retry: {
            max: 10,
            timeout: 3000
        }
    }
);

// Test connection with retry logic
const connectWithRetry = async (retries = 10, delay = 3000) => {
    for (let i = 0; i < retries; i++) {
        try {
            await sequelize.authenticate();
            console.log('✅ Database connection successful');
            return true;
        } catch (error) {
            console.log(`⏳ Database connection attempt ${i + 1}/${retries} failed. Retrying in ${delay / 1000}s...`);
            if (i === retries - 1) {
                console.error('❌ Failed to connect to database after all retries:', error);
                throw error;
            }
            await new Promise(resolve => setTimeout(resolve, delay));
        }
    }
};

module.exports = { sequelize, connectWithRetry };
