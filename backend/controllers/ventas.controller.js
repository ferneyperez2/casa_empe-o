'use strict';

const pool = require('../config/db');

// ✅ Listar artículos disponibles para la venta
exports.listarArticulosEnVenta = async (req, res) => {
  try {
    const [rows] = await pool.query(
      "SELECT * FROM articulos WHERE estado = 'disponible'"
    );
    res.json(rows);
  } catch (error) {
    console.error("❌ Error en listarArticulosEnVenta:", error);
    res.status(500).json({ message: "Error al listar artículos en venta" });
  }
};

// ✅ Registrar una venta
exports.createVenta = async (req, res) => {
  const { articulo_id, precio_venta, fecha_venta, comprador } = req.body;

  if (!articulo_id || !precio_venta || !fecha_venta || !comprador) {
    return res.status(400).json({ message: "Faltan campos obligatorios" });
  }

  try {
    const conn = await pool.getConnection();

    // 1. Verificar que el artículo está disponible
    const [articulo] = await conn.query(
      "SELECT * FROM articulos WHERE id = ? AND estado = 'disponible'",
      [articulo_id]
    );
    if (!articulo.length) {
      conn.release();
      return res.status(400).json({ message: "El artículo no está disponible" });
    }

    // 2. Registrar la venta
    await conn.query(
      "INSERT INTO ventas (articulo_id, precio_venta, fecha_venta, comprador) VALUES (?,?,?,?)",
      [articulo_id, precio_venta, fecha_venta, comprador]
    );

    // 3. Cambiar estado del artículo a vendido
    await conn.query("UPDATE articulos SET estado = 'vendido' WHERE id = ?", [articulo_id]);

    conn.release();
    res.json({ message: "Venta registrada con éxito" });
  } catch (error) {
    console.error("❌ Error en createVenta:", error);
    res.status(500).json({ message: "Error al registrar la venta" });
  }
};

// ✅ Listar ventas realizadas
exports.listarVentas = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT v.id, v.precio_venta, v.fecha_venta, v.comprador,
             a.nombre AS articulo, a.descripcion
      FROM ventas v
      JOIN articulos a ON v.articulo_id = a.id
      ORDER BY v.fecha_venta DESC
    `);
    res.json(rows);
  } catch (error) {
    console.error("❌ Error en listarVentas:", error);
    res.status(500).json({ message: "Error al listar ventas" });
  }
};
