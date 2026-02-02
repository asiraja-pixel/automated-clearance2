const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const bcrypt = require('bcryptjs');

const User = sequelize.define('User', {
  id: { type: DataTypes.UUID, defaultValue: DataTypes.UUIDV4, primaryKey: true },
  name: { type: DataTypes.STRING, allowNull: false },
  email: { type: DataTypes.STRING, allowNull: false, unique: true },
  password: { type: DataTypes.STRING, allowNull: false },
  role: { type: DataTypes.ENUM('student', 'staff', 'admin'), allowNull: false },
  student_id: { type: DataTypes.STRING, allowNull: true },
  program: { type: DataTypes.STRING, allowNull: true },
  year_of_graduation: { type: DataTypes.INTEGER, allowNull: true },
  department: { type: DataTypes.STRING, allowNull: true }
}, {
  tableName: 'users',
  freezeTableName: true,
  underscored: true
});

User.prototype.validatePassword = async function(password) {
  return await bcrypt.compare(password, this.password);
};

module.exports = User;
