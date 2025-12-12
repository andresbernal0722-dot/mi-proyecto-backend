const Colaborador = require('../models/Colaborador');

/**
 * Obtener todos los colaboradores (con paginación)
 * Respuesta: { colaboradores: [...], pagination: {...} }
 */
exports.obtenerColaboradores = async (req, res) => {
  try {
    // Obtener parámetros de paginación de la query
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;
    const search = req.query.search || '';
    const estado = req.query.estado || '';
    const rol = req.query.rol || '';
    const disponibilidad = req.query.disponibilidad || '';
    const especialidad = req.query.especialidad || '';

    // Calcular skip
    const skip = (page - 1) * limit;

    // Construir filtro de búsqueda
    let filter = {};
    if (search) {
      filter.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } },
        { especialidad: { $regex: search, $options: 'i' } }
      ];
    }
    if (estado) {
      filter.estado = estado;
    }
    if (rol) {
      filter.rol = rol;
    }
    if (disponibilidad) {
      filter.disponibilidad = disponibilidad;
    }
    if (especialidad) {
      filter.especialidad = especialidad;
    }

    // Obtener colaboradores con paginación
    const colaboradores = await Colaborador.find(filter)
      .sort({ [sortBy]: order })
      .skip(skip)
      .limit(limit);

    // Contar total de colaboradores
    const total = await Colaborador.countDocuments(filter);

    // Calcular información de paginación
    const totalPages = Math.ceil(total / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return res.json({
      colaboradores,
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
    console.error('Error al obtener colaboradores:', error);
    return res.status(500).json({ message: 'Error al obtener colaboradores', error: error.message });
  }
};

/**
 * Crear nuevo colaborador
 * Req body: { nombre, email, telefono, rol, especialidad, estado?, disponibilidad? }
 */
exports.crearColaborador = async (req, res) => {
  try {
    const { nombre, email, telefono, rol, especialidad } = req.body;

    // Validaciones básicas
    if (!nombre || !email || !telefono || !rol || !especialidad) {
      return res.status(400).json({
        message: 'Faltan campos requeridos: nombre, email, telefono, rol, especialidad'
      });
    }

    // Verificar duplicado por email
    const existente = await Colaborador.findOne({ email });
    if (existente) {
      return res.status(400).json({ message: 'Ya existe un colaborador con ese email' });
    }

    const colaborador = new Colaborador(req.body);
    await colaborador.save();

    return res.status(201).json({ message: 'Colaborador creado exitosamente', colaborador });
  } catch (error) {
    console.error('Error al crear colaborador:', error);
    return res.status(400).json({ message: 'Error al crear colaborador', error: error.message });
  }
};

/**
 * Actualizar colaborador por id
 */
exports.actualizarColaborador = async (req, res) => {
  try {
    const { id } = req.params;

    const existente = await Colaborador.findById(id);
    if (!existente) {
      return res.status(404).json({ message: 'Colaborador no encontrado' });
    }

    // Si cambian email, verificar duplicado
    if (req.body.email && req.body.email !== existente.email) {
      const emailExiste = await Colaborador.findOne({ email: req.body.email });
      if (emailExiste) {
        return res.status(400).json({ message: 'El email ya está en uso' });
      }
    }

    const colaborador = await Colaborador.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    return res.json({ message: 'Colaborador actualizado exitosamente', colaborador });
  } catch (error) {
    console.error('Error al actualizar colaborador:', error);
    return res.status(400).json({ message: 'Error al actualizar colaborador', error: error.message });
  }
};

/**
 * Eliminar colaborador por id
 */
exports.eliminarColaborador = async (req, res) => {
  try {
    const { id } = req.params;
    const colaborador = await Colaborador.findById(id);
    if (!colaborador) {
      return res.status(404).json({ message: 'Colaborador no encontrado' });
    }

    await Colaborador.findByIdAndDelete(id);
    return res.json({ message: 'Colaborador eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar colaborador:', error);
    return res.status(500).json({ message: 'Error al eliminar colaborador', error: error.message });
  }
};

/**
 * Cambiar estado del colaborador (activo/inactivo/suspendido)
 * Body: { estado }
 */
exports.cambiarEstadoColaborador = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;

    if (!['activo', 'inactivo', 'suspendido'].includes(estado)) {
      return res.status(400).json({ message: 'Estado inválido' });
    }

    const colaborador = await Colaborador.findByIdAndUpdate(id, { estado }, { new: true });
    if (!colaborador) {
      return res.status(404).json({ message: 'Colaborador no encontrado' });
    }

    return res.json({ message: 'Estado del colaborador actualizado exitosamente', colaborador });
  } catch (error) {
    console.error('Error al cambiar estado del colaborador:', error);
    return res.status(500).json({ message: 'Error al cambiar estado del colaborador', error: error.message });
  }
};