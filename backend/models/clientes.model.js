const pool = require("../config/db");

class Cliente {
  static async getAll() {
    const [rows] = await pool.query("SELECT * FROM clientes");
    return rows;
  }

  static async create(data) {
    const { nombre, cedula, telefono, direccion, correo } = data;
    const [result] = await pool.query(
      "INSERT INTO clientes (nombre, cedula, telefono, direccion, correo) VALUES (?, ?, ?, ?, ?)",
      [nombre, cedula, telefono, direccion, correo]
    );
    return { id: result.insertId, ...data };
  }
}

module.exports = Cliente;
