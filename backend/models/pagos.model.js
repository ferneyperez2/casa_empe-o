const pool = require("../config/db");

class Pago {
  static async getAll() {
    const [rows] = await pool.query(`
      SELECT pg.*, p.monto_prestado, c.nombre AS cliente
      FROM pagos pg
      JOIN prestamos p ON pg.prestamo_id = p.id
      JOIN clientes c ON p.cliente_id = c.id
    `);
    return rows;
  }

  static async create(data) {
    const { prestamo_id, monto, fecha_pago } = data;
    const [result] = await pool.query(
      `INSERT INTO pagos (prestamo_id, monto, fecha_pago)
       VALUES (?, ?, ?)`,
      [prestamo_id, monto, fecha_pago]
    );
    return { id: result.insertId, ...data };
  }
}

module.exports = Pago;
