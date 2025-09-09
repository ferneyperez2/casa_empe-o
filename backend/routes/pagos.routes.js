'use strict';
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/pagos.controller');

router.post('/', ctrl.createPago);
router.get('/', ctrl.listarPagos);
router.get('/prestamo/:id', ctrl.pagosPorPrestamo);

module.exports = router;
