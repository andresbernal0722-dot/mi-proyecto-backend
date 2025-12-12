const jwt = require('jsonwebtoken');

const SECRET_KEY = process.env.SECRET_KEY;

const verificarToken = async (req, res, next) => {
    try {
        const token = req.header('Authorization')?.split(' ')[1];

        if (!token) {
           // console.log('🚫 No se proporcionó token');
            return res.status(401).json({ message: 'Acceso denegado. No hay token.' });
        }

        // Verificamos y decodificamos el token
        const decoded = jwt.verify(token, SECRET_KEY);

        // Guardamos el contenido del token en req.user
        req.user = decoded;

        //console.log('✅ Token válido para usuario:', decoded.email);
        next();
    } catch (error) {
       // console.error('❌ Error en autenticación:', error.message);
        
        // Manejo específico de errores
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ 
                message: 'Token expirado. Por favor, inicia sesión nuevamente.',
                expired: true 
            });
        }
        
        if (error.name === 'JsonWebTokenError') {
            return res.status(401).json({ 
                message: 'Token inválido.',
                invalid: true 
            });
        }

        return res.status(401).json({ message: 'Error de autenticación.' });
    }
};

module.exports = verificarToken;