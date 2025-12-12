const Evento = require('../models/Evento');

// 🚀 Obtener todos los eventos (con paginación)
exports.obtenerEventos = async (req, res) => {
    try {
        // Obtener parámetros de paginación de la query
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const sortBy = req.query.sortBy || 'creadoEn';
        const order = req.query.order === 'asc' ? 1 : -1;
        const search = req.query.search || '';
        const estado = req.query.estado || '';
        const tipoEvento = req.query.tipoEvento || '';

        // Calcular skip
        const skip = (page - 1) * limit;

        // Construir filtro de búsqueda
        let filter = {};
        if (search) {
            filter.$or = [
                { nombreEvento: { $regex: search, $options: 'i' } },
                { nombreCliente: { $regex: search, $options: 'i' } },
                { emailCliente: { $regex: search, $options: 'i' } }
            ];
        }
        if (estado) {
            filter.estado = estado;
        }
        if (tipoEvento) {
            filter.tipoEvento = tipoEvento;
        }

        // Obtener eventos con paginación
        const eventos = await Evento.find(filter)
            .sort({ [sortBy]: order })
            .skip(skip)
            .limit(limit);

        // Contar total de eventos
        const total = await Evento.countDocuments(filter);

        // Calcular información de paginación
        const totalPages = Math.ceil(total / limit);
        const hasNextPage = page < totalPages;
        const hasPrevPage = page > 1;

        res.json({
            eventos,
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
        console.error('Error al obtener eventos:', error);
        res.status(500).json({ message: 'Error al obtener eventos' });
    }
};

// 🚀 Obtener un evento por ID
exports.obtenerEventoPorId = async (req, res) => {
    try {
        const evento = await Evento.findById(req.params.id);
        if (!evento) return res.status(404).json({ message: 'Evento no encontrado' });

        res.json(evento);
    } catch (error) {
        console.error('Error al obtener evento:', error);
        res.status(500).json({ message: 'Error al obtener evento' });
    }
};

// 🚀 Crear un nuevo evento (reserva)
exports.crearEvento = async (req, res) => {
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
        total
    } = req.body;

    // Validaciones básicas
    if (!nombreEvento || !tipoEvento || !fechaEvento || !nombreCliente || !emailCliente) {
        return res.status(400).json({ 
            message: 'Faltan campos requeridos: nombreEvento, tipoEvento, fechaEvento, nombreCliente, emailCliente' 
        });
    }

    if (!equiposSeleccionados || equiposSeleccionados.length === 0) {
        return res.status(400).json({ message: 'Debes seleccionar al menos un equipo' });
    }

    if (!total || total <= 0) {
        return res.status(400).json({ message: 'El total debe ser mayor a 0' });
    }

    const evento = new Evento({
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
        total,
        estado: 'pendiente'
    });

    try {
        await evento.save();
        res.status(201).json({ message: 'Evento (reserva) creado exitosamente', evento });
    } catch (error) {
        console.error('Error al crear evento:', error);
        res.status(500).json({ message: 'Error al crear evento' });
    }
};

// 🚀 Actualizar un evento
exports.actualizarEvento = async (req, res) => {
    const { id } = req.params;
    const updateData = req.body;

    try {
        const eventoActualizado = await Evento.findByIdAndUpdate(id, updateData, { new: true });
        if (!eventoActualizado) return res.status(404).json({ message: 'Evento no encontrado' });

        res.json({ message: 'Evento actualizado exitosamente', evento: eventoActualizado });
    } catch (error) {
        console.error('Error al actualizar evento:', error);
        res.status(500).json({ message: 'Error al actualizar evento' });
    }
};

// 🚀 Cambiar el estado de un evento
exports.cambiarEstadoEvento = async (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;

    if (!['pendiente', 'confirmada', 'cancelada', 'rechazada'].includes(estado)) {
        return res.status(400).json({ message: 'Estado inválido' });
    }

    try {
        const eventoActualizado = await Evento.findByIdAndUpdate(id, { estado }, { new: true });
        if (!eventoActualizado) return res.status(404).json({ message: 'Evento no encontrado' });

        res.json({ message: 'Estado del evento actualizado exitosamente', evento: eventoActualizado });
    } catch (error) {
        console.error('Error al cambiar estado del evento:', error);
        res.status(500).json({ message: 'Error al cambiar estado del evento' });
    }
};

// 🚀 Eliminar un evento
exports.eliminarEvento = async (req, res) => {
    const { id } = req.params;

    try {
        const eventoEliminado = await Evento.findByIdAndDelete(id);
        if (!eventoEliminado) return res.status(404).json({ message: 'Evento no encontrado' });

        res.json({ message: 'Evento eliminado exitosamente' });
    } catch (error) {
        console.error('Error al eliminar evento:', error);
        res.status(500).json({ message: 'Error al eliminar evento' });
    }
};
