const mongoose = require('mongoose');

// ⚠️ AJUSTA ESTA URL A TU BASE DE DATOS
const MONGO_URI = 'mongodb+srv://Suonobases:12345@cluster0.xczq57n.mongodb.net/suono_logistica?retryWrites=true&w=majority&appName=Cluster0';

async function migrarCodigos() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log('✅ Conectado a MongoDB');

    // Acceder directamente a la colección 'inventario'
    const db = mongoose.connection.db;
    const categorias = await db.collection('inventario').find({}).toArray();
    
    console.log(`📦 Encontradas ${categorias.length} categorías`);

    // Prefijos por categoría (ajusta según tus categorías)
    const prefijos = {
      'Micrófonos': 'MIC',
      'Bafles y Parlantes': 'BAF',
      'Iluminación': 'LUZ',
      'Accesorios': 'ACC',
      'Sheet1': 'EQP'  // Genérico
    };

    let totalEquipos = 0;

    for (const categoria of categorias) {
      // Obtener prefijo (o usar genérico si no existe)
      const prefijo = prefijos[categoria.nombre] || 'EQP';
      
      console.log(`\n📁 Categoría: ${categoria.nombre} (Prefijo: ${prefijo})`);
      
      let contador = 1;
      
      if (categoria.equipos && Array.isArray(categoria.equipos)) {
        categoria.equipos.forEach((equipo) => {
          if (!equipo.codigo) {
            equipo.codigo = `${prefijo}-${String(contador).padStart(3, '0')}`;
            console.log(`   ✅ ${equipo.nombre} → ${equipo.codigo}`);
            contador++;
            totalEquipos++;
          } else {
            console.log(`   ⏭️  ${equipo.nombre} ya tiene código: ${equipo.codigo}`);
          }
        });

        // Actualizar usando la colección directamente
        await db.collection('inventario').updateOne(
          { _id: categoria._id },
          { $set: { equipos: categoria.equipos } }
        );
        
        console.log(`   💾 Categoría guardada`);
      }
    }

    console.log(`\n🎉 Migración completada: ${totalEquipos} equipos actualizados`);
    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en migración:', error);
    console.error(error);
    process.exit(1);
  }
}

migrarCodigos();