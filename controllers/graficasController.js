const Reserva = require('../models/Reserva.js');
const Inventario = require('../models/Inventario.js');
const Usuario = require('../models/Usuario.js');
const Evento = require('../models/Evento.js');
const Contacto = require('../models/Contacto.js');

/**
 * Obtener datos completos para el dashboard de gráficas
 */
exports.getDashboardData = async (req, res) => {
  try {
    const { timeRange = 'mes' } = req.query;

    // Calcular fechas según rango
    const now = new Date();
    let startDate = new Date();

    switch (timeRange) {
      case 'semana':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'mes':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'trimestre':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case 'año':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(now.getMonth() - 1);
    }

    // ============================
    // 1. RESERVAS POR ESTADO
    // ============================

    const estadosMap = {
      pendiente: { estado: "Pendiente", color: "#FCD34D", icon: "Clock" },
      aceptada: { estado: "Aceptada", color: "#34D399", icon: "CheckCircle" },
      en_curso: { estado: "En Proceso", color: "#60A5FA", icon: "TrendingUp" },
      finalizada: { estado: "Finalizada", color: "#A78BFA", icon: "CheckCircle" },
      cancelada: { estado: "Cancelada", color: "#F87171", icon: "XCircle" },
      rechazada: { estado: "Rechazada", color: "#9CA3AF", icon: "XCircle" }
    };

    const reservasPorEstado = await Reserva.aggregate([
      { $group: { _id: "$estado", cantidad: { $sum: 1 } } }
    ]);

    const reservasPorEstadoFormatted = reservasPorEstado.map(r => ({
      ...(estadosMap[r._id] || { estado: r._id, color: "#9CA3AF", icon: "Circle" }),
      cantidad: r.cantidad
    }));


    // ============================
    // 2. INGRESOS MENSUALES (REPARADO)
    // ============================

    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(now.getMonth() - 6);

    const ingresosMensualesRaw = await Reserva.aggregate([
      {
        $match: {
          creadoEn: { $gte: sixMonthsAgo },
          estado: { $in: ["aceptada", "finalizada"] }  // estados reales
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$creadoEn" },
            month: { $month: "$creadoEn" }
          },
          ingresos: { $sum: "$total" },
          reservas: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const mesesNombres = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    // Preparamos últimos 6 meses siempre
    let mesesUltimos6 = [];
    for (let i = 5; i >= 0; i--) {
      const fecha = new Date(now.getFullYear(), now.getMonth() - i, 1);
      mesesUltimos6.push({
        year: fecha.getFullYear(),
        month: fecha.getMonth() + 1,
        mesTexto: mesesNombres[fecha.getMonth()],
        ingresos: 0,
        reservas: 0
      });
    }

    // Mezclar datos reales con meses faltantes
    mesesUltimos6 = mesesUltimos6.map(mes => {
      const encontrado = ingresosMensualesRaw.find(x => x._id.year === mes.year && x._id.month === mes.month);
      if (encontrado) {
        mes.ingresos = encontrado.ingresos;
        mes.reservas = encontrado.reservas;
      }
      return mes;
    });

    const maxIngresos = Math.max(...mesesUltimos6.map(m => m.ingresos), 1);

    const ingresosMensualesFormatted = mesesUltimos6.map(m => ({
      mes: m.mesTexto,
      ingresos: m.ingresos,
      reservas: m.reservas,
      altura: Math.round((m.ingresos / maxIngresos) * 100)
    }));


    // ============================
    // 3. TIPOS DE EVENTO
    // ============================

    const tiposEventos = await Reserva.aggregate([
      { $match: { creadoEn: { $gte: startDate } } },
      { $group: { _id: "$tipoEvento", cantidad: { $sum: 1 } } },
      { $sort: { cantidad: -1 } },
      { $limit: 5 }
    ]);

    const totalEventos = tiposEventos.reduce((s, e) => s + e.cantidad, 0);

    const coloresEventos = ["#3fa850ff", "#60A5FA", "#8d4170ff", "#240694ff", "#93389bff"];

    const tiposEventosFormatted = tiposEventos.map((e, index) => ({
      tipo: e._id || "Sin categoría",
      cantidad: e.cantidad,
      porcentaje: totalEventos ? Math.round((e.cantidad / totalEventos) * 100) : 0,
      color: coloresEventos[index] || "#9CA3AF"
    }));


    // ============================
    // 4. INVENTARIO REAL
    // ============================

    const inventario = await Inventario.find({});

    const estadoInventario = inventario.map(cat => {
      const total = cat.equipos.length;
      const activos = cat.equipos.filter(e => e.estado === "Activo").length;
      const mantenimiento = cat.equipos.filter(e => e.estado === "En mantenimiento").length;
      const noDisp = cat.equipos.filter(e =>
        e.estado === "No disponible" ||
        e.estado === "Inactivo"
      ).length;

      return {
        categoria: cat.nombre,
        disponible: total ? Math.round((activos / total) * 100) : 0,
        mantenimiento: total ? Math.round((mantenimiento / total) * 100) : 0,
        noDisponible: total ? Math.round((noDisp / total) * 100) : 0
      };
    });


    // ============================
    // 5. STOCK BAJO
    // ============================

    const equiposStockBajo = [];

    inventario.forEach(cat => {
      cat.equipos.forEach(eq => {
        if (eq.stock <= eq.stockMinimo && eq.estado !== "Inactivo") {
          const porcentaje = (eq.stock / eq.stockMinimo) * 100;
          let urgencia = "baja";
          if (porcentaje <= 30) urgencia = "alta";
          else if (porcentaje <= 60) urgencia = "media";

          equiposStockBajo.push({
            nombre: eq.nombre,
            stock: eq.stock,
            stockMinimo: eq.stockMinimo,
            urgencia,
            categoria: cat.nombre
          });
        }
      });
    });

    const urgenciaOrder = { alta: 0, media: 1, baja: 2 };

    const equiposStockBajoFormatted = equiposStockBajo
      .sort((a, b) => urgenciaOrder[a.urgencia] - urgenciaOrder[b.urgencia])
      .slice(0, 5);


    // ============================
    // 6. NUEVOS USUARIOS (6 meses)
    // ============================

    const usuariosRaw = await Usuario.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            rol: "$rol"
          },
          count: { $sum: 1 }
        }
      }
    ]);

    let usuariosPorMes = {};

    usuariosRaw.forEach(u => {
      const key = `${u._id.year}-${u._id.month}`;
      if (!usuariosPorMes[key]) {
        usuariosPorMes[key] = {
          year: u._id.year,
          month: u._id.month,
          clientes: 0,
          admins: 0
        };
      }
      if (u._id.rol === "cliente") usuariosPorMes[key].clientes = u.count;
      if (u._id.rol === "admin") usuariosPorMes[key].admins = u.count;
    });

    const usuariosNuevosFormatted = Object.values(usuariosPorMes)
      .sort((a, b) => (a.year - b.year) || (a.month - b.month))
      .map(u => ({
        mes: mesesNombres[u.month - 1],
        clientes: u.clientes,
        admins: u.admins
      }));


    // ============================
    // 7. KPIs (ARREGLADO)
    // ============================

    const totalReservas = await Reserva.countDocuments();

    const reservasPeriodoActual = await Reserva.countDocuments({
      creadoEn: { $gte: startDate }
    });

    const diffTime = now - startDate;
    const startAnterior = new Date(startDate.getTime() - diffTime);

    const reservasPeriodoAnterior = await Reserva.countDocuments({
      creadoEn: { $gte: startAnterior, $lt: startDate }
    });

    const cambioReservas =
      reservasPeriodoAnterior > 0
        ? Math.round(((reservasPeriodoActual - reservasPeriodoAnterior) / reservasPeriodoAnterior) * 100)
        : 0;

    // ingresos reales
    const ingresosTotalesAgg = await Reserva.aggregate([
      { $match: { estado: { $in: ["aceptada", "finalizada"] } } },
      { $group: { _id: null, total: { $sum: "$total" } } }
    ]);

    const ingresosTotales = ingresosTotalesAgg[0]?.total || 0;


    // ============================
    // RESPUESTA FINAL
    // ============================

    res.json({
      success: true,
      data: {
        kpis: {
          totalReservas,
          cambioReservas,
          ingresosTotales,
          equiposTotales: inventario.reduce((s, c) => s + c.equipos.length, 0),
          equiposMantenimiento: inventario.reduce((s, c) => s + c.equipos.filter(e => e.estado === "En mantenimiento").length, 0),
          alertasStock: equiposStockBajo.length
        },
        reservasPorEstado: reservasPorEstadoFormatted,
        ingresosMensuales: ingresosMensualesFormatted,
        tiposEventos: tiposEventosFormatted,
        estadoInventario,
        equiposStockBajo: equiposStockBajoFormatted,
        usuariosNuevos: usuariosNuevosFormatted
      }
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Error al obtener datos del dashboard",
      error: error.message
    });
  }
};


/**
 * Obtener estadísticas específicas de reservas
 */
exports.getReservasStats = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;

    const filter = {};
    if (startDate && endDate) {
      filter.creadoEn = {
        $gte: new Date(startDate),
        $lte: new Date(endDate)
      };
    }

    const stats = await Reserva.aggregate([
      { $match: filter },
      {
        $group: {
          _id: '$estado',
          count: { $sum: 1 },
          totalIngresos: { $sum: '$total' }
        }
      }
    ]);

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Error al obtener estadísticas de reservas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas',
      error: error.message
    });
  }
};

/**
 * Obtener estadísticas de inventario
 */
exports.getInventarioStats = async (req, res) => {
  try {
    const inventario = await Inventario.find({});

    const stats = inventario.map(categoria => {
      const equipos = categoria.equipos;
      
      return {
        categoria: categoria.nombre,
        color: categoria.color,
        total: equipos.length,
        activos: equipos.filter(e => e.estado === 'Activo').length,
        mantenimiento: equipos.filter(e => e.estado === 'En mantenimiento').length,
        noDisponibles: equipos.filter(e => e.estado === 'No disponible' || e.estado === 'Inactivo').length,
        stockBajo: equipos.filter(e => e.stock <= e.stockMinimo).length
      };
    });

    res.json({
      success: true,
      data: stats
    });

  } catch (error) {
    console.error('Error al obtener estadísticas de inventario:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas de inventario',
      error: error.message
    });
  }
};

/**
 * Generar PDF con reporte del dashboard
 */
/**
 * Generar PDF con reporte del dashboard mejorado y dinámico
 */
exports.generarReportePDF = async (req, res) => {
  try {
    const { timeRange = 'mes' } = req.query;
    const PDFDocument = require('pdfkit');

    // Calcular fechas según el rango de tiempo
    const now = new Date();
    let startDate = new Date();
    
    switch(timeRange) {
      case 'semana':
        startDate.setDate(now.getDate() - 7);
        break;
      case 'mes':
        startDate.setMonth(now.getMonth() - 1);
        break;
      case 'trimestre':
        startDate.setMonth(now.getMonth() - 3);
        break;
      case 'año':
        startDate.setFullYear(now.getFullYear() - 1);
        break;
      default:
        startDate.setMonth(now.getMonth() - 1);
    }

    // ==================== OBTENER TODOS LOS DATOS ====================
    
    // 1. Reservas por Estado
    const estadosMap = {
      pendiente: { estado: "Pendiente", color: "#FCD34D" },
      aceptada: { estado: "Aceptada", color: "#34D399" },
      en_curso: { estado: "En Proceso", color: "#60A5FA" },
      finalizada: { estado: "Finalizada", color: "#A78BFA" },
      cancelada: { estado: "Cancelada", color: "#F87171" },
      rechazada: { estado: "Rechazada", color: "#9CA3AF" }
    };

    const reservasPorEstado = await Reserva.aggregate([
      { $group: { _id: "$estado", cantidad: { $sum: 1 } } }
    ]);

    // 2. KPIs
    const totalReservas = await Reserva.countDocuments();
    const reservasPeriodoActual = await Reserva.countDocuments({
      creadoEn: { $gte: startDate }
    });

    const diffTime = now - startDate;
    const startDateAnterior = new Date(startDate.getTime() - diffTime);
    const reservasPeriodoAnterior = await Reserva.countDocuments({
      creadoEn: { $gte: startDateAnterior, $lt: startDate }
    });

    const cambioReservas = reservasPeriodoAnterior > 0 
      ? Math.round(((reservasPeriodoActual - reservasPeriodoAnterior) / reservasPeriodoAnterior) * 100)
      : 0;

    // Ingresos totales reales
    const ingresosResult = await Reserva.aggregate([
      { $match: { estado: { $in: ['aceptada', 'finalizada'] } } },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    const ingresosTotales = ingresosResult[0]?.total || 0;

    // Ingresos del período
    const ingresosPeriodoResult = await Reserva.aggregate([
      { 
        $match: { 
          estado: { $in: ['aceptada', 'finalizada'] },
          creadoEn: { $gte: startDate }
        } 
      },
      { $group: { _id: null, total: { $sum: '$total' } } }
    ]);
    const ingresosPeriodo = ingresosPeriodoResult[0]?.total || 0;

    // 3. Ingresos Mensuales (últimos 6 meses)
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(now.getMonth() - 6);

    const ingresosMensualesRaw = await Reserva.aggregate([
      {
        $match: {
          creadoEn: { $gte: sixMonthsAgo },
          estado: { $in: ["aceptada", "finalizada"] }
        }
      },
      {
        $group: {
          _id: {
            year: { $year: "$creadoEn" },
            month: { $month: "$creadoEn" }
          },
          ingresos: { $sum: "$total" },
          reservas: { $sum: 1 }
        }
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } }
    ]);

    const mesesNombres = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];

    let mesesUltimos6 = [];
    for (let i = 5; i >= 0; i--) {
      const fecha = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const found = ingresosMensualesRaw.find(x => 
        x._id.year === fecha.getFullYear() && x._id.month === fecha.getMonth() + 1
      );
      mesesUltimos6.push({
        mes: mesesNombres[fecha.getMonth()],
        ingresos: found?.ingresos || 0,
        reservas: found?.reservas || 0
      });
    }

    // 4. Tipos de Eventos
    const tiposEventos = await Reserva.aggregate([
      { $match: { creadoEn: { $gte: startDate } } },
      { $group: { _id: "$tipoEvento", cantidad: { $sum: 1 } } },
      { $sort: { cantidad: -1 } },
      { $limit: 5 }
    ]);

    // 5. Inventario
    const inventario = await Inventario.find({});
    let equiposTotales = 0;
    let equiposMantenimiento = 0;
    let equiposActivos = 0;

    const estadoInventario = inventario.map(cat => {
      const total = cat.equipos.length;
      const activos = cat.equipos.filter(e => e.estado === "Activo").length;
      const mantenimiento = cat.equipos.filter(e => e.estado === "En mantenimiento").length;
      
      equiposTotales += total;
      equiposMantenimiento += mantenimiento;
      equiposActivos += activos;

      return {
        categoria: cat.nombre,
        total,
        activos,
        mantenimiento,
        disponible: total ? Math.round((activos / total) * 100) : 0
      };
    });

    // 6. Equipos con stock bajo
    const equiposStockBajo = [];
    inventario.forEach(cat => {
      cat.equipos.forEach(eq => {
        if (eq.stock <= eq.stockMinimo && eq.estado !== "Inactivo") {
          const porcentaje = (eq.stock / eq.stockMinimo) * 100;
          let urgencia = "baja";
          if (porcentaje <= 30) urgencia = "alta";
          else if (porcentaje <= 60) urgencia = "media";

          equiposStockBajo.push({
            nombre: eq.nombre,
            stock: eq.stock,
            stockMinimo: eq.stockMinimo,
            urgencia,
            categoria: cat.nombre
          });
        }
      });
    });

    const urgenciaOrder = { alta: 0, media: 1, baja: 2 };
    equiposStockBajo.sort((a, b) => urgenciaOrder[a.urgencia] - urgenciaOrder[b.urgencia]);

    // 7. Nuevos Usuarios (últimos 6 meses)
    const usuariosRaw = await Usuario.aggregate([
      { $match: { createdAt: { $gte: sixMonthsAgo } } },
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
            rol: "$rol"
          },
          count: { $sum: 1 }
        }
      }
    ]);

    let usuariosPorMes = {};
    usuariosRaw.forEach(u => {
      const key = `${u._id.year}-${u._id.month}`;
      if (!usuariosPorMes[key]) {
        usuariosPorMes[key] = {
          year: u._id.year,
          month: u._id.month,
          clientes: 0,
          admins: 0
        };
      }
      if (u._id.rol === "cliente") usuariosPorMes[key].clientes = u.count;
      if (u._id.rol === "admin") usuariosPorMes[key].admins = u.count;
    });

    const usuariosNuevos = Object.values(usuariosPorMes)
      .sort((a, b) => (a.year - b.year) || (a.month - b.month));

    const totalUsuariosNuevos = usuariosNuevos.reduce((s, u) => s + u.clientes + u.admins, 0);

    // ==================== CREAR PDF ====================
    const doc = new PDFDocument({ 
      margin: 50, 
      size: 'A4',
      bufferPages: true
    });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=souno-reporte-${timeRange}-${Date.now()}.pdf`);
    doc.pipe(res);

    // Funciones auxiliares
    const formatPrice = (price) => 
      new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0,
      }).format(price);

    const formatDate = (date) => 
      new Intl.DateTimeFormat('es-CO', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }).format(date);

    const rangoTexto = {
      'semana': 'Última Semana',
      'mes': 'Último Mes',
      'trimestre': 'Último Trimestre',
      'año': 'Último Año'
    };

    // Función para dibujar gráfico de barras
    const drawBarChart = (x, y, width, height, data, maxValue) => {
      const barWidth = width / data.length;
      const padding = 5;
      
      data.forEach((item, index) => {
        const barHeight = (item.value / maxValue) * height;
        const barX = x + (index * barWidth) + padding;
        const barY = y + height - barHeight;
        
        // Barra
        doc.roundedRect(barX, barY, barWidth - (padding * 2), barHeight, 3)
           .fillColor(item.color || '#6366f1')
           .fill();
        
        // Etiqueta
        doc.fontSize(7)
           .fillColor('#4b5563')
           .text(item.label, barX, y + height + 5, {
             width: barWidth - (padding * 2),
             align: 'center'
           });
      });
    };

    // ==================== ENCABEZADO ====================
    doc.fontSize(28)
       .fillColor('#6366f1')
       .font('Helvetica-Bold')
       .text('SOUNO LOGÍSTICA', { align: 'center' });
    
    doc.moveDown(0.3);
    doc.fontSize(20)
       .fillColor('#4f46e5')
       .font('Helvetica')
       .text('Reporte de Analytics', { align: 'center' });
    
    doc.moveDown(0.5);
    doc.fontSize(10)
       .fillColor('#666')
       .font('Helvetica')
       .text(`Generado el: ${formatDate(now)}`, { align: 'center' });
    
    doc.fontSize(9)
       .fillColor('#888')
       .text(`Período: ${rangoTexto[timeRange] || 'Último Mes'}`, { align: 'center' });

    doc.moveDown(1.5);
    doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#6366f1').lineWidth(3).stroke();
    doc.moveDown(1.5);

    // ==================== KPIs PRINCIPALES ====================
    doc.fontSize(16)
       .fillColor('#1f2937')
       .font('Helvetica-Bold')
       .text('Indicadores Clave de Rendimiento (KPIs)');

    doc.moveDown(1);

    const kpiY = doc.y;
    const kpiWidth = 115;
    const kpiHeight = 90;
    const kpiSpacing = 20;

    // KPI 1: Total Reservas
    doc.roundedRect(50, kpiY, kpiWidth, kpiHeight, 5)
       .fillAndStroke('#f0f4ff', '#d4dbf9')
       .lineWidth(1.5);
    
    doc.fontSize(9).fillColor('#6366f1').font('Helvetica-Bold')
       .text('Total Reservas', 58, kpiY + 12, { width: kpiWidth - 16, align: 'left' });
    doc.fontSize(28).fillColor('#1f2937').font('Helvetica-Bold')
       .text(totalReservas.toString(), 58, kpiY + 32, { width: kpiWidth - 16, align: 'left' });
    doc.fontSize(8).fillColor(cambioReservas >= 0 ? '#10b981' : '#ef4444').font('Helvetica')
       .text(`${cambioReservas >= 0 ? '↑' : '↓'} ${Math.abs(cambioReservas)}% vs período anterior`, 58, kpiY + 68, { width: kpiWidth - 16, align: 'left' });

    // KPI 2: Ingresos Totales
    const kpi2X = 50 + kpiWidth + kpiSpacing;
    doc.roundedRect(kpi2X, kpiY, kpiWidth, kpiHeight, 5)
       .fillAndStroke('#eff6ff', '#d4e4f9')
       .lineWidth(1.5);
    
    doc.fontSize(9).fillColor('#3b82f6').font('Helvetica-Bold')
       .text('Ingresos Totales', kpi2X + 8, kpiY + 12, { width: kpiWidth - 16, align: 'left' });
    doc.fontSize(16).fillColor('#1f2937').font('Helvetica-Bold')
       .text(formatPrice(ingresosTotales), kpi2X + 8, kpiY + 32, { width: kpiWidth - 16, align: 'left' });
    doc.fontSize(8).fillColor('#6b7280').font('Helvetica')
       .text(`${formatPrice(ingresosPeriodo)} en período`, kpi2X + 8, kpiY + 68, { width: kpiWidth - 16, align: 'left' });

    // KPI 3: Equipos Totales
    const kpi3X = kpi2X + kpiWidth + kpiSpacing;
    doc.roundedRect(kpi3X, kpiY, kpiWidth, kpiHeight, 5)
       .fillAndStroke('#f0fdf4', '#d4f9e4')
       .lineWidth(1.5);
    
    doc.fontSize(9).fillColor('#10b981').font('Helvetica-Bold')
       .text('Equipos Totales', kpi3X + 8, kpiY + 12, { width: kpiWidth - 16, align: 'left' });
    doc.fontSize(28).fillColor('#1f2937').font('Helvetica-Bold')
       .text(equiposTotales.toString(), kpi3X + 8, kpiY + 32, { width: kpiWidth - 16, align: 'left' });
    doc.fontSize(8).fillColor('#6b7280').font('Helvetica')
       .text(`${equiposActivos} activos`, kpi3X + 8, kpiY + 68, { width: kpiWidth - 16, align: 'left' });

    // KPI 4: Alertas Stock
    const kpi4X = kpi3X + kpiWidth + kpiSpacing;
    doc.roundedRect(kpi4X, kpiY, kpiWidth, kpiHeight, 5)
       .fillAndStroke(equiposStockBajo.length > 0 ? '#fef2f2' : '#f0fdf4', 
                      equiposStockBajo.length > 0 ? '#f9d4d4' : '#d4f9e4')
       .lineWidth(1.5);
    
    doc.fontSize(9).fillColor(equiposStockBajo.length > 0 ? '#ef4444' : '#10b981').font('Helvetica-Bold')
       .text('Alertas Stock', kpi4X + 8, kpiY + 12, { width: kpiWidth - 16, align: 'left' });
    doc.fontSize(28).fillColor('#1f2937').font('Helvetica-Bold')
       .text(equiposStockBajo.length.toString(), kpi4X + 8, kpiY + 32, { width: kpiWidth - 16, align: 'left' });
    doc.fontSize(8).fillColor(equiposStockBajo.length > 0 ? '#ef4444' : '#10b981').font('Helvetica')
       .text(equiposStockBajo.length > 0 ? 'Requiere atención' : 'Todo en orden', kpi4X + 8, kpiY + 68, { width: kpiWidth - 16, align: 'left' });

    doc.y = kpiY + kpiHeight + 30;

    // ==================== DISTRIBUCIÓN DE RESERVAS ====================
    doc.fontSize(14).fillColor('#1f2937').font('Helvetica-Bold')
       .text('Distribución de Reservas por Estado');
    doc.moveDown(0.5);

    const totalReservasEstado = reservasPorEstado.reduce((s, r) => s + r.cantidad, 0);

    reservasPorEstado.forEach((reserva) => {
      const estadoInfo = estadosMap[reserva._id] || { estado: reserva._id, color: '#9CA3AF' };
      const porcentaje = totalReservasEstado ? ((reserva.cantidad / totalReservasEstado) * 100).toFixed(1) : 0;
      
      doc.circle(60, doc.y + 6, 3).fillColor(estadoInfo.color).fill();
      doc.fontSize(10).fillColor('#4b5563').font('Helvetica')
         .text(`${estadoInfo.estado}: `, 70, doc.y, { continued: true })
         .fillColor('#1f2937').font('Helvetica-Bold')
         .text(`${reserva.cantidad} `, { continued: true })
         .fillColor('#6b7280').font('Helvetica')
         .text(`(${porcentaje}%)`);
      doc.moveDown(0.5);
    });

    doc.moveDown(1);

    // ==================== GRÁFICO DE INGRESOS MENSUALES ====================
    doc.fontSize(14).fillColor('#1f2937').font('Helvetica-Bold')
       .text('Ingresos Mensuales (Últimos 6 Meses)');
    doc.moveDown(0.5);

    const chartX = 50;
    const chartY = doc.y;
    const chartWidth = 500;
    const chartHeight = 120;

    // Fondo del gráfico
    doc.roundedRect(chartX, chartY, chartWidth, chartHeight + 30, 5)
       .fillColor('#f9fafb')
       .fill();

    // Dibujar barras
    const maxIngresos = Math.max(...mesesUltimos6.map(m => m.ingresos), 1);
    const barData = mesesUltimos6.map(m => ({
      label: m.mes,
      value: m.ingresos,
      color: '#6366f1'
    }));

    drawBarChart(chartX + 10, chartY + 10, chartWidth - 20, chartHeight - 10, barData, maxIngresos);

    doc.y = chartY + chartHeight + 35;

    // Tabla de datos
    doc.fontSize(8).fillColor('#6b7280').font('Helvetica');
    mesesUltimos6.forEach(m => {
      doc.text(`${m.mes}: ${formatPrice(m.ingresos)} (${m.reservas} reservas)  `, { continued: true });
    });
    doc.moveDown(2);

    // ==================== NUEVA PÁGINA ====================
    doc.addPage();

    // ==================== TIPOS DE EVENTOS ====================
    doc.fontSize(14).fillColor('#1f2937').font('Helvetica-Bold')
       .text('Tipos de Eventos Más Populares');
    doc.moveDown(0.5);

    if (tiposEventos.length > 0) {
      const totalEventos = tiposEventos.reduce((s, e) => s + e.cantidad, 0);
      const coloresEventos = ["#3fa850ff", "#60A5FA", "#8d4170ff", "#240694ff", "#93389bff"];

      tiposEventos.forEach((evento, index) => {
        const porcentaje = totalEventos ? ((evento.cantidad / totalEventos) * 100).toFixed(1) : 0;
        
        doc.circle(60, doc.y + 6, 3).fillColor(coloresEventos[index] || '#9CA3AF').fill();
        doc.fontSize(10).fillColor('#6366f1').font('Helvetica-Bold')
           .text(`${index + 1}. `, 70, doc.y, { continued: true })
           .fillColor('#4b5563').font('Helvetica')
           .text(`${evento._id || 'Sin categoría'}: `, { continued: true })
           .fillColor('#1f2937').font('Helvetica-Bold')
           .text(`${evento.cantidad} `, { continued: true })
           .fillColor('#6b7280').font('Helvetica')
           .text(`(${porcentaje}%)`);
        doc.moveDown(0.5);
      });
    } else {
      doc.fontSize(10).fillColor('#9ca3af').font('Helvetica')
         .text('No hay datos de eventos en este período');
    }

    doc.moveDown(1.5);

    // ==================== ESTADO DEL INVENTARIO ====================
    doc.fontSize(14).fillColor('#1f2937').font('Helvetica-Bold')
       .text('Estado del Inventario por Categoría');
    doc.moveDown(0.5);

    estadoInventario.forEach(cat => {
      doc.fontSize(10).fillColor('#4b5563').font('Helvetica')
         .text(`• ${cat.categoria}: `, { continued: true })
         .fillColor('#10b981').font('Helvetica-Bold')
         .text(`${cat.disponible}% disponible `, { continued: true })
         .fillColor('#9ca3af').font('Helvetica')
         .text(`(${cat.activos}/${cat.total} equipos activos, ${cat.mantenimiento} en mantenimiento)`);
      doc.moveDown(0.5);
    });

    doc.moveDown(1.5);

    // ==================== EQUIPOS CON STOCK BAJO ====================
    if (equiposStockBajo.length > 0) {
      doc.roundedRect(50, doc.y, 500, 20, 5).fillColor('#fef2f2').fill();
      doc.fontSize(14).fillColor('#ef4444').font('Helvetica-Bold')
         .text('⚠ Equipos con Stock Bajo (Acción Requerida)', 60, doc.y + 5);
      doc.moveDown(1.5);

      equiposStockBajo.slice(0, 10).forEach((equipo) => {
        const porcentaje = (equipo.stock / equipo.stockMinimo) * 100;
        const urgenciaColor = porcentaje <= 30 ? '#ef4444' : porcentaje <= 60 ? '#f59e0b' : '#3b82f6';
        const urgenciaTexto = equipo.urgencia.toUpperCase();
        
        doc.fontSize(9).fillColor('#4b5563').font('Helvetica')
           .text(`• ${equipo.nombre}`, { continued: true })
           .fillColor('#9ca3af')
           .text(` (${equipo.categoria}): `, { continued: true })
           .fillColor(urgenciaColor).font('Helvetica-Bold')
           .text(`${equipo.stock}/${equipo.stockMinimo} `, { continued: true })
           .fillColor(urgenciaColor).font('Helvetica')
           .text(`[${urgenciaTexto}]`);
        doc.moveDown(0.4);
      });

      doc.moveDown(1);
    } else {
      doc.fontSize(10).fillColor('#10b981').font('Helvetica-Bold')
         .text('✓ No hay equipos con stock bajo. Todo el inventario está en niveles óptimos.');
      doc.moveDown(1);
    }

    // ==================== USUARIOS NUEVOS ====================
    if (totalUsuariosNuevos > 0) {
      doc.moveDown(1);
      doc.fontSize(14).fillColor('#1f2937').font('Helvetica-Bold')
         .text('Nuevos Usuarios (Últimos 6 Meses)');
      doc.moveDown(0.5);

      doc.fontSize(10).fillColor('#6b7280').font('Helvetica')
         .text(`Total: ${totalUsuariosNuevos} usuarios nuevos`);
      doc.moveDown(0.5);

      usuariosNuevos.forEach(u => {
        const mes = mesesNombres[u.month - 1];
        const total = u.clientes + u.admins;
        
        doc.fontSize(9).fillColor('#4b5563').font('Helvetica')
           .text(`• ${mes}: `, { continued: true })
           .fillColor('#1f2937').font('Helvetica-Bold')
           .text(`${total} `, { continued: true })
           .fillColor('#6b7280').font('Helvetica')
           .text(`(${u.clientes} clientes, ${u.admins} admins)`);
        doc.moveDown(0.4);
      });
    }

    // ==================== FOOTER ====================
    const footerY = doc.page.height - 80;
    doc.y = footerY;

    doc.moveTo(50, doc.y).lineTo(550, doc.y).strokeColor('#e5e7eb').lineWidth(1).stroke();
    doc.moveDown(0.5);

    doc.fontSize(10).fillColor('#6366f1').font('Helvetica-Bold')
       .text('SOUNO LOGÍSTICA', { align: 'center' });
    doc.fontSize(8).fillColor('#9ca3af').font('Helvetica')
       .text('Sistema de Gestión de Reservas y Analytics', { align: 'center' });
    doc.moveDown(0.3);
    doc.fontSize(7).fillColor('#cbd5e1')
       .text(`Reporte generado automáticamente | ${formatDate(now)}`, { align: 'center' });

    doc.end();

  } catch (error) {
    console.error('Error al generar el PDF:', error);
    
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: 'Error al generar el reporte PDF',
        error: error.message
      });
    }
  }
};