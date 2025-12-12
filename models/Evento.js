const mongoose = require('mongoose');

const equipoReservaSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  cantidad: { type: Number, required: true }
});

const eventoSchema = new mongoose.Schema({
  nombreEvento: { type: String, required: true },
  tipoEvento: { type: String, required: true },
  fechaEvento: { type: Date, required: true },
  horaInicio: { type: String, required: true },
  horaFin: { type: String },
  direccion: { type: String },
  descripcionEvento: { type: String },
  
  // Información del cliente
  nombreCliente: { type: String, required: true },
  emailCliente: { type: String, required: true },
  telefonoCliente: { type: String },
  empresaCliente: { type: String },

  // Equipos seleccionados con cantidad
  equiposSeleccionados: [equipoReservaSchema],

  // Estado de la reserva
  estado: { 
    type: String, 
    enum: ['pendiente', 'confirmada', 'cancelada', 'rechazada'], 
    default: 'pendiente' 
  },

  total: { type: Number, required: true },

  // Usuario que creó la reserva (opcional)
  usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },

  // Campos opcionales de galería o archivos relacionados
  gallery: [{ type: String }],
  testimonial: { type: String, default: null },

}, { timestamps: { createdAt: 'creadoEn', updatedAt: 'actualizadoEn' } });

module.exports = mongoose.models.Evento || mongoose.model('Evento', eventoSchema);
