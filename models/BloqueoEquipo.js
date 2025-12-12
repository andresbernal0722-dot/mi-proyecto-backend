const mongoose = require('mongoose');

const BloqueoEquipoSchema = new mongoose.Schema({
  // ✅ Cambiado de equipoId a codigo
  equipoId: { type: String, required: false },

  codigo: { 
    type: String, 
    required: true 
  },
  
  categoriaId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Inventario',
    required: true 
  },
  
  equipoNombre: { 
    type: String, 
    required: true 
  },
  
  // Referencia a la reserva
  reservaId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Reserva',
    required: true 
  },
  
  // Cantidad bloqueada
  cantidadBloqueada: { 
    type: Number, 
    required: true,
    min: 1 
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
  }
}, { 
  timestamps: true // ✅ Esto crea automáticamente createdAt y updatedAt
});

// ✅ Índice compuesto actualizado con 'codigo' en lugar de 'equipoId'
BloqueoEquipoSchema.index({ codigo: 1, fechaEvento: 1, estado: 1 });

module.exports = mongoose.model('BloqueoEquipo', BloqueoEquipoSchema);