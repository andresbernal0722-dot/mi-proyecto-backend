const express = require('express');
const {
    obtenerContactos,
    obtenerContactoPorId,
    crearContacto,
    eliminarContacto,
    responderContacto,
    calificarRespuesta
} = require('../controllers/contactoController');

const router = express.Router();

// Rutas para contactos
router.get('/', obtenerContactos);          // Obtener todos los contactos
router.get('/:id', obtenerContactoPorId);   // Obtener un contacto por ID
router.post('/', crearContacto);            // Crear un nuevo contacto
router.delete('/:id', eliminarContacto);    // Eliminar un contacto
router.put('/:id/responder', responderContacto); // Responder una PQRS (admin)
router.put('/:id/calificar', calificarRespuesta); // Calificar la respuesta (cliente)

module.exports = router;
