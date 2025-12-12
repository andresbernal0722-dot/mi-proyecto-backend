const jwt = require('jsonwebtoken');
const bcrypt = require('bcrypt');
const Usuario = require('../models/Usuario');

exports.login = async (req, res) => {
    const { correo, contraseña } = req.body;

    try {
        const usuario = await Usuario.findOne({ correo });

        if (!usuario) {
            return res.status(401).json({ message: 'Correo o contraseña incorrectos' });
        }

        const esValida = await bcrypt.compare(contraseña, usuario.contraseña);

        if (!esValida) {
            return res.status(401).json({ message: 'Correo o contraseña incorrectos' });
        }

        // 🚨 **FORZAR que el token tenga correo**
        if (!usuario.correo) {
            console.error("🚨 ERROR: Usuario sin correo en BD.");
            return res.status(500).json({ message: 'Error interno: falta correo en BD' });
        }

        const tokenPayload = {
            id: usuario._id.toString(),
            nombre: usuario.nombre,
            correo: usuario.correo // 🔥 FORZAR que el token incluya el correo
        };

        const token = jwt.sign(tokenPayload, process.env.SECRET_KEY, { expiresIn: '24h' });

        console.log("🔹 Token generado correctamente:", tokenPayload); // ✅ Verificar en consola

        res.json({ token, nombre: usuario.nombre, correo: usuario.correo });
    } catch (error) {
        console.error('Error en login:', error);
        res.status(500).json({ message: 'Error en el servidor' });
    }
};
