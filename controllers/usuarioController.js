const Usuario = require('../models/Usuario');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { sendRegistrationEmail, sendResetEmail } = require('../services/emailService');

const SECRET_KEY = process.env.SECRET_KEY;

// ==============================
// Registro de Usuario
// ==============================
exports.registrarUsuario = async (req, res) => {
  try {
    const { firstName, lastName, email, phone, password } = req.body;

    // Validar si ya existe el usuario
    const userExists = await Usuario.findOne({ email });
    if (userExists) {
      return res.status(400).json({ message: 'El correo ya está registrado' });
    }

    // Determinar el rol por dominio
    let rol = 'cliente';
    if (email.endsWith('@sounologistic.com')) {
      rol = 'admin';
    }

    // Encriptar contraseña
    const hashedPassword = await bcrypt.hash(password, 10);

    // Crear nuevo usuario con los campos adicionales
    const newUser = new Usuario({
      firstName,
      lastName,
      email,
      phone,
      password: hashedPassword,
      rol,
      estado: 'Activo',      // ✅ CAMBIADO: Ahora es string
      failedAttempts: 0,
      resetToken: null
    });

    await newUser.save();

    // ✅ Enviar correo de confirmación de registro
    await sendRegistrationEmail(
      newUser.email,
      `${newUser.firstName} ${newUser.lastName}`
    );

    // Crear token JWT
    const token = jwt.sign(
      { 
        id: newUser._id, 
        nombre: `${newUser.firstName} ${newUser.lastName}`, 
        rol: newUser.rol 
      }, 
      SECRET_KEY
    );

    res.status(201).json({
      message: 'Usuario registrado exitosamente. Se ha enviado un correo de confirmación.',
      token,
      usuario: {
        id: newUser._id,
        nombre: `${newUser.firstName} ${newUser.lastName}`,
        email: newUser.email,
        rol: newUser.rol,
        estado: newUser.estado,
        failedAttempts: newUser.failedAttempts,
        resetToken: newUser.resetToken
      },
    });
  } catch (error) {
    console.error('Error al registrar usuario:', error);
    res.status(500).json({ message: 'Error del servidor' });
  }
};

// ==============================
// Login Controller
// ==============================
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validar que existan email y password
    if (!email || !password) {
      return res.status(400).json({ message: 'Email y contraseña son obligatorios.' });
    }

    // Buscar usuario en la base de datos
    const user = await Usuario.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Correo o contraseña incorrectos.' });
    }

    // ✅ CAMBIADO: Verificar si la cuenta está bloqueada o inactiva
    if (user.estado === 'Inactivo' || user.estado === 'Oculto') {
      return res.status(403).json({
        message: 'Tu cuenta está bloqueada. Restablece la contraseña para volver a ingresar.'
      });
    }

    // Comparar contraseña hasheada
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      user.failedAttempts += 1;

      // Si llega a 3 intentos, bloqueamos la cuenta
      if (user.failedAttempts >= 3) {
        user.estado = 'Inactivo'; // ✅ CAMBIADO: Ahora es string
        await user.save();
        return res.status(403).json({
          message: 'Has superado los 3 intentos. Tu cuenta ha sido bloqueada. Restablece la contraseña para volver a ingresar.'
        });
      }

      await user.save(); // Guardamos el incremento
      return res.status(400).json({
        message: `Correo o contraseña incorrectos. Intento ${user.failedAttempts} de 3.`
      });
    }

    // Si la contraseña es correcta, reiniciar intentos fallidos
    user.failedAttempts = 0;
    await user.save();

    // Crear payload para el token
    const payload = {
      id: user._id,
      nombre: user.firstName,
      apellido: user.lastName,
      email: user.email,
      telefono: user.phone || '',
      rol: user.rol
    };

    // Firmar token con expiración de 1 hora
    const token = jwt.sign(payload, SECRET_KEY, { expiresIn: '1h' });

    // Determinar ruta de redirección según el rol
    let redirectTo = '/';
    if (user.email.endsWith('@sounologistic.com') || user.rol === 'admin') {
      redirectTo = '/admin';
    }

    // Respuesta final
    return res.json({
      message: 'Login exitoso',
      token,
      redirectTo,
      user: {
        nombre: `${user.firstName} ${user.lastName}`,
        email: user.email,
        rol: user.rol
      }
    });
  } catch (error) {
    console.error('Error en login:', error);
    return res.status(500).json({ message: 'Error del servidor. Intenta más tarde.' });
  }
};

// ==============================
// Obtener todos los usuarios (con paginación)
// ==============================
exports.obtenerUsuarios = async (req, res) => {
  try {
    // Obtener parámetros de paginación de la query
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;
    const search = req.query.search || '';
    const rol = req.query.rol || '';
    const estado = req.query.estado || '';
    const estadoNot = req.query.estadoNot || ''; // NUEVO parámetro

    // Calcular skip
    const skip = (page - 1) * limit;

    // Construir filtro de búsqueda
    let filter = {};
    
    // Filtro de búsqueda por texto
    if (search) {
      filter.$or = [
        { firstName: { $regex: search, $options: 'i' } },
        { lastName: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    // Filtro por rol
    if (rol && rol !== 'Todos los roles') {
      filter.rol = rol;
    }

    // Filtro por estado
    if (estado && estado !== 'Todos los estados') {
      filter.estado = estado;
    }

    // NUEVO: Filtro para excluir un estado específico
    if (estadoNot) {
      filter.estado = { $ne: estadoNot };
    }

    // Obtener usuarios con paginación
    const usuarios = await Usuario.find(filter)
      .select('firstName lastName email estado rol createdAt')
      .sort({ [sortBy]: order })
      .skip(skip)
      .limit(limit);

    // Contar total de usuarios
    const total = await Usuario.countDocuments(filter);

    // Calcular información de paginación
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      data: usuarios, // Cambié "usuarios" a "data" para que coincida con tu frontend
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage,
        hasPrevPage,
        nextPage: hasNextPage ? page + 1 : null,
        prevPage: hasPrevPage ? page - 1 : null
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Error al obtener los usuarios' });
  }
};
// ==============================
// Solicitar Restablecimiento
// ==============================
exports.solicitarRestablecimiento = async (req, res) => {
  try {
    const { email } = req.body;

    // Verificar si el usuario existe
    const user = await Usuario.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    // Generar token de restablecimiento con expiración
    const token = jwt.sign({ id: user._id }, SECRET_KEY, { expiresIn: '1h' });
    const resetLink = `http://localhost:3000/cambio/${token}`;

    // Guardar el token temporal en la base de datos
    user.resetToken = token;
    await user.save();

    // Enviar correo de restablecimiento
    await sendResetEmail(
      user.email,
      `${user.firstName} ${user.lastName}`, // 👈 Nombre completo
      resetLink
    );

    res.json({
      message: 'Se ha enviado un enlace para restablecer tu contraseña. Revisa tu correo electrónico.',
    });
  } catch (error) {
    console.error('❌ Error al solicitar restablecimiento:', error);
    res.status(500).json({ message: 'Error al enviar el correo de restablecimiento.' });
  }
};


// =============================
// Verificar Token de Restablecimiento
// ==============================
exports.verificarTokenRestablecimiento = (req, res) => {
  const token = req.params.token;
  try {
    const decoded = jwt.verify(token, SECRET_KEY);
    res.status(200).json({ message: 'Token válido', userId: decoded.id });
  } catch (err) {
    return res.status(401).json({ message: 'Token inválido o expirado.' });
  }
};

// ==============================
// Restablecer Contraseña
// ==============================
exports.restablecerContraseña = async (req, res) => {
  const token = req.params.token;
  const { nuevaContraseña } = req.body;

  try {
    // Verifica el token
    const decoded = jwt.verify(token, SECRET_KEY);

    // Busca al usuario
    const user = await Usuario.findById(decoded.id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado.' });
    }

    // Hashea la nueva contraseña
    const hashedPassword = await bcrypt.hash(nuevaContraseña, 10);
    user.password = hashedPassword;

    // Reinicia el contador de intentos fallidos
    user.failedAttempts = 0;

    // Activa la cuenta si estaba bloqueada
    user.estado = true;

    // Limpia el token de restablecimiento
    user.resetToken = null;

    // Guarda los cambios
    await user.save();

    res.status(200).json({ message: 'Contraseña actualizada y cuenta activada exitosamente.' });
  } catch (err) {
    console.error('Error al restablecer contraseña:', err);
    return res.status(401).json({ message: 'Token inválido o expirado.' });
  }
};

// ==============================
// Cambiar Estado del Usuario
// ==============================
exports.cambiarEstadoUsuario = async (req, res) => {
  const { id } = req.params;
  const { estado } = req.body;

  try {
    // Validar que el estado sea uno de los permitidos
    const estadosPermitidos = ['Activo', 'Inactivo', 'Oculto'];
    if (!estadosPermitidos.includes(estado)) {
      return res.status(400).json({ 
        message: 'Estado inválido. Debe ser: Activo, Inactivo u Oculto' 
      });
    }

    const usuario = await Usuario.findByIdAndUpdate(
      id, 
      { estado }, 
      { new: true, runValidators: true }
    );

    if (!usuario) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    return res.status(200).json({ usuario });
  } catch (error) {
    console.error('Error al cambiar el estado del usuario:', error);
    return res.status(500).json({ message: 'Error al cambiar el estado del usuario', error: error.message });
  }
};


// ==============================
// Actualizar datos del perfil
// ==============================
exports.actualizarPerfil = async (req, res) => {
  const { id, firstName, lastName, email, phone } = req.body;
  const userId = id || _id;   
  
  try {
    const user = await Usuario.findById(id);

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    if (email !== user.email) {
      const emailExistente = await Usuario.findOne({ email });
      if (emailExistente) {
        return res.status(400).json({ message: 'El nuevo correo ya está en uso' });
      }
    }

    user.firstName = firstName || user.firstName;
    user.lastName = lastName || user.lastName;
    user.email = email || user.email;
    user.phone = phone || user.phone;

    await user.save();

    return res.status(200).json({
      message: 'Perfil actualizado correctamente',
      user: {
        id: user._id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phone: user.phone,
        rol: user.rol
      }
    });
  } catch (error) {
    console.error('Error al actualizar perfil:', error);
    return res.status(500).json({ message: 'Error del servidor' });
  }
};


// ==============================
// Cambiar contraseña desde el perfil
// ==============================
exports.actualizarContraseñaDesdePerfil = async (req, res) => {
  const { id, currentPassword, newPassword } = req.body;

  try {
    const user = await Usuario.findById(id);
    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: 'La contraseña actual no es correcta' });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;

    await user.save();

    return res.status(200).json({ message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    console.error('Error al cambiar contraseña:', error);
    return res.status(500).json({ message: 'Error del servidor' });
  }
};

// ==============================
// Actualizar usuario (solo admin)
// ==============================
exports.actualizarUsuario = async (req, res) => {
  const { id } = req.params;

  try {
    const user = await Usuario.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!user) {
      return res.status(404).json({ message: 'Usuario no encontrado' });
    }

    res.json({
      message: 'Usuario actualizado correctamente (admin)',
      user,
    });
  } catch (error) {
    console.error('Error al actualizar usuario:', error);
    res.status(500).json({ message: 'Error del servidor' });
  }
};
