const Contacto = require('../models/Contacto');
const { sendPQRSEmail, sendPQRResponseEmail } = require('../services/emailService');

// Obtener todos los contactos (con paginación)
exports.obtenerContactos = async (req, res) => {
  try {
    // Si se pasa ?email=cliente@example.com, filtrar por email
    const { email } = req.query;
    
    // Obtener parámetros de paginación de la query
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'fecha';
    const order = req.query.order === 'asc' ? 1 : -1;
    const search = req.query.search || '';
    const tipoPQRS = req.query.tipoPQRS || '';
    const respondido = req.query.respondido || '';

    // Calcular skip
    const skip = (page - 1) * limit;

    // Construir filtro de búsqueda
    let filter = {};
    if (email) {
      filter.email = email;
    }
    if (search) {
      filter.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { mensaje: { $regex: search, $options: 'i' } }
      ];
    }
    if (tipoPQRS) {
      filter.tipoPQRS = tipoPQRS;
    }
    if (respondido) {
      filter.respondido = respondido === 'true';
    }

    // Obtener contactos con paginación
    const contactos = await Contacto.find(filter)
      .sort({ [sortBy]: order })
      .skip(skip)
      .limit(limit);

    // Contar total de contactos
    const total = await Contacto.countDocuments(filter);

    // Calcular información de paginación
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      contactos,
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
    console.error('Error al obtener contactos:', error);
    res.status(500).json({ message: 'Error al obtener contactos' });
  }
};

// Responder una PQRS (admin)
exports.responderContacto = async (req, res) => {
  try {
    const { id } = req.params;
    const { respuesta, administrador } = req.body;

    if (!respuesta) {
      return res.status(400).json({ success: false, message: 'La respuesta es obligatoria.' });
    }

    const contacto = await Contacto.findById(id);
    if (!contacto) return res.status(404).json({ success: false, message: 'Contacto no encontrado' });

    contacto.respuesta = respuesta;
    contacto.respondido = true;
    contacto.fechaRespuesta = new Date();
    contacto.linkEncuesta = 'https://forms.gle/bXVvsnVob3XVDuiJ6';
    // opcionalmente guardar quién respondió
    if (administrador) contacto.administrador = administrador;

    await contacto.save();

    // Enviar correo al usuario con la respuesta
    try {
      await sendPQRResponseEmail(
        contacto.email, 
        contacto.nombre, 
        contacto.tipoPQRS, 
        respuesta,
        'https://forms.gle/bXVvsnVob3XVDuiJ6'
      );
      console.log('✅ Correo de respuesta enviado a:', contacto.email);
    } catch (emailErr) {
      console.error('⚠️ Error al enviar correo de respuesta:', emailErr);
      // no devolvemos error si el correo falla; la respuesta quedó guardada
    }

    res.json({ success: true, message: 'Respuesta guardada y enviada al usuario.', data: contacto });
  } catch (error) {
    console.error('Error respondiendo contacto:', error);
    res.status(500).json({ success: false, message: 'Error al responder la PQRS.' });
  }
};

// Obtener un contacto por ID
exports.obtenerContactoPorId = async (req, res) => {
  try {
    const contacto = await Contacto.findById(req.params.id);
    if (!contacto) return res.status(404).json({ message: 'Contacto no encontrado' });

    res.json(contacto);
  } catch (error) {
    console.error('Error al obtener contacto:', error);
    res.status(500).json({ message: 'Error al obtener contacto' });
  }
};

// Crear un nuevo PQRS
exports.crearContacto = async (req, res) => {
  const {
    nombre,
    email,
    telefono,
    empresa,
    tipoPQRS,
    mensaje
  } = req.body;

  // Validación de campos obligatorios
  if (!nombre || !email || !mensaje) {
    return res.status(400).json({ 
      success: false,
      message: 'Los campos nombre, email y mensaje son obligatorios.' 
    });
  }

  // Validación del formato de email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return res.status(400).json({ 
      success: false,
      message: 'El formato del email no es válido.' 
    });
  }

  // Validación del tipo de PQRS
  const tiposValidos = ['peticion', 'queja', 'reclamo', 'sugerencia'];
  if (tipoPQRS && !tiposValidos.includes(tipoPQRS)) {
    return res.status(400).json({ 
      success: false,
      message: 'Tipo de PQRS no válido. Debe ser: peticion, queja, reclamo o sugerencia.' 
    });
  }

  const newContacto = new Contacto({
    nombre,
    email,
    telefono,
    empresa,
    tipoPQRS: tipoPQRS || 'peticion', // valor por defecto
    mensaje
  });

  try {
    // Guardar en la base de datos
    const contactoGuardado = await newContacto.save();
   // console.log('✅ PQRS guardado en la base de datos:', contactoGuardado._id);
    
    // Enviar correo de confirmación al usuario
    try {
      await sendPQRSEmail(email, nombre, contactoGuardado.tipoPQRS, mensaje);
      console.log('✅ Correo de confirmación enviado a:', email);
    } catch (emailError) {
      console.error('⚠️ Error al enviar correo (el PQRS se guardó correctamente):', emailError);
      // No lanzamos error aquí para que el PQRS se guarde aunque falle el correo
    }

    // Respuesta exitosa
    res.status(201).json({ 
      success: true,
      message: 'PQRS recibido y almacenado correctamente. Recibirás un correo de confirmación.',
      data: {
        id: contactoGuardado._id,
        tipoPQRS: contactoGuardado.tipoPQRS,
        fecha: contactoGuardado.fecha,
        emailEnviado: true
      }
    });

  } catch (error) {
    console.error('❌ Error al guardar PQRS:', error);
    
    res.status(500).json({ 
      success: false,
      message: 'Error al procesar el PQRS. Por favor intenta nuevamente.',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
};

// Eliminar un contacto
exports.eliminarContacto = async (req, res) => {
  try {
    const contactoEliminado = await Contacto.findByIdAndDelete(req.params.id);
    if (!contactoEliminado) return res.status(404).json({ message: 'Contacto no encontrado' });

    res.json({ message: 'Contacto eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar contacto:', error);
    res.status(500).json({ message: 'Error al eliminar contacto' });
  }
};

// Calificar la respuesta de una PQRS (cliente)
exports.calificarRespuesta = async (req, res) => {
  try {
    const { id } = req.params;
    const { calificacion, comentarioCalificacion } = req.body;

    console.log('📥 Petición de calificación recibida');
    console.log('ID del contacto:', id);
    console.log('Calificación:', calificacion);
    console.log('Comentario:', comentarioCalificacion);

    // Validar que la calificación esté entre 1 y 5
    if (!calificacion || calificacion < 1 || calificacion > 5) {
      console.log('❌ Calificación inválida:', calificacion);
      return res.status(400).json({ 
        success: false, 
        message: 'La calificación debe ser un número entre 1 y 5.' 
      });
    }

    const contacto = await Contacto.findById(id);
    if (!contacto) {
      console.log('❌ Contacto no encontrado con ID:', id);
      return res.status(404).json({ 
        success: false, 
        message: 'Contacto no encontrado' 
      });
    }

    console.log('✅ Contacto encontrado:', contacto._id);

    // Verificar que la PQRS haya sido respondida
    if (!contacto.respondido) {
      console.log('❌ PQRS no ha sido respondida');
      return res.status(400).json({ 
        success: false, 
        message: 'No puedes calificar una respuesta que aún no ha sido respondida.' 
      });
    }

    // Guardar la calificación
    contacto.calificacion = parseInt(calificacion);
    contacto.comentarioCalificacion = comentarioCalificacion || '';
    contacto.fechaCalificacion = new Date();

    await contacto.save();

    console.log('✅ Calificación guardada exitosamente');

    res.json({ 
      success: true, 
      message: 'Calificación guardada exitosamente.', 
      data: {
        _id: contacto._id,
        calificacion: contacto.calificacion,
        comentarioCalificacion: contacto.comentarioCalificacion,
        fechaCalificacion: contacto.fechaCalificacion
      }
    });
  } catch (error) {
    console.error('❌ Error al calificar respuesta:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Error al guardar la calificación.' 
    });
  }
};

