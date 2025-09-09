const Prestamo = require("../models/prestamos.model");

exports.getPrestamos = async (req, res) => {
  try {
    const prestamos = await Prestamo.getAll();
    res.json(prestamos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.createPrestamo = async (req, res) => {
  try {
    const nuevoPrestamo = await Prestamo.create(req.body);
    res.status(201).json(nuevoPrestamo);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
