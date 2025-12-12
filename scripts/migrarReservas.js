// BackEnd/scripts/migrarReservas.js
const mongoose = require('mongoose');
require('dotenv').config(); // Si usas variables de entorno

// Importar modelos
const Reserva = require('../models/Reserva');
const Inventario = require('../models/Inventario');

// Conectar a MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/suono_logistica';

async function migrarReservas() {
  try {
    console.log('🔄 Iniciando migración de reservas...\n');
    
    await mongoose.connect(MONGO_URI);
    console.log('✅ Conectado a MongoDB\n');

    // Obtener todas las reservas
    const reservas = await Reserva.find({});
    console.log(`📊 Total de reservas encontradas: ${reservas.length}\n`);

    if (reservas.length === 0) {
      console.log('ℹ️  No hay reservas para migrar.');
      await mongoose.disconnect();
      return;
    }

    let actualizadas = 0;
    let errores = 0;

    for (const reserva of reservas) {
      try {
        let cambios = false;

        console.log(`\n--- Procesando: ${reserva.nombreEvento} (${reserva._id}) ---`);

        // ==========================================
        // 1. MIGRAR FECHA DE STRING A DATE
        // ==========================================
        if (typeof reserva.fechaEvento === 'string') {
          console.log(`📅 Convirtiendo fecha de String a Date: ${reserva.fechaEvento}`);
          reserva.fechaEvento = new Date(reserva.fechaEvento);
          cambios = true;
        }

        // ==========================================
        // 2. MIGRAR ESTADOS ANTIGUOS A NUEVOS
        // ==========================================
        const mapeoEstados = {
          'confirmada': 'aceptada',
          'en_proceso': 'en_curso',
          'completada': 'finalizada',
          'finalizado': 'finalizada'  // También mapear "finalizado"
        };

        if (mapeoEstados[reserva.estado]) {
          console.log(`🔄 Cambiando estado: ${reserva.estado} → ${mapeoEstados[reserva.estado]}`);
          reserva.estado = mapeoEstados[reserva.estado];
          cambios = true;
        }

        // ==========================================
        // 3. AGREGAR CAMPO colaboradoresAsignados SI NO EXISTE
        // ==========================================
        if (!reserva.colaboradoresAsignados) {
          console.log(`👥 Agregando campo colaboradoresAsignados vacío`);
          reserva.colaboradoresAsignados = [];
          cambios = true;
        }

        // ==========================================
        // 4. AGREGAR equipoId y categoriaId A EQUIPOS
        // ==========================================
        if (reserva.equiposSeleccionados && reserva.equiposSeleccionados.length > 0) {
          let equiposActualizados = false;
          
          for (let i = 0; i < reserva.equiposSeleccionados.length; i++) {
            const equipo = reserva.equiposSeleccionados[i];
            
            // Si NO tiene equipoId o categoriaId, buscar en inventario
            if (!equipo.equipoId || !equipo.categoriaId) {
              try {
                // Buscar el equipo por nombre en el inventario
                const categoria = await Inventario.findOne({
                  'equipos.nombre': equipo.nombre
                });

                if (categoria) {
                  const equipoEnInventario = categoria.equipos.find(
                    eq => eq.nombre === equipo.nombre
                  );

                  if (equipoEnInventario) {
                    console.log(`🔧 Agregando IDs a equipo: ${equipo.nombre}`);
                    reserva.equiposSeleccionados[i].equipoId = equipoEnInventario._id.toString();
                    reserva.equiposSeleccionados[i].categoriaId = categoria._id.toString();
                    equiposActualizados = true;
                  } else {
                    console.warn(`⚠️  No se encontró el equipo en inventario: ${equipo.nombre}`);
                  }
                } else {
                  console.warn(`⚠️  No se encontró categoría para: ${equipo.nombre}`);
                }
              } catch (error) {
                console.error(`❌ Error al buscar equipo ${equipo.nombre}:`, error.message);
              }
            }
          }

          if (equiposActualizados) {
            cambios = true;
          }
        }

        // ==========================================
        // 5. GUARDAR SI HUBO CAMBIOS
        // ==========================================
        if (cambios) {
          await reserva.save();
          actualizadas++;
          console.log(`✅ Reserva actualizada correctamente`);
        } else {
          console.log(`ℹ️  Sin cambios necesarios`);
        }

      } catch (error) {
        errores++;
        console.error(`\n❌ ERROR al procesar reserva ${reserva._id}:`);
        console.error(`   Nombre: ${reserva.nombreEvento}`);
        console.error(`   Error: ${error.message}\n`);
      }
    }

    // ==========================================
    // RESUMEN FINAL
    // ==========================================
    console.log('\n' + '='.repeat(50));
    console.log('✅ MIGRACIÓN COMPLETADA');
    console.log('='.repeat(50));
    console.log(`📊 Total de reservas: ${reservas.length}`);
    console.log(`✅ Reservas actualizadas: ${actualizadas}`);
    console.log(`❌ Errores: ${errores}`);
    console.log(`ℹ️  Sin cambios: ${reservas.length - actualizadas - errores}`);
    console.log('='.repeat(50) + '\n');

    // Cerrar conexión
    await mongoose.disconnect();
    console.log('🔌 Desconectado de MongoDB');
    
    process.exit(0);

  } catch (error) {
    console.error('\n❌ ERROR FATAL:', error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

// Ejecutar migración
migrarReservas();