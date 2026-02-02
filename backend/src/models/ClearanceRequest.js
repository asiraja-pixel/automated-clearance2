const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ClearanceRequest = sequelize.define('ClearanceRequest', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  request_id: { type: DataTypes.STRING, allowNull: false, unique: true },
  student_name: { type: DataTypes.STRING, allowNull: false },
  student_id: { type: DataTypes.STRING, allowNull: false },
  date_initiated: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  overall_status: { type: DataTypes.ENUM('pending', 'approved', 'rejected'), defaultValue: 'pending' },
  user_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'users',
      key: 'id'
    }
  }
}, {
  tableName: 'clearance_requests',
  freezeTableName: true,
  underscored: true
});

module.exports = ClearanceRequest;
