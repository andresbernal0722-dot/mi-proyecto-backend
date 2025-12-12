const mongoose = require('mongoose');

const equipoSchema = new mongoose.Schema({
  codigo: { 
    type: String, 
    required: true
  },
  nombre: { type: String, required: true },
  precio: { type: Number, required: true },
  descripcion: String,
  stock: { type: Number, default: 0 },
  stockMinimo: { type: Number, default: 1 },
  estado: { 
    type: String, 
    enum: ['Activo', 'No disponible', 'En mantenimiento'], 
    default: 'Activo' 
  }
}, { _id: true });

const inventarioSchema = new mongoose.Schema({
  categoria: { type: String, required: false },
  descripcion: String,
  equipos: [equipoSchema]
}, { 
  timestamps: true,
  collection: 'inventario' // ✅ Forzar nombre singular
});

module.exports = mongoose.model('Inventario', inventarioSchema);