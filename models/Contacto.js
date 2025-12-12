const mongoose = require('mongoose');

const contactoSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  email: { type: String, required: true },
  telefono: { type: String },
  empresa: { type: String },
  tipoPQRS: { type: String },
  mensaje: { type: String, required: true },
  // Respuesta del administrador
  respuesta: { type: String, default: '' },
  respondido: { type: Boolean, default: false },
  fechaRespuesta: { type: Date },
  // Encuesta de satisfacción
  linkEncuesta: { type: String, default: '' },
  // Calificación del cliente sobre la respuesta
  calificacion: { type: Number, min: 1, max: 5, default: null },
  comentarioCalificacion: { type: String, default: '' },
  fechaCalificacion: { type: Date },
  fecha: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Contacto', contactoSchema);
