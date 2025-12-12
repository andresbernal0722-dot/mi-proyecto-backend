// migrateEstados.js
const mongoose = require('mongoose');
require('dotenv').config(); // Si usas variables de entorno

// Conectar a MongoDB
const MONGO_URI = process.env.MONGO_URI || 'mongodb+srv://Suonobases:12345@cluster0.xczq57n.mongodb.net/suono_logistica?retryWrites=true&w=majority&appName=Cluster0';

async function migrateEstados() {
  try {
    console.log('Conectando a la base de datos...');
    await mongoose.connect(MONGO_URI);
    console.log('✅ Conectado a MongoDB');

    const db = mongoose.connection.db;
    const usuariosCollection = db.collection('usuarios');

    // Contar usuarios antes de migrar
    const totalBefore = await usuariosCollection.countDocuments();
    console.log(`\n📊 Total de usuarios: ${totalBefore}`);

    // Contar usuarios con estado boolean true
    const activosBoolean = await usuariosCollection.countDocuments({ estado: true });
    console.log(`   - Con estado true (boolean): ${activosBoolean}`);

    // Contar usuarios con estado boolean false
    const inactivosBoolean = await usuariosCollection.countDocuments({ estado: false });
    console.log(`   - Con estado false (boolean): ${inactivosBoolean}`);

    // Migrar estado: true → 'Activo'
    console.log('\n🔄 Migrando usuarios con estado true a "Activo"...');
    const resultActivos = await usuariosCollection.updateMany(
      { estado: true },
      { $set: { estado: 'Activo' } }
    );
    console.log(`✅ ${resultActivos.modifiedCount} usuarios actualizados a "Activo"`);

    // Migrar estado: false → 'Inactivo'
    console.log('\n🔄 Migrando usuarios con estado false a "Inactivo"...');
    const resultInactivos = await usuariosCollection.updateMany(
      { estado: false },
      { $set: { estado: 'Inactivo' } }
    );
    console.log(`✅ ${resultInactivos.modifiedCount} usuarios actualizados a "Inactivo"`);

    // Verificar migración
    console.log('\n📊 Verificando migración...');
    const activosString = await usuariosCollection.countDocuments({ estado: 'Activo' });
    const inactivosString = await usuariosCollection.countDocuments({ estado: 'Inactivo' });
    const ocultosString = await usuariosCollection.countDocuments({ estado: 'Oculto' });

    console.log(`   - Estado "Activo": ${activosString}`);
    console.log(`   - Estado "Inactivo": ${inactivosString}`);
    console.log(`   - Estado "Oculto": ${ocultosString}`);

    console.log('\n✅ ¡Migración completada exitosamente!');
    
    await mongoose.connection.close();
    console.log('🔌 Conexión cerrada');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error en la migración:', error);
    process.exit(1);
  }
}

// Ejecutar migración
migrateEstados();