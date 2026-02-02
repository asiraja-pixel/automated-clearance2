require('dotenv').config();
console.log('DB_NAME:', process.env.DB_NAME);
console.log('DB_USER:', process.env.DB_USER);
console.log('DB_PASSWORD:', process.env.DB_PASSWORD ? '***' : 'NOT SET');
console.log('DB_HOST:', process.env.DB_HOST);
console.log('DB_PORT:', process.env.DB_PORT);

const { sequelize } = require('./src/config/database');

async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log(' Database connection successful!');
  } catch (error) {
    console.error(' Database connection failed:', error.message);
  } finally {
    await sequelize.close();
  }
}

testConnection();
