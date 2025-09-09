const express = require("express");
const router = express.Router();
const pool = require("../config/db");

// Helper: sumar días a una fecha
function addDays(date, days) {
  const d = new Date(date);
  d.setDate(d.getDate() + Number(days));
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

// GET: listar préstamos (con nombre del cliente)
router.get("/", async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.*,
             c.nombre AS cliente
      FROM prestamos p
      JOIN clientes c ON c.id = p.cliente_id
      ORDER BY p.id DESC
    `);

    // Marcar vencidos en respuesta (sin mutar DB)
    const today = new Date().toISOString().slice(0,10);
    const withFlag = rows.map(r => ({
      ...r,
      estado_calculado: (r.estado === 'pagado')
        ? 'pagado'
        : (r.fecha_vencimiento <= today ? 'vencido' : 'activo')
    }));

    res.json(withFlag);
  } catch (err) {
    console.error("Error al listar préstamos:", err);
    res.status(500).json({ message: "Error al listar préstamos" });
  }
});

// POST: crear préstamo (calcula intereses y vencimiento)
router.post("/", async (req, res) => {
  try {
    const {
      cliente_id,
      articulo,
      monto_prestado,
      interes,       // % mensual
      plazo_dias,    // ej 30/60/90
      fecha_inicio   // opcional; si no viene, hoy
    } = req.body;

    if (!cliente_id || !articulo || !monto_prestado || !interes || !plazo_dias) {
      return res.status(400).json({ message: "Faltan campos obligatorios" });
    }

    const _fecha_inicio = fecha_inicio || new Date().toISOString().slice(0,10);
    const fecha_vencimiento = addDays(_fecha_inicio, plazo_dias);

    // meses aproximados = plazo_dias / 30
    const meses = Number(plazo_dias) / 30;
    const total_intereses = Number(monto_prestado) * (Number(interes) / 100) * meses;
    const total_a_pagar = Number(monto_prestado) + total_intereses;

    const [result] = await pool.query(
      `INSERT INTO prestamos
       (cliente_id, articulo, monto_prestado, interes, plazo_dias, fecha_inicio, fecha_vencimiento, total_intereses, total_a_pagar, estado)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'activo')`,
      [cliente_id, articulo, monto_prestado, interes, plazo_dias, _fecha_inicio, fecha_vencimiento, total_intereses, total_a_pagar]
    );

    res.json({
      id: result.insertId,
      cliente_id,
      articulo,
      monto_prestado,
      interes,
      plazo_dias,
      fecha_inicio: _fecha_inicio,
      fecha_vencimiento,
      total_intereses,
      total_a_pagar,
      estado: "activo"
    });
  } catch (err) {
    console.error("Error al crear préstamo:", err);
    res.status(500).json({ message: "Error al crear préstamo" });
  }
});

// PUT: cambiar estado (activo/pagado)
router.put("/:id/estado", async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body; // 'activo' | 'pagado'
    if (!["activo", "pagado"].includes(estado)) {
      return res.status(400).json({ message: "Estado inválido" });
    }
    await pool.query("UPDATE prestamos SET estado=? WHERE id=?", [estado, id]);
    res.json({ id, estado });
  } catch (err) {
    console.error("Error al actualizar estado:", err);
    res.status(500).json({ message: "Error al actualizar estado" });
  }
});

module.exports = router;
