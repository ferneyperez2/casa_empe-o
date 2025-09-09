'use strict';

const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/ventas.controller');

// ✅ Artículos disponibles para venta
router.get('/disponibles', ctrl.listarArticulosEnVenta);

// ✅ Registrar venta
router.post('/', ctrl.createVenta);

// ✅ Listar ventas realizadas
router.get('/', ctrl.listarVentas);

module.exports = router;
