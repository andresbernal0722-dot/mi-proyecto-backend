const express = require('express');
const { 
    obtenerReservas, 
    obtenerReservasUsuario,
    obtenerReservaPorId,
    crearReserva, 
    editarReservaAdmin,
    aceptarReserva,
    iniciarEvento,
    finalizarEvento,
    rechazarReserva, 
    eliminarReserva,
    cancelarReservaUsuario,
    obtenerEstadisticas,
    verificarDisponibilidad,
    obtenerEquiposDisponibles,
    obtenerColaboradoresDisponibles
} = require('../controllers/reservaController');
const verificarToken = require('../middlewares/authMiddleware');
// const verificarAdmin = require('../middlewares/adminMiddleware'); // Opcional: Descomentar si tienes middleware de admin

const router = express.Router();

// ============================================
// RUTAS PÚBLICAS / USUARIO
// ============================================

// Cliente crea solicitud de reserva (sin equipos)
router.post('/', verificarToken, crearReserva);

// Usuario ve sus propias reservas
router.get('/usuario', verificarToken, obtenerReservasUsuario);

// Usuario cancela su reserva (solo si está pendiente)
router.put('/:id/cancelar', verificarToken, cancelarReservaUsuario);

// ============================================
// RUTAS DE ADMINISTRADOR
// ============================================

// Obtener todas las reservas (admin)
router.get('/', obtenerReservas);

// Obtener una reserva por ID
router.get('/:id', verificarToken, obtenerReservaPorId);

// Editar reserva y asignar equipos/colaboradores (admin)
router.put('/:id', editarReservaAdmin);

// Aceptar reserva (crear bloqueos)
router.put('/:id/aceptar', aceptarReserva);

// Iniciar evento (descontar inventario)
router.put('/:id/iniciar', iniciarEvento);

// Finalizar evento (devolver inventario + mover a historial)
router.put('/:id/finalizar', finalizarEvento);

// Rechazar reserva (liberar bloqueos)
router.put('/:id/rechazar', rechazarReserva);

// Eliminar reserva
router.delete('/:id', eliminarReserva);

// Obtener estadísticas
router.get('/admin/estadisticas', obtenerEstadisticas);

// ============================================
// RUTAS DE DISPONIBILIDAD
// ============================================

// Verificar disponibilidad de equipos y colaboradores para una fecha
router.post('/disponibilidad/verificar', verificarDisponibilidad);

// Obtener equipos disponibles para una fecha específica
router.get('/disponibilidad/equipos', obtenerEquiposDisponibles);

// Obtener colaboradores disponibles para una fecha específica
router.get('/disponibilidad/colaboradores', obtenerColaboradoresDisponibles);

module.exports = router;