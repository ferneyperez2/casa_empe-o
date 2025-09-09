const Cliente = require('./clientes.model');
const Articulo = require('./Articulo');
const Prestamo = require('./Prestamo');
const Pago = require('./pagos.model');
const Venta = require('./ventas.model');

// Relaciones
Cliente.hasMany(Articulo, { foreignKey: 'clienteId' });
Articulo.belongsTo(Cliente, { foreignKey: 'clienteId' });

Articulo.hasOne(Prestamo, { foreignKey: 'articuloId' });
Prestamo.belongsTo(Articulo, { foreignKey: 'articuloId' });

Prestamo.hasMany(Pago, { foreignKey: 'prestamoId' });
Pago.belongsTo(Prestamo, { foreignKey: 'prestamoId' });

Articulo.hasOne(Venta, { foreignKey: 'articuloId' });
Venta.belongsTo(Articulo, { foreignKey: 'articuloId' });

module.exports = {
  Cliente, Articulo, Prestamo, Pago, Venta
};
