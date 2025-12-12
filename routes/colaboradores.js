const express = require('express');
const router = express.Router();
const colaboradorController = require('../controllers/colaboradorController');
const authMiddleware = require('../middlewares/authMiddleware');

// GET /api/colaboradores
router.get('/', authMiddleware, colaboradorController.obtenerColaboradores);

// POST /api/colaboradores
router.post('/', authMiddleware, colaboradorController.crearColaborador);

// PUT /api/colaboradores/:id
router.put('/:id', authMiddleware, colaboradorController.actualizarColaborador);

// DELETE /api/colaboradores/:id
router.delete('/:id', authMiddleware, colaboradorController.eliminarColaborador);

// PUT /api/colaboradores/:id/estado
router.put('/:id/estado', authMiddleware, colaboradorController.cambiarEstadoColaborador);

module.exports = router;