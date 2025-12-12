const express = require('express');
const {
    obtenerEventos,
    obtenerEventoPorId,
    crearEvento,
    actualizarEvento,
    cambiarEstadoEvento,
    eliminarEvento
} = require('../controllers/eventoController');

const router = express.Router();

// Rutas para eventos
router.get('/', obtenerEventos);           // Obtener todos los eventos
router.get('/:id', obtenerEventoPorId);    // Obtener un evento por ID
router.post('/', crearEvento);             // Crear un nuevo evento
router.put('/:id', actualizarEvento);      // Actualizar un evento
router.put('/:id/estado', cambiarEstadoEvento);  // Cambiar estado de un evento
router.delete('/:id', eliminarEvento);     // Eliminar un evento

module.exports = router;
