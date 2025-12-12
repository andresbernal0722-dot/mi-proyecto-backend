const express = require('express');
const router = express.Router();
const graficasController = require('../controllers/graficasController');

/**
 * @route   GET /api/graficas/dashboard
 * @desc    Obtener todos los datos del dashboard
 * @query   timeRange (opcional): semana, mes, trimestre, año
 * @access  Private (agregar middleware de autenticación si es necesario)
 */
router.get('/dashboard', graficasController.getDashboardData);

/**
 * @route   GET /api/graficas/reservas/stats
 * @desc    Obtener estadísticas específicas de reservas
 * @query   startDate, endDate (opcional)
 * @access  Private
 */
router.get('/reservas/stats', graficasController.getReservasStats);

/**
 * @route   GET /api/graficas/inventario/stats
 * @desc    Obtener estadísticas del inventario
 * @access  Private
 */
router.get('/inventario/stats', graficasController.getInventarioStats);

/**
 * @route   GET /api/graficas/reporte-pdf
 * @desc    Generar y descargar PDF con reporte completo del dashboard
 * @query   timeRange (opcional): semana, mes, trimestre, año
 * @access  Private
 */
router.get('/reporte-pdf', graficasController.generarReportePDF);

module.exports = router;