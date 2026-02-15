const { DataTypes } = require('sequelize');
const sequelize = require('../utils/db');

const LoginAttempt = sequelize.define('LoginAttempt', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  attempt_time: {
    type: DataTypes.DATE,
    allowNull: false,
    defaultValue: DataTypes.NOW,
  },
  success: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
  },
}, {
  tableName: 'login_attempts',
  timestamps: true,
});

module.exports = LoginAttempt;
