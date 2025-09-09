const pool = require("../config/db");

class Venta {
  static async getAll() {
    const [rows] = await pool.query(`
      SELECT v.*, a.tipo AS articulo, a.descripcion
      FROM ventas v
      JOIN articulos a ON v.articulo_id = a.id
    `);
    return rows;
  }

  static async create(data) {
    const { articulo_id, precio_venta, fecha_venta, comprador } = data;
    const [result] = await pool.query(
      `INSERT INTO ventas (articulo_id, precio_venta, fecha_venta, comprador)
       VALUES (?, ?, ?, ?)`,
      [articulo_id, precio_venta, fecha_venta, comprador]
    );
    return { id: result.insertId, ...data };
  }
}

module.exports = Venta;
