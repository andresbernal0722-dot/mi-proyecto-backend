const Proveedor = require('../models/Proveedor');

// Obtener proveedores con paginación y filtros
exports.obtenerProveedores = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const sortBy = req.query.sortBy || 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;
    const search = req.query.search || '';
    const tipo = req.query.tipo || '';
    const estado = req.query.estado || '';

    const skip = (page - 1) * limit;

    let filter = {};
    if (search) {
      filter.$or = [
        { nombre: { $regex: search, $options: 'i' } },
        { emailContacto: { $regex: search, $options: 'i' } },
        { productos: { $regex: search, $options: 'i' } }
      ];
    }
    if (tipo) filter.tipo = tipo;
    if (estado) filter.estado = estado;

    const proveedores = await Proveedor.find(filter)
      .sort({ [sortBy]: order })
      .skip(skip)
      .limit(limit);

    const total = await Proveedor.countDocuments(filter);
    const totalPages = Math.ceil(total / limit);

    return res.json({
      proveedores,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
        nextPage: page < totalPages ? page + 1 : null,
        prevPage: page > 1 ? page - 1 : null
      }
    });
  } catch (error) {
    console.error('Error al obtener proveedores:', error);
    return res.status(500).json({ message: 'Error al obtener proveedores', error: error.message });
  }
};

// Crear proveedor
exports.crearProveedor = async (req, res) => {
  try {
    const { nombre, emailContacto, telefono } = req.body;
    if (!nombre || !emailContacto || !telefono) {
      return res.status(400).json({ message: 'Faltan campos requeridos: nombre, emailContacto, telefono' });
    }

    const existente = await Proveedor.findOne({ emailContacto });
    if (existente) {
      return res.status(400).json({ message: 'Ya existe un proveedor con ese email de contacto' });
    }

    const proveedor = new Proveedor(req.body);
    await proveedor.save();
    return res.status(201).json({ message: 'Proveedor creado exitosamente', proveedor });
  } catch (error) {
    console.error('Error al crear proveedor:', error);
    return res.status(400).json({ message: 'Error al crear proveedor', error: error.message });
  }
};

// Actualizar proveedor
exports.actualizarProveedor = async (req, res) => {
  try {
    const { id } = req.params;
    const existente = await Proveedor.findById(id);
    if (!existente) return res.status(404).json({ message: 'Proveedor no encontrado' });

    if (req.body.emailContacto && req.body.emailContacto !== existente.emailContacto) {
      const emailExiste = await Proveedor.findOne({ emailContacto: req.body.emailContacto });
      if (emailExiste) return res.status(400).json({ message: 'El email de contacto ya está en uso' });
    }

    const proveedor = await Proveedor.findByIdAndUpdate(id, req.body, { new: true, runValidators: true });
    return res.json({ message: 'Proveedor actualizado exitosamente', proveedor });
  } catch (error) {
    console.error('Error al actualizar proveedor:', error);
    return res.status(400).json({ message: 'Error al actualizar proveedor', error: error.message });
  }
};

// Eliminar proveedor
exports.eliminarProveedor = async (req, res) => {
  try {
    const { id } = req.params;
    const proveedor = await Proveedor.findById(id);
    if (!proveedor) return res.status(404).json({ message: 'Proveedor no encontrado' });

    await Proveedor.findByIdAndDelete(id);
    return res.json({ message: 'Proveedor eliminado exitosamente' });
  } catch (error) {
    console.error('Error al eliminar proveedor:', error);
    return res.status(500).json({ message: 'Error al eliminar proveedor', error: error.message });
  }
};

// Cambiar estado del proveedor
exports.cambiarEstadoProveedor = async (req, res) => {
  try {
    const { id } = req.params;
    const { estado } = req.body;
    if (!['activo', 'inactivo'].includes(estado)) return res.status(400).json({ message: 'Estado inválido' });

    const proveedor = await Proveedor.findByIdAndUpdate(id, { estado }, { new: true });
    if (!proveedor) return res.status(404).json({ message: 'Proveedor no encontrado' });

    return res.json({ message: 'Estado del proveedor actualizado exitosamente', proveedor });
  } catch (error) {
    console.error('Error al cambiar estado del proveedor:', error);
    return res.status(500).json({ message: 'Error al cambiar estado del proveedor', error: error.message });
  }
};
