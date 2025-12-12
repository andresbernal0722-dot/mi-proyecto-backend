const express = require('express');
const router = express.Router();
const proveedorController = require('../controllers/proveedorController');
const authMiddleware = require('../middlewares/authMiddleware');

// GET /api/proveedores
router.get('/', authMiddleware, proveedorController.obtenerProveedores);

// POST /api/proveedores
router.post('/', authMiddleware, proveedorController.crearProveedor);

// PUT /api/proveedores/:id
router.put('/:id', authMiddleware, proveedorController.actualizarProveedor);

// DELETE /api/proveedores/:id
router.delete('/:id', authMiddleware, proveedorController.eliminarProveedor);

// PUT /api/proveedores/:id/estado
router.put('/:id/estado', authMiddleware, proveedorController.cambiarEstadoProveedor);

module.exports = router;
