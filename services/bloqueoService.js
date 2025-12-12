const BloqueoEquipo = require('../models/BloqueoEquipo');
const BloqueoColaborador = require('../models/BloqueoColaborador');
const Inventario = require('../models/Inventario');
const Colaborador = require('../models/Colaborador');

/**
 * 🔍 Verificar disponibilidad de equipos para una fecha específica
 * @param {Array} equipos - Array de {codigo, categoriaId, cantidad}
 * @param {Date} fechaEvento - Fecha del evento
 * @param {String} reservaIdExcluir - ID de reserva a excluir (para ediciones)
 * @returns {Object} { disponible: boolean, errores: [] }
 */
exports.verificarDisponibilidadEquipos = async (equipos, fechaEvento, reservaIdExcluir = null) => {
  const errores = [];
  const fecha = new Date(fechaEvento);
  fecha.setHours(0, 0, 0, 0);

  console.log('📅 Fecha del evento:', fecha);
  console.log('🔍 Verificando', equipos.length, 'equipos');

  for (const equipoSolicitado of equipos) {
    try {
      // Buscar categoría
      const categoria = await Inventario.findById(equipoSolicitado.categoriaId);
      if (!categoria) {
        errores.push(`Categoría no encontrada para equipo ${equipoSolicitado.nombre}`);
        continue;
      }

      // ✅ BUSCAR POR CÓDIGO
      const equipo = categoria.equipos.find(e => e.codigo === equipoSolicitado.codigo);
      
      if (!equipo) {
        console.log('❌ Equipo no encontrado:');
        console.log('   Buscando código:', equipoSolicitado.codigo);
        console.log('   Códigos disponibles:', categoria.equipos.map(e => e.codigo));
        errores.push(`Equipo "${equipoSolicitado.nombre}" no encontrado en inventario`);
        continue;
      }

      console.log(`✅ Equipo encontrado: ${equipo.nombre} (${equipo.codigo})`);

      // Verificar estado
      if (equipo.estado !== 'Activo') {
        errores.push(`Equipo "${equipo.nombre}" no está disponible (Estado: ${equipo.estado})`);
        continue;
      }

      // Buscar bloqueos existentes
      const bloqueos = await BloqueoEquipo.find({
        codigo: equipoSolicitado.codigo,
        fechaEvento: fecha,
        estado: { $in: ['bloqueado', 'en_uso'] },
        ...(reservaIdExcluir && { reservaId: { $ne: reservaIdExcluir } })
      });

      const cantidadBloqueada = bloqueos.reduce((sum, b) => sum + b.cantidadBloqueada, 0);
      const disponible = equipo.stock - cantidadBloqueada;

      console.log(`   Stock: ${equipo.stock}, Bloqueado: ${cantidadBloqueada}, Disponible: ${disponible}`);

      if (disponible < equipoSolicitado.cantidad) {
        errores.push(
          `Stock insuficiente para "${equipo.nombre}" el ${fecha.toLocaleDateString()}. ` +
          `Disponible: ${disponible}, Solicitado: ${equipoSolicitado.cantidad}`
        );
      }
    } catch (error) {
      console.error('❌ Error verificando equipo:', error);
      errores.push(`Error al verificar equipo: ${error.message}`);
    }
  }

  console.log('🔍 Resultado final:', { disponible: errores.length === 0, errores });

  return {
    disponible: errores.length === 0,
    errores
  };
};

/**
 * 🔍 Verificar disponibilidad de colaboradores para una fecha específica
 * @param {Array} colaboradoresIds - Array de IDs de colaboradores
 * @param {Date} fechaEvento - Fecha del evento
 * @param {String} reservaIdExcluir - ID de reserva a excluir (para ediciones)
 * @returns {Object} { disponible: boolean, errores: [] }
 */
exports.verificarDisponibilidadColaboradores = async (colaboradoresIds, fechaEvento, reservaIdExcluir = null) => {
  const errores = [];
  const fecha = new Date(fechaEvento);
  fecha.setHours(0, 0, 0, 0);

  for (const colaboradorId of colaboradoresIds) {
    try {
      const colaborador = await Colaborador.findById(colaboradorId);
      if (!colaborador) {
        errores.push(`Colaborador con ID ${colaboradorId} no encontrado`);
        continue;
      }

      if (colaborador.estado !== 'activo') {
        errores.push(`Colaborador "${colaborador.nombre}" no está activo (Estado: ${colaborador.estado})`);
        continue;
      }

      const bloqueoExistente = await BloqueoColaborador.findOne({
        colaboradorId,
        fechaEvento: fecha,
        estado: { $in: ['bloqueado', 'en_uso'] },
        ...(reservaIdExcluir && { reservaId: { $ne: reservaIdExcluir } })
      });

      if (bloqueoExistente) {
        errores.push(
          `Colaborador "${colaborador.nombre}" ya está asignado a otro evento el ${fecha.toLocaleDateString()}`
        );
      }
    } catch (error) {
      errores.push(`Error al verificar colaborador: ${error.message}`);
    }
  }

  return {
    disponible: errores.length === 0,
    errores
  };
};

/**
 * 🔒 Crear bloqueos de equipos para una reserva aceptada
 * @param {String} reservaId - ID de la reserva
 * @param {Array} equipos - Array de equipos con {codigo, categoriaId, nombre, cantidad}
 * @param {Date} fechaEvento - Fecha del evento
 */
exports.crearBloqueosEquipos = async (reservaId, equipos, fechaEvento) => {
  const fecha = new Date(fechaEvento);
  fecha.setHours(0, 0, 0, 0);

  const bloqueosCreados = [];

  for (const equipo of equipos) {
    const bloqueo = new BloqueoEquipo({
      codigo: equipo.codigo,
      categoriaId: equipo.categoriaId,
      equipoNombre: equipo.nombre,
      reservaId,
      cantidadBloqueada: equipo.cantidad,
      fechaEvento: fecha,
      estado: 'bloqueado'
    });

    await bloqueo.save();
    bloqueosCreados.push(bloqueo);
  }

  return bloqueosCreados;
};

/**
 * 🔒 Crear bloqueos de colaboradores para una reserva aceptada
 * @param {String} reservaId - ID de la reserva
 * @param {Array} colaboradores - Array de colaboradores con {colaboradorId, nombre}
 * @param {Date} fechaEvento - Fecha del evento
 */
exports.crearBloqueosColaboradores = async (reservaId, colaboradores, fechaEvento) => {
  const fecha = new Date(fechaEvento);
  fecha.setHours(0, 0, 0, 0);

  const bloqueosCreados = [];

  for (const colaborador of colaboradores) {
    const bloqueo = new BloqueoColaborador({
      colaboradorId: colaborador.colaboradorId,
      colaboradorNombre: colaborador.nombre,
      reservaId,
      fechaEvento: fecha,
      estado: 'bloqueado'
    });

    await bloqueo.save();
    bloqueosCreados.push(bloqueo);
  }

  return bloqueosCreados;
};

/**
 * 📦 Descontar equipos del inventario (al iniciar evento)
 * @param {String} reservaId - ID de la reserva
 */
exports.descontarInventario = async (reservaId) => {
  console.log('📦 Iniciando descuento de inventario para reserva:', reservaId);
  
  const bloqueos = await BloqueoEquipo.find({
    reservaId,
    estado: 'bloqueado'
  });

  console.log(`🔍 Bloqueos encontrados: ${bloqueos.length}`);

  for (const bloqueo of bloqueos) {
    console.log(`\n🔧 Procesando bloqueo:`);
    console.log(`   Código: ${bloqueo.codigo}`);
    console.log(`   Categoría ID: ${bloqueo.categoriaId}`);
    console.log(`   Cantidad: ${bloqueo.cantidadBloqueada}`);

    const categoria = await Inventario.findById(bloqueo.categoriaId);
    
    if (!categoria) {
      console.log(`   ❌ Categoría NO encontrada para ID: ${bloqueo.categoriaId}`);
      continue;
    }

    console.log(`   ✅ Categoría encontrada: ${categoria.categoria}`);
    console.log(`   📋 Equipos en categoría: ${categoria.equipos.length}`);

    const equipo = categoria.equipos.find(e => e.codigo === bloqueo.codigo);
    
    if (!equipo) {
      console.log(`   ❌ Equipo con código ${bloqueo.codigo} NO encontrado`);
      console.log(`   Códigos disponibles:`, categoria.equipos.map(e => e.codigo));
      continue;
    }

    console.log(`   ✅ Equipo encontrado: ${equipo.nombre}`);
    console.log(`   📊 Stock actual: ${equipo.stock}`);

    equipo.stock -= bloqueo.cantidadBloqueada;
    console.log(`   📊 Nuevo stock: ${equipo.stock}`);
    
    if (equipo.stock <= equipo.stockMinimo) {
      equipo.estado = 'No disponible';
      console.log(`   ⚠️ Stock bajo, cambiando estado a: No disponible`);
    }

    await categoria.save();
    console.log(`   💾 Categoría guardada`);
    
    bloqueo.estado = 'en_uso';
    await bloqueo.save();
    console.log(`   🔒 Bloqueo actualizado a: en_uso`);
  }

  await BloqueoColaborador.updateMany(
    { reservaId, estado: 'bloqueado' },
    { estado: 'en_uso' }
  );

  console.log('✅ Descuento completado\n');
};

/**
 * ↩️ Devolver equipos al inventario (al finalizar evento)
 * @param {String} reservaId - ID de la reserva
 */
exports.devolverInventario = async (reservaId) => {
  const bloqueos = await BloqueoEquipo.find({
    reservaId,
    estado: 'en_uso'
  });

  for (const bloqueo of bloqueos) {
    const categoria = await Inventario.findById(bloqueo.categoriaId);
    if (!categoria) continue;

    const equipo = categoria.equipos.find(e => e.codigo === bloqueo.codigo);
    if (!equipo) continue;

    equipo.stock += bloqueo.cantidadBloqueada;
    
    if (equipo.stock > equipo.stockMinimo && equipo.estado === 'No disponible') {
      equipo.estado = 'Activo';
    }

    await categoria.save();
    bloqueo.estado = 'liberado';
    await bloqueo.save();
  }

  await BloqueoColaborador.updateMany(
    { reservaId, estado: 'en_uso' },
    { estado: 'liberado' }
  );
};

/**
 * 🔓 Liberar todos los bloqueos de una reserva (al cancelar/rechazar)
 * @param {String} reservaId - ID de la reserva
 */
exports.liberarBloqueos = async (reservaId) => {
  await BloqueoEquipo.updateMany(
    { reservaId, estado: { $in: ['bloqueado', 'en_uso'] } },
    { estado: 'liberado' }
  );

  await BloqueoColaborador.updateMany(
    { reservaId, estado: { $in: ['bloqueado', 'en_uso'] } },
    { estado: 'liberado' }
  );
};

/**
 * 📊 Obtener disponibilidad de equipos para una fecha
 * @param {Date} fechaEvento - Fecha del evento
 * @returns {Array} Lista de equipos con disponibilidad
 */
 exports.obtenerDisponibilidadEquipos = async (fechaEvento) => {
  const fecha = new Date(fechaEvento);
  fecha.setHours(0, 0, 0, 0);

  console.log('🔍 Buscando equipos disponibles para:', fecha);

  const categorias = await Inventario.find({});
  console.log('📁 Categorías encontradas:', categorias.length);

  const disponibilidad = [];

  for (const categoria of categorias) {
    console.log(`\n📦 Procesando categoría: ${categoria.categoria}`);
    console.log(`   Equipos en esta categoría: ${categoria.equipos.length}`);

    for (const equipo of categoria.equipos) {
      console.log(`   🔧 Equipo: ${equipo.nombre}`);
      console.log(`      Código: ${equipo.codigo}`);
      console.log(`      Estado: ${equipo.estado}`);
      console.log(`      Stock: ${equipo.stock}`);

      if (equipo.estado !== 'Activo') {
        console.log(`      ⚠️ Saltado (estado: ${equipo.estado})`);
        continue;
      }

      const bloqueos = await BloqueoEquipo.find({
        codigo: equipo.codigo,
        fechaEvento: fecha,
        estado: { $in: ['bloqueado', 'en_uso'] }
      });

      const cantidadBloqueada = bloqueos.reduce((sum, b) => sum + b.cantidadBloqueada, 0);
      const disponible = equipo.stock - cantidadBloqueada;

      console.log(`      ✅ Bloqueado: ${cantidadBloqueada}, Disponible: ${disponible}`);

      disponibilidad.push({
        codigo: equipo.codigo,
        categoriaId: categoria._id.toString(),
        nombre: equipo.nombre,
        precio: equipo.precio,
        descripcion: equipo.descripcion,
        stockTotal: equipo.stock,
        bloqueado: cantidadBloqueada,
        disponible: Math.max(0, disponible),
        estado: equipo.estado
      });
    }
  }

  console.log(`\n📦 TOTAL EQUIPOS DISPONIBLES: ${disponibilidad.length}`);
  console.log('📦 EQUIPOS DISPONIBLES:', JSON.stringify(disponibilidad, null, 2));
  return disponibilidad;
};

/**
 * 📊 Obtener colaboradores disponibles para una fecha
 * @param {Date} fechaEvento - Fecha del evento
 * @returns {Array} Lista de colaboradores disponibles
 */
exports.obtenerColaboradoresDisponibles = async (fechaEvento) => {
  const fecha = new Date(fechaEvento);
  fecha.setHours(0, 0, 0, 0);

  const colaboradores = await Colaborador.find({ estado: 'activo' });

  const bloqueos = await BloqueoColaborador.find({
    fechaEvento: fecha,
    estado: { $in: ['bloqueado', 'en_uso'] }
  });

  const idsOcupados = bloqueos.map(b => b.colaboradorId.toString());

  return colaboradores.filter(c => !idsOcupados.includes(c._id.toString()));
};