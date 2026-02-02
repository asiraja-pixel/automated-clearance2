const { sequelize } = require('./src/config/database');  // Fixed path

async function syncDatabase() {
  try {
    console.log('Starting database sync...');
    
    // Sync all models
    await sequelize.sync({ alter: true });
    
    console.log('Database synced successfully!');
    process.exit(0);
  } catch (error) {
    console.error('Database sync failed:', error);
    process.exit(1);
  }
}

syncDatabase();
