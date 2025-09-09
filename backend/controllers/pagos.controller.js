'use strict';
const pool = require('../config/db');

/**
 * POST /api/pagos
 * body: { prestamo_id, monto, fecha_pago, metodo_pago }
 *
 * Inserta pago, recalcula total pagado y si cubre la deuda:
 *  - actualiza prestamos.estado = 'pagado'
 *  - (si existe articulos y prestamos.articulo_id) actualiza articulos.estado = 'devuelto'
 */
exports.createPago = async (req, res) => {
  const { prestamo_id, monto, fecha_pago, metodo_pago } = req.body;
  if (!prestamo_id || !monto || !fecha_pago) {
    return res.status(400).json({ message: 'Faltan campos obligatorios' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 1) Verificar que exista el préstamo
    const [prestamoRows] = await conn.query('SELECT * FROM prestamos WHERE id = ?', [prestamo_id]);
    if (!prestamoRows.length) {
      await conn.rollback();
      conn.release();
      return res.status(404).json({ message: 'Préstamo no encontrado' });
    }
    const prestamo = prestamoRows[0];

    // 2) Insertar el pago
    const [insertResult] = await conn.query(
      'INSERT INTO pagos (prestamo_id, monto, fecha_pago, metodo_pago) VALUES (?,?,?,?)',
      [prestamo_id, monto, fecha_pago, metodo_pago || 'efectivo']
    );

    // 3) Calcular total pagado hasta ahora
    const [[{ totalPagado }]] = await conn.query(
      'SELECT IFNULL(SUM(monto),0) AS totalPagado FROM pagos WHERE prestamo_id = ?',
      [prestamo_id]
    );

    const totalAPagar = Number(prestamo.total_a_pagar || 0);

    // 4) Si está pagado, actualizar estado del préstamo
    if (Number(totalPagado) >= totalAPagar && totalAPagar > 0) {
      await conn.query('UPDATE prestamos SET estado = ? WHERE id = ?', ['pagado', prestamo_id]);

      // 5) Si el préstamo tiene una columna articulo_id y existe tabla articulos, marcar devuelto
      if (prestamo.articulo_id) {
        try {
          await conn.query('UPDATE articulos SET estado = ? WHERE id = ?', ['devuelto', prestamo.articulo_id]);
        } catch (errArt) {
          // si no existe tabla articulos o columna, ignoramos sin romper
        }
      }
    }

    await conn.commit();
    conn.release();

    // 6) Responder con detalles: id del pago, totalPagado y restante
    const restante = Math.max(0, totalAPagar - Number(totalPagado));
    res.status(201).json({
      id: insertResult.insertId,
      prestamo_id,
      monto,
      fecha_pago,
      metodo_pago: metodo_pago || 'efectivo',
      totalPagado: Number(totalPagado),
      restante,
      pagado: Number(totalPagado) >= totalAPagar
    });
  } catch (error) {
    await conn.rollback();
    conn.release();
    console.error('Error createPago:', error);
    res.status(500).json({ message: 'Error al registrar pago' });
  }
};

/**
 * GET /api/pagos
 * lista todos los pagos con info de préstamo y cliente
 */
exports.listarPagos = async (_req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT p.id, p.prestamo_id, p.monto, p.fecha_pago, p.metodo_pago, p.creado_en,
             pr.total_a_pagar, pr.monto_prestado, pr.estado AS prestamo_estado,
             c.id AS cliente_id, c.nombre AS cliente_nombre
      FROM pagos p
      JOIN prestamos pr ON p.prestamo_id = pr.id
      JOIN clientes c ON pr.cliente_id = c.id
      ORDER BY p.creado_en DESC
    `);

    // calcular total pagado por cada préstamo (opcional para respuesta)
    // pero ya devolvemos info relevante
    res.json(rows);
  } catch (error) {
    console.error('Error listarPagos:', error);
    res.status(500).json({ message: 'Error al listar pagos' });
  }
};

/**
 * GET /api/pagos/prestamo/:id
 * devuelve pagos de un préstamo y saldo restante
 */
exports.pagosPorPrestamo = async (req, res) => {
  const { id } = req.params;
  try {
    const [pagos] = await pool.query('SELECT * FROM pagos WHERE prestamo_id = ? ORDER BY fecha_pago DESC', [id]);
    const [[{ totalPagado }]] = await pool.query('SELECT IFNULL(SUM(monto),0) AS totalPagado FROM pagos WHERE prestamo_id = ?', [id]);
    const [[pr]] = await pool.query('SELECT total_a_pagar FROM prestamos WHERE id = ?', [id]);
    const totalAPagar = pr ? Number(pr.total_a_pagar || 0) : 0;
    const restante = Math.max(0, totalAPagar - Number(totalPagado));
    res.json({ pagos, totalPagado: Number(totalPagado), totalAPagar, restante });
  } catch (error) {
    console.error('Error pagosPorPrestamo:', error);
    res.status(500).json({ message: 'Error al obtener pagos del préstamo' });
  }
};
