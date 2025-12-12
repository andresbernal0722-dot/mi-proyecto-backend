const mongoose = require('mongoose');

const BloqueoColaboradorSchema = new mongoose.Schema({
  // Referencia al colaborador
  colaboradorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Colaborador',
    required: true 
  },
  colaboradorNombre: { 
    type: String, 
    required: true 
  },
  
  // Referencia a la reserva
  reservaId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Reserva',
    required: true 
  },
  
  // Fecha del evento (solo 1 día)
  fechaEvento: { 
    type: Date, 
    required: true 
  },
  
  // Estado del bloqueo
  estado: { 
    type: String, 
    enum: ['bloqueado', 'en_uso', 'liberado'],
    default: 'bloqueado'
  },
  
  // Fechas de control
  creadoEn: { 
    type: Date, 
    default: Date.now 
  },
  actualizadoEn: { 
    type: Date, 
    default: Date.now 
  }
});

// Índice compuesto para búsquedas rápidas de disponibilidad
BloqueoColaboradorSchema.index({ colaboradorId: 1, fechaEvento: 1, estado: 1 });

// Middleware para actualizar fecha de modificación
BloqueoColaboradorSchema.pre('save', function(next) {
  this.actualizadoEn = Date.now();
  next();
});

module.exports = mongoose.model('BloqueoColaborador', BloqueoColaboradorSchema);