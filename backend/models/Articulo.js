// backend/models/Articulo.js
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/db');
const Cliente = require('./clientes.model');

const Articulo = sequelize.define('Articulo', {
  tipo: { type: DataTypes.STRING, allowNull: false },
  descripcion: { type: DataTypes.TEXT },
  valor_estimado: { type: DataTypes.DECIMAL(10,2), allowNull: false },
  monto_prestado: { type: DataTypes.DECIMAL(10,2), allowNull: false },
  interes: { type: DataTypes.DECIMAL(5,2), allowNull: false },
  fecha_entrada: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
  fecha_vencimiento: { type: DataTypes.DATE },
  estado: { type: DataTypes.STRING, defaultValue: 'EN GARANTIA' }
});

// Relación 1:N
Cliente.hasMany(Articulo, { foreignKey: 'clienteId' });
Articulo.belongsTo(Cliente, { foreignKey: 'clienteId' });

module.exports = Articulo;
