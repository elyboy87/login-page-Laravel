const { Sequelize } = require('sequelize');

// Update these values as needed for your XAMPP MySQL setup
const sequelize = new Sequelize('activity_app', 'root', '', {
  host: 'localhost',
  dialect: 'mysql',
  logging: false,
});

module.exports = sequelize;
