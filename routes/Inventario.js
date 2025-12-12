const express = require('express');
const {
  obtenerInventario,
  obtenerInventarioCompleto,
  obtenerCategoriaPorId,
  crearCategoria,
  actualizarEquipo,
  eliminarEquipo,
  restarStock,
  crearEquipo,
  eliminarEquipoPorCodigo,
  obtenerCategorias
} = require('../controllers/inventarioController');

const router = express.Router();

// Rutas Inventario
router.get('/admin', obtenerInventarioCompleto);
router.get('/categorias', obtenerCategorias); // ✅ NUEVA RUTA
router.get('/', obtenerInventario);
router.get('/:id', obtenerCategoriaPorId);
router.post('/', crearCategoria);

// ✅ NUEVA RUTA: Crear equipo
router.post('/:categoriaId/equipos', crearEquipo);

// ✅ NUEVA RUTA: Eliminar equipo por código
router.delete('/:categoriaId/equipos/:codigo', eliminarEquipoPorCodigo);

router.put('/:categoriaId/equipos/:nombreEquipo', actualizarEquipo);  
router.delete('/:nombreCategoria/equipos/:nombreEquipo', eliminarEquipo); 
router.post('/:categoriaId/equipos/:equipoId/restar', restarStock);

module.exports = router;