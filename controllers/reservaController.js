const Reserva = require('../models/Reserva');
const Evento = require('../models/Evento');
const Inventario = require('../models/Inventario');
const Colaborador = require('../models/Colaborador');
const { sendReservationEmail , sendRejectionEmail, conReservationEmail } = require('../services/emailService');
const bloqueoService = require('../services/bloqueoService');

// 🚀 Obtener todas las reservas (solo para admins con paginación)
exports.obtenerReservas = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'creadoEn';
    const order = req.query.order === 'asc' ? 1 : -1;
    const search = req.query.search || '';
    const estado = req.query.estado || '';
    const tipoEvento = req.query.tipoEvento || '';
    const fechaDesde = req.query.fechaDesde || '';
    const fechaHasta = req.query.fechaHasta || '';

    console.log('🔍 Filtros recibidos:', { fechaDesde, fechaHasta, estado, tipoEvento, search });

    let filter = {};
    if (search) {
      filter.$or = [
        { nombreCliente: { $regex: search, $options: 'i' } },
        { nombreEvento: { $regex: search, $options: 'i' } },
        { emailCliente: { $regex: search, $options: 'i' } }
      ];
    }
    if (estado) {
      filter.estado = estado;
    }
    if (tipoEvento) {
      filter.tipoEvento = tipoEvento;
    }
    
    console.log('🔍 Filter MongoDB:', JSON.stringify(filter, null, 2));

    // Obtener TODAS las reservas (sin paginación) para filtrar fechas
    let reservas = await Reserva.find(filter)
      .sort({ [sortBy]: order });

    // Aplicar filtro de fechas en JavaScript ANTES de paginar
    if (fechaDesde || fechaHasta) {
      const desde = fechaDesde ? new Date(fechaDesde + 'T00:00:00') : null;
      const hasta = fechaHasta ? new Date(fechaHasta + 'T23:59:59') : null;

      reservas = reservas.filter(r => {
        // Parsear la fecha del string (ej: "Wed Dec 09 2026 19:00:00 GMT-0500...")
        const fechaReserva = new Date(r.fechaEvento);
        
        console.log('📅 Comparando:', {
          fechaEvento: r.fechaEvento,
          fechaParsed: fechaReserva.toISOString(),
          desde: desde?.toISOString(),
          hasta: hasta?.toISOString(),
          cumple: (!desde || fechaReserva >= desde) && (!hasta || fechaReserva <= hasta)
        });
        
        if (desde && fechaReserva < desde) return false;
        if (hasta && fechaReserva > hasta) return false;
        return true;
      });

      console.log('📅 Reservas después de filtro de fecha:', reservas.length);
    }

    // Ahora aplicar paginación DESPUÉS del filtro de fechas
    const total = reservas.length;
    const totalPages = Math.ceil(total / limit);
    const skip = (page - 1) * limit;
    
    reservas = reservas.slice(skip, skip + limit);

    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      reservas,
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
    console.error('🚨 Error al obtener reservas:', error);
    res.status(500).json({ message: 'Error al obtener reservas' });
  }
};

// 🚀 Obtener reservas del usuario autenticado
exports.obtenerReservasUsuario = async (req, res) => {
  try {
    if (!req.user?.email) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'creadoEn';
    const order = req.query.order === 'asc' ? 1 : -1;
    const search = req.query.search || '';
    const estado = req.query.estado || '';

    const skip = (page - 1) * limit;

    // Filtro base: busca por email O por ID de usuario
    const baseFilter = { 
      $or: [
        { emailCliente: req.user.email },
        { usuario: req.user.id },
        { idUsuario: req.user.id }
      ]
    };

    let filter = { ...baseFilter };

    // Si hay búsqueda, combina el filtro base con la búsqueda
    if (search) {
      filter = {
        $and: [
          baseFilter,
          {
            $or: [
              { nombreEvento: { $regex: search, $options: 'i' } },
              { tipoEvento: { $regex: search, $options: 'i' } }
            ]
          }
        ]
      };
    }

    // Filtro adicional por estado
    if (estado) {
      if (filter.$and) {
        filter.$and.push({ estado });
      } else {
        filter.estado = estado;
      }
    }

    const reservas = await Reserva.find(filter)
      .sort({ [sortBy]: order })
      .skip(skip)
      .limit(limit);

    const total = await Reserva.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    res.json({
      reservas,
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
    console.error('🚨 Error al obtener reservas:', error);
    res.status(500).json({ message: 'Error interno al obtener las reservas' });
  }
};

// 🚀 Obtener una reserva por ID
exports.obtenerReservaPorId = async (req, res) => {
  try {
    const reserva = await Reserva.findById(req.params.id);
    if (!reserva) return res.status(404).json({ message: 'Reserva no encontrada' });
    res.json(reserva);
  } catch (error) {
    console.error('🚨 Error al obtener reserva:', error);
    res.status(500).json({ message: 'Error al obtener reserva' });
  }
};

// 🚀 Crear una nueva reserva POR EL CLIENTE (SIN equipos, SIN descuento)
exports.crearReserva = async (req, res) => {
  try {
    const {
      nombreEvento,
      tipoEvento,
      fechaEvento,
      horaInicio,
      horaFin,
      direccion,
      descripcionEvento,
      nombreCliente,
      emailCliente,
      telefonoCliente,
      empresaCliente
    } = req.body;

    // Validar campos requeridos
    if (!nombreEvento || !tipoEvento || !fechaEvento || !nombreCliente || !emailCliente) {
      return res.status(400).json({ message: 'Faltan campos requeridos' });
    }

    // Crear reserva SIN equipos y SIN total
    const nuevaReserva = new Reserva({
      nombreEvento,
      tipoEvento,
      fechaEvento: new Date(fechaEvento),
      horaInicio,
      horaFin,
      direccion,
      descripcionEvento,
      nombreCliente,
      emailCliente,
      telefonoCliente,
      empresaCliente,
      equiposSeleccionados: [], // Vacío, será llenado por el admin
      colaboradoresAsignados: [], // Vacío, será llenado por el admin
      total: 0, // Se calculará cuando el admin asigne equipos
      usuarioId: req.user?.id || null,
      estado: 'pendiente'
    });

    await nuevaReserva.save();

    // Enviar email de confirmación de solicitud
    try {
      await sendReservationEmail({
        nombreCliente,
        emailCliente,
        nombreEvento,
        tipoEvento,
        fechaEvento,
        horaInicio,
        horaFin,
        direccion,
        descripcionEvento,
        telefonoCliente,
        empresaCliente,
        equiposSeleccionados: [] 
      });
    } catch (emailError) {
      console.error('⚠️ Error al enviar correo, pero reserva creada:', emailError);
    }

    res.status(201).json({ 
      message: 'Solicitud de reserva enviada exitosamente. Un administrador se pondrá en contacto contigo.', 
      reserva: nuevaReserva 
    });
  } catch (error) {
    console.error('🚨 Error al crear reserva:', error);
    res.status(500).json({ message: 'Error interno al crear la reserva' });
  }
};

// ✏️ ADMIN: Editar reserva y asignar equipos/colaboradores
exports.editarReservaAdmin = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      nombreEvento,
      tipoEvento,
      fechaEvento,
      horaInicio,
      horaFin,
      direccion,
      descripcionEvento,
      nombreCliente,
      emailCliente,
      telefonoCliente,
      empresaCliente,
      equiposSeleccionados,
      colaboradoresAsignados,
      total
    } = req.body;

    // ✅ DEBUG: Ver qué está llegando
    console.log('📝 Datos recibidos para actualizar reserva:', id);
    console.log('🔧 Equipos recibidos:', JSON.stringify(equiposSeleccionados, null, 2));
    console.log('👥 Colaboradores recibidos:', JSON.stringify(colaboradoresAsignados, null, 2));

    const reserva = await Reserva.findById(id);
    if (!reserva) return res.status(404).json({ message: 'Reserva no encontrada' });

    // Solo permitir editar reservas pendientes
    if (reserva.estado !== 'pendiente') {
      return res.status(400).json({ 
        message: `No se pueden editar reservas en estado ${reserva.estado}` 
      });
    }

    // Actualizar campos básicos
    if (nombreEvento) reserva.nombreEvento = nombreEvento;
    if (tipoEvento) reserva.tipoEvento = tipoEvento;
    if (fechaEvento) reserva.fechaEvento = new Date(fechaEvento);
    if (horaInicio) reserva.horaInicio = horaInicio;
    if (horaFin) reserva.horaFin = horaFin;
    if (direccion) reserva.direccion = direccion;
    if (descripcionEvento) reserva.descripcionEvento = descripcionEvento;
    if (nombreCliente) reserva.nombreCliente = nombreCliente;
    if (emailCliente) reserva.emailCliente = emailCliente;
    if (telefonoCliente) reserva.telefonoCliente = telefonoCliente;
    if (empresaCliente) reserva.empresaCliente = empresaCliente;
    if (total !== undefined) reserva.total = total;

    // Asignar equipos si se proporcionan
    if (equiposSeleccionados && equiposSeleccionados.length > 0) {
      reserva.equiposSeleccionados = equiposSeleccionados;
    }

    // Asignar colaboradores si se proporcionan
    if (colaboradoresAsignados && colaboradoresAsignados.length > 0) {
      reserva.colaboradoresAsignados = colaboradoresAsignados;
    }

    await reserva.save();

    // ✅ DEBUG: Ver qué se guardó
    console.log('💾 Reserva guardada exitosamente');
    console.log('🔧 Equipos guardados:', JSON.stringify(reserva.equiposSeleccionados, null, 2));
    console.log('👥 Colaboradores guardados:', JSON.stringify(reserva.colaboradoresAsignados, null, 2));

    res.status(200).json({ 
      message: 'Reserva actualizada exitosamente', 
      reserva 
    });
  } catch (error) {
    console.error('🚨 Error al actualizar reserva:', error);
    res.status(500).json({ message: 'Error interno al actualizar la reserva' });
  }
};

// ✅ ADMIN: Aceptar reserva (crear bloqueos)
exports.aceptarReserva = async (req, res) => {
  try {
    const { id } = req.params;
    const reserva = await Reserva.findById(id);

    if (!reserva) return res.status(404).json({ message: 'Reserva no encontrada' });

    console.log('📋 Reserva a aceptar:', reserva.nombreEvento);
    console.log('📦 Equipos en la reserva:', JSON.stringify(reserva.equiposSeleccionados, null, 2));
    console.log('📅 Fecha del evento:', reserva.fechaEvento);

    if (reserva.estado !== 'pendiente') {
      return res.status(400).json({ 
        message: `La reserva ya está en estado ${reserva.estado}` 
      });
    }

    // Validar que tenga equipos asignados
    if (!reserva.equiposSeleccionados || reserva.equiposSeleccionados.length === 0) {
      return res.status(400).json({ 
        message: 'Debe asignar equipos antes de aceptar la reserva' 
      });
    }

    // Verificar disponibilidad de equipos
    const verificacionEquipos = await bloqueoService.verificarDisponibilidadEquipos(
      reserva.equiposSeleccionados.map(e => ({
        codigo: e.codigo,
        categoriaId: e.categoriaId,
        cantidad: e.cantidad,
        nombre: e.nombre
      })),
      reserva.fechaEvento
    );

    console.log('🔍 Resultado verificación:', verificacionEquipos);

    if (!verificacionEquipos.disponible) {
      return res.status(400).json({ 
        message: 'Equipos no disponibles para la fecha seleccionada',
        errores: verificacionEquipos.errores 
      });
    }

    // Verificar disponibilidad de colaboradores si hay asignados
    if (reserva.colaboradoresAsignados && reserva.colaboradoresAsignados.length > 0) {
      const verificacionColaboradores = await bloqueoService.verificarDisponibilidadColaboradores(
        reserva.colaboradoresAsignados.map(c => c.colaboradorId),
        reserva.fechaEvento
      );

      if (!verificacionColaboradores.disponible) {
        return res.status(400).json({ 
          message: 'Algunos colaboradores no están disponibles',
          errores: verificacionColaboradores.errores 
        });
      }
    }

    // Crear bloqueos de equipos
    await bloqueoService.crearBloqueosEquipos(
      id,
      reserva.equiposSeleccionados,
      reserva.fechaEvento
    );

    // Crear bloqueos de colaboradores si hay
    if (reserva.colaboradoresAsignados && reserva.colaboradoresAsignados.length > 0) {
      await bloqueoService.crearBloqueosColaboradores(
        id,
        reserva.colaboradoresAsignados,
        reserva.fechaEvento
      );
    }

    // Cambiar estado a "aceptada"
    reserva.estado = 'aceptada';
    await reserva.save();

    // Enviar correo de confirmación
    try {
      await conReservationEmail({
        nombreCliente: reserva.nombreCliente,
        emailCliente: reserva.emailCliente,
        nombreEvento: reserva.nombreEvento,
        tipoEvento: reserva.tipoEvento,
        fechaEvento: reserva.fechaEvento,
        horaInicio: reserva.horaInicio,
        horaFin: reserva.horaFin,
        direccion: reserva.direccion,
        descripcionEvento: reserva.descripcionEvento,
        telefonoCliente: reserva.telefonoCliente,
        empresaCliente: reserva.empresaCliente,
        equiposSeleccionados: reserva.equiposSeleccionados,
        total: reserva.total
      });
    } catch (emailError) {
      console.error('⚠️ Error al enviar correo de confirmación:', emailError);
    }

    res.status(200).json({ 
      message: 'Reserva aceptada exitosamente. Bloqueos creados.', 
      reserva 
    });
  } catch (error) {
    console.error('🚨 Error al aceptar reserva:', error);
    res.status(500).json({ message: 'Error al aceptar reserva' });
  }
};

// 🚀 ADMIN: Cambiar estado a "en_curso" (descontar inventario)
exports.iniciarEvento = async (req, res) => {
  try {
    const { id } = req.params;
    const reserva = await Reserva.findById(id);

    if (!reserva) return res.status(404).json({ message: 'Reserva no encontrada' });

    if (reserva.estado !== 'aceptada') {
      return res.status(400).json({ 
        message: `Solo se pueden iniciar reservas aceptadas. Estado actual: ${reserva.estado}` 
      });
    }

    // Descontar del inventario
    await bloqueoService.descontarInventario(id);

    // Cambiar estado
    reserva.estado = 'en_curso';
    await reserva.save();

    res.status(200).json({ 
      message: 'Evento iniciado. Inventario descontado.', 
      reserva 
    });
  } catch (error) {
    console.error('🚨 Error al iniciar evento:', error);
    res.status(500).json({ message: 'Error al iniciar evento' });
  }
};

// ✅ ADMIN: Finalizar evento (devolver inventario + mover a Eventos)
exports.finalizarEvento = async (req, res) => {
  try {
    const { id } = req.params;
    const reserva = await Reserva.findById(id);

    if (!reserva) return res.status(404).json({ message: 'Reserva no encontrada' });

    if (reserva.estado !== 'en_curso') {
      return res.status(400).json({ 
        message: `Solo se pueden finalizar eventos en curso. Estado actual: ${reserva.estado}` 
      });
    }

    // Devolver al inventario
    await bloqueoService.devolverInventario(id);

    // Cambiar estado
    reserva.estado = 'finalizada';
    await reserva.save();

    // Crear registro en Eventos (historial)
    const evento = new Evento({
      nombreEvento: reserva.nombreEvento,
      tipoEvento: reserva.tipoEvento,
      fechaEvento: reserva.fechaEvento,
      horaInicio: reserva.horaInicio,
      horaFin: reserva.horaFin,
      direccion: reserva.direccion,
      descripcionEvento: reserva.descripcionEvento,
      nombreCliente: reserva.nombreCliente,
      emailCliente: reserva.emailCliente,
      telefonoCliente: reserva.telefonoCliente,
      empresaCliente: reserva.empresaCliente,
      equiposSeleccionados: reserva.equiposSeleccionados.map(e => ({
        nombre: e.nombre,
        cantidad: e.cantidad
      })),
      estado: 'confirmada',
      total: reserva.total,
      usuarioId: reserva.usuarioId
    });

    await evento.save();

    res.status(200).json({ 
      message: 'Evento finalizado. Inventario devuelto y evento registrado en historial.', 
      reserva,
      evento 
    });
  } catch (error) {
    console.error('🚨 Error al finalizar evento:', error);
    res.status(500).json({ message: 'Error al finalizar evento' });
  }
};

// 🚫 ADMIN: Rechazar una reserva (liberar bloqueos si existen)
exports.rechazarReserva = async (req, res) => {
  try {
    const reserva = await Reserva.findById(req.params.id);
    if (!reserva) return res.status(404).json({ message: 'Reserva no encontrada' });

    if (['rechazada', 'cancelada', 'en_curso', 'finalizada'].includes(reserva.estado)) {
      return res.status(400).json({ 
        message: `La reserva ya está en estado ${reserva.estado}` 
      });
    }

    // Si está aceptada, liberar bloqueos
    if (reserva.estado === 'aceptada') {
      await bloqueoService.liberarBloqueos(req.params.id);
    }

    reserva.estado = 'rechazada';
    await reserva.save();

    // Enviar correo de rechazo
    try {
      await sendRejectionEmail({
        nombreCliente: reserva.nombreCliente,
        emailCliente: reserva.emailCliente,
        nombreEvento: reserva.nombreEvento,
        tipoEvento: reserva.tipoEvento,
        fechaEvento: reserva.fechaEvento
      });
    } catch (emailError) {
      console.error('⚠️ Error al enviar correo de rechazo:', emailError);
    }

    res.status(200).json({ 
      message: 'Reserva rechazada exitosamente. Bloqueos liberados.', 
      reserva 
    });
  } catch (error) {
    console.error('🚨 Error al rechazar reserva:', error);
    res.status(500).json({ message: 'Error al rechazar reserva' });
  }
};

// 🚫 USUARIO: Cancelar una reserva (solo si está pendiente)
exports.cancelarReservaUsuario = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.user?.email) {
      return res.status(401).json({ message: 'Usuario no autenticado' });
    }

    const reserva = await Reserva.findById(id);
    if (!reserva) return res.status(404).json({ message: 'Reserva no encontrada' });

    if (reserva.emailCliente !== req.user.email) {
      return res.status(403).json({ message: 'No tienes permiso para cancelar esta reserva' });
    }

    if (reserva.estado !== 'pendiente') {
      return res.status(400).json({ 
        message: 'Solo se pueden cancelar reservas pendientes' 
      });
    }

    reserva.estado = 'cancelada';
    await reserva.save();

    res.status(200).json({ 
      message: 'Reserva cancelada exitosamente.', 
      reserva 
    });
  } catch (error) {
    console.error('❌ Error al cancelar la reserva:', error);
    res.status(500).json({ message: 'Error interno al cancelar la reserva' });
  }
};

// ❌ ADMIN: Eliminar una reserva
exports.eliminarReserva = async (req, res) => {
  try {
    const reserva = await Reserva.findById(req.params.id);
    if (!reserva) return res.status(404).json({ message: 'Reserva no encontrada' });

    // Liberar bloqueos si existen
    if (['aceptada', 'en_curso'].includes(reserva.estado)) {
      await bloqueoService.liberarBloqueos(req.params.id);
      
      // Si está en curso, devolver inventario
      if (reserva.estado === 'en_curso') {
        await bloqueoService.devolverInventario(req.params.id);
      }
    }

    await Reserva.findByIdAndDelete(req.params.id);
    res.json({ message: 'Reserva eliminada exitosamente. Bloqueos liberados.' });
  } catch (error) {
    console.error('🚨 Error al eliminar reserva:', error);
    res.status(500).json({ message: 'Error al eliminar reserva' });
  }
};

// 📊 Obtener estadísticas de reservas
exports.obtenerEstadisticas = async (req, res) => {
  try {
    const totalReservas = await Reserva.countDocuments();
    const reservasPendientes = await Reserva.countDocuments({ estado: 'pendiente' });
    const reservasAceptadas = await Reserva.countDocuments({ estado: 'aceptada' });
    const reservasEnCurso = await Reserva.countDocuments({ estado: 'en_curso' });
    const reservasFinalizadas = await Reserva.countDocuments({ estado: 'finalizada' });
    const reservasCanceladas = await Reserva.countDocuments({ estado: 'cancelada' });
    const reservasRechazadas = await Reserva.countDocuments({ estado: 'rechazada' });

    const ingresoTotal = await Reserva.aggregate([
      { $match: { estado: { $in: ['aceptada', 'en_curso', 'finalizada'] } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);

    res.json({
      totalReservas,
      reservasPendientes,
      reservasAceptadas,
      reservasEnCurso,
      reservasFinalizadas,
      reservasCanceladas,
      reservasRechazadas,
      ingresoTotal: ingresoTotal[0]?.total || 0
    });
  } catch (error) {
    console.error('🚨 Error al obtener estadísticas:', error);
    res.status(500).json({ message: 'Error al obtener estadísticas' });
  }
};

// 🔍 ADMIN: Verificar disponibilidad de equipos para una fecha
exports.verificarDisponibilidad = async (req, res) => {
  try {
    const { fechaEvento, equipos, colaboradores } = req.body;

    if (!fechaEvento) {
      return res.status(400).json({ message: 'Se requiere la fecha del evento' });
    }

    const resultados = {
      equipos: { disponible: true, errores: [] },
      colaboradores: { disponible: true, errores: [] }
    };

    // Verificar equipos si se proporcionan
    if (equipos && equipos.length > 0) {
      resultados.equipos = await bloqueoService.verificarDisponibilidadEquipos(
        equipos,
        fechaEvento
      );
    }

    // Verificar colaboradores si se proporcionan
    if (colaboradores && colaboradores.length > 0) {
      resultados.colaboradores = await bloqueoService.verificarDisponibilidadColaboradores(
        colaboradores,
        fechaEvento
      );
    }

    res.json(resultados);
  } catch (error) {
    console.error('🚨 Error al verificar disponibilidad:', error);
    res.status(500).json({ message: 'Error al verificar disponibilidad' });
  }
};

// 📊 ADMIN: Obtener equipos disponibles para una fecha
exports.obtenerEquiposDisponibles = async (req, res) => {
  try {
    const { fechaEvento } = req.query;

    if (!fechaEvento) {
      return res.status(400).json({ message: 'Se requiere la fecha del evento' });
    }

    const equipos = await bloqueoService.obtenerDisponibilidadEquipos(fechaEvento);
    res.json(equipos);
  } catch (error) {
    console.error('🚨 Error al obtener equipos disponibles:', error);
    res.status(500).json({ message: 'Error al obtener equipos disponibles' });
  }
};

// 📊 ADMIN: Obtener colaboradores disponibles para una fecha
exports.obtenerColaboradoresDisponibles = async (req, res) => {
  try {
    const { fechaEvento } = req.query;

    if (!fechaEvento) {
      return res.status(400).json({ message: 'Se requiere la fecha del evento' });
    }

    const colaboradores = await bloqueoService.obtenerColaboradoresDisponibles(fechaEvento);
    res.json(colaboradores);
  } catch (error) {
    console.error('🚨 Error al obtener colaboradores disponibles:', error);
    res.status(500).json({ message: 'Error al obtener colaboradores disponibles' });
  }
};