const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');

const Prestamo = sequelize.define('Prestamo', {
  monto_prestado: { type: DataTypes.DECIMAL(10,2), allowNull: false },
  interes: { type: DataTypes.DECIMAL(5,2), allowNull: false },
  fecha_inicio: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  fecha_vencimiento: { type: DataTypes.DATE }
});

module.exports = Prestamo;
