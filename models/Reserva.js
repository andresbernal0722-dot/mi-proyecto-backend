const mongoose = require('mongoose');

const EquipoSeleccionadoSchema = new mongoose.Schema({
  equipoId: { type: String, required: false }, // ✅ Opcional para compatibilidad con reservas antiguas
  codigo: { type: String, required: true }, // ✅ Nuevo campo obligatorio
  categoriaId: { type: String, required: true },
  nombre: { type: String, required: true },
  precio: { type: Number, required: true },
  descripcion: String,
  cantidad: { type: Number, required: true, min: 1 },
  stock: Number,
  stockMinimo: Number,
  estado: String
});

const ColaboradorAsignadoSchema = new mongoose.Schema({
  colaboradorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Colaborador', required: true },
  nombre: String,
  rol: String,
  especialidad: String
}, { _id: false });

const ReservaSchema = new mongoose.Schema({
  // Datos del evento
  nombreEvento: { type: String, required: true },
  tipoEvento: { type: String, required: true },
  fechaEvento: { type: String, required: true },
  horaInicio: String,
  horaFin: String,
  direccion: String,
  descripcionEvento: String,

  // Datos del cliente
  nombreCliente: { type: String, required: true },
  emailCliente: { type: String, required: true },
  telefonoCliente: String,
  empresaCliente: String,

  // Equipos seleccionados
  equiposSeleccionados: [EquipoSeleccionadoSchema],

  // Colaboradores asignados
  colaboradoresAsignados: [ColaboradorAsignadoSchema],

  // Total
  total: { type: Number, required: true, min: 0 },

  // Usuario relacionado
  usuarioId: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario' },

  // Estado de la reserva
  estado: { 
    type: String, 
    enum: ['pendiente', 'aceptada', 'en_curso', 'finalizada', 'cancelada', 'rechazada'],
    default: 'pendiente' 
  },

  // Fechas de registro
  creadoEn: { type: Date, default: Date.now },
  actualizadoEn: { type: Date, default: Date.now }
});

// Middleware para actualizar la fecha de modificación
ReservaSchema.pre('save', function(next) {
  this.actualizadoEn = Date.now();
  next();
});

module.exports = mongoose.model('Reserva', ReservaSchema);