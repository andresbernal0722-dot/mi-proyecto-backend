const mongoose = require('mongoose');

const proveedorSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true
  },
  emailContacto: {
    type: String,
    required: true,
    unique: true
  },
  telefono: {
    type: String,
    required: true
  },
  direccion: {
    type: String,
    required: false
  },
  tipo: {
    type: String,
    enum: ['local', 'internacional'],
    default: 'local'
  },
  productos: {
    type: [String],
    default: []
  },
  estado: {
    type: String,
    enum: ['activo', 'inactivo'],
    default: 'activo'
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Proveedor', proveedorSchema);
