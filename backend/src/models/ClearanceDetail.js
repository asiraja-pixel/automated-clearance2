const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ClearanceDetail = sequelize.define('ClearanceDetail', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  department_name: { type: DataTypes.STRING, allowNull: false },
  status: { type: DataTypes.ENUM('pending', 'approved', 'rejected'), defaultValue: 'pending' },
  remarks: { type: DataTypes.TEXT, allowNull: true },
  clearance_request_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'clearance_requests',
      key: 'id'
    }
  },
  department_id: {
    type: DataTypes.UUID,
    allowNull: false,
    references: {
      model: 'departments',
      key: 'id'
    }
  }
}, {
  tableName: 'clearance_details',
  freezeTableName: true,
  underscored: true
});

module.exports = ClearanceDetail;
