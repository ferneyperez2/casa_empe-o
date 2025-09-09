'use strict';

const pool = require("../config/db");

exports.getMetrics = async (req, res) => {
  try {
    // 📌 Total préstamos activos
    const [prestamosActivos] = await pool.query(`
      SELECT COUNT(*) AS total FROM prestamos WHERE estado = 'activo'
    `);

    // 📌 Total dinero prestado
    const [dineroPrestado] = await pool.query(`
      SELECT IFNULL(SUM(monto_prestado),0) AS total FROM prestamos
    `);

    // 📌 Total pagos recibidos
    const [pagos] = await pool.query(`
      SELECT IFNULL(SUM(monto),0) AS total FROM pagos
    `);

    // 📌 Ganancia = pagos - monto prestado
    const ganancia = pagos[0].total - dineroPrestado[0].total;

    // 📌 Artículos disponibles para venta
    const [articulosDisponibles] = await pool.query(`
      SELECT COUNT(*) AS total FROM articulos WHERE estado = 'disponible'
    `);

    // 📌 Artículos vendidos y dinero recuperado
    const [ventas] = await pool.query(`
      SELECT COUNT(*) AS totalVentas, IFNULL(SUM(precio_venta),0) AS totalDinero
      FROM ventas
    `);

    res.json({
      prestamosActivos: prestamosActivos[0].total,
      dineroPrestado: dineroPrestado[0].total,
      pagosRecibidos: pagos[0].total,
      ganancia,
      articulosDisponibles: articulosDisponibles[0].total,
      articulosVendidos: ventas[0].totalVentas,
      dineroRecuperadoVentas: ventas[0].totalDinero
    });

  } catch (error) {
    console.error("❌ Error en métricas:", error);
    res.status(500).json({ message: "Error al obtener métricas" });
  }
};
