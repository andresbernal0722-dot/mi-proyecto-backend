const mongoose = require('mongoose');

const colaboradorSchema = new mongoose.Schema({
    nombre: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    telefono: {
        type: String,
        required: true
    },
    rol: {
        type: String,
        required: true,
        enum: ['tecnico', 'supervisor', 'coordinador']
    },
    especialidad: {
        type: String,
        required: true
    },
    estado: {
        type: String,
        required: true,
        enum: ['activo', 'inactivo', 'suspendido'],
        default: 'activo'
    },
    disponibilidad: {
        type: String,
        required: true,
        enum: ['disponible', 'ocupado', 'vacaciones'],
        default: 'disponible'
    }
}, {
    timestamps: true // Esto añade automáticamente createdAt y updatedAt
});

module.exports = mongoose.model('Colaborador', colaboradorSchema);