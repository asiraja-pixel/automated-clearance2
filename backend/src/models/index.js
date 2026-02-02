// src/models/index.js
const fs = require('fs');
const path = require('path');
const basename = path.basename(__filename);
const db = {};

// Import all models
const User = require('./User');
const Department = require('./Department');
const ClearanceRequest = require('./ClearanceRequest');
const ClearanceDetail = require('./ClearanceDetail');

// Add models to db object
db.User = User;
db.Department = Department;
db.ClearanceRequest = ClearanceRequest;
db.ClearanceDetail = ClearanceDetail;

// Import sequelize instance
const { sequelize } = require('../config/database');
db.sequelize = sequelize;

// If you have associations in associations.js, require it
try {
  if (fs.existsSync(path.join(__dirname, 'associations.js'))) {
    require('./associations')(db);
  }
} catch (error) {
  console.log('No associations file found or error loading it:', error.message);
}

module.exports = db;
