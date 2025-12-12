const express = require('express');
const {
    registrarUsuario,
    login,
    obtenerUsuarios,
    cambiarEstadoUsuario,  
    solicitarRestablecimiento,
    verificarTokenRestablecimiento,
    restablecerContraseña,
    actualizarPerfil,                 
    actualizarContraseñaDesdePerfil,
    actualizarUsuario
} = require('../controllers/usuarioController');

const router = express.Router();

router.get('/', obtenerUsuarios);
router.post('/register', registrarUsuario);
router.post('/login', login);


router.put('/perfil', actualizarPerfil);
router.put('/perfil/password', actualizarContraseñaDesdePerfil);

router.put('/:id/estado', cambiarEstadoUsuario); 
router.put('/:id', actualizarUsuario); 
// Rutas de recuperación de contraseña
router.post('/restablecer', solicitarRestablecimiento);
router.get('/restablecer/:token', verificarTokenRestablecimiento);
router.post('/restablecer/:token', restablecerContraseña);

module.exports = router;
