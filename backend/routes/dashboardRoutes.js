const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// 📊 Estadísticas generales
router.get("/stats", async (req, res) => {
  try {
    const [[{ totalClientes }]] = await pool.query("SELECT COUNT(*) AS totalClientes FROM clientes");
    const [[{ totalPrestamos }]] = await pool.query("SELECT COUNT(*) AS totalPrestamos FROM prestamos WHERE estado = 'activo'");
    const [[{ totalPagos }]] = await pool.query("SELECT COUNT(*) AS totalPagos FROM pagos");
    const [[{ totalVentas }]] = await pool.query("SELECT COUNT(*) AS totalVentas FROM ventas");

    res.json({
      clientes: totalClientes,
      prestamos: totalPrestamos,
      pagos: totalPagos,
      ventas: totalVentas,
    });
  } catch (error) {
    console.error("Error al obtener estadísticas:", error);
    res.status(500).json({ message: "Error al obtener estadísticas" });
  }
});

// 📈 Ganancias por mes (suma de pagos)
router.get("/ganancias-mensuales", async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        DATE_FORMAT(fecha_pago, '%Y-%m') AS mes,
        SUM(monto) AS total
      FROM pagos
      GROUP BY mes
      ORDER BY mes ASC
      LIMIT 12
    `);
    res.json(rows);
  } catch (error) {
    console.error("Error al obtener ganancias:", error);
    res.status(500).json({ message: "Error al obtener ganancias" });
  }
});

module.exports = router;
