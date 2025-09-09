const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// ✅ Listar todos los clientes
router.get("/", async (req, res) => {
  try {
    const [rows] = await pool.query("SELECT * FROM clientes ORDER BY id DESC");
    res.json(rows);
  } catch (error) {
    console.error("Error al listar clientes:", error);
    res.status(500).json({ message: "Error al listar clientes" });
  }
});

// ✅ Crear cliente
router.post("/", async (req, res) => {
  try {
    const { nombre, cedula, telefono, direccion, correo } = req.body;
    if (!nombre || !cedula) {
      return res.status(400).json({ message: "Nombre y cédula son obligatorios" });
    }

    const [result] = await pool.query(
      "INSERT INTO clientes (nombre, cedula, telefono, direccion, correo) VALUES (?, ?, ?, ?, ?)",
      [nombre, cedula, telefono, direccion, correo]
    );

    res.json({ id: result.insertId, nombre, cedula, telefono, direccion, correo });
  } catch (error) {
    console.error("Error al crear cliente:", error);
    res.status(500).json({ message: "Error al crear cliente" });
  }
});

// ✅ Actualizar cliente
router.put("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const { nombre, cedula, telefono, direccion, correo } = req.body;

    await pool.query(
      "UPDATE clientes SET nombre=?, cedula=?, telefono=?, direccion=?, correo=? WHERE id=?",
      [nombre, cedula, telefono, direccion, correo, id]
    );

    res.json({ id, nombre, cedula, telefono, direccion, correo });
  } catch (error) {
    console.error("Error al actualizar cliente:", error);
    res.status(500).json({ message: "Error al actualizar cliente" });
  }
});

// ✅ Eliminar cliente
router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query("DELETE FROM clientes WHERE id=?", [id]);
    res.json({ message: "Cliente eliminado correctamente" });
  } catch (error) {
    console.error("Error al eliminar cliente:", error);
    res.status(500).json({ message: "Error al eliminar cliente" });
  }
});

module.exports = router;
