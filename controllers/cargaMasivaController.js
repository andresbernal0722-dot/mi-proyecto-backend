const Inventario = require('../models/Inventario');
const XLSX = require('xlsx');
const path = require('path');
const fs = require('fs');

exports.cargaMasiva = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Debes subir un archivo Excel (.xlsx)' });
    }

    const filePath = path.join(__dirname, '..', 'uploads', req.file.filename);
    const workbook = XLSX.readFile(filePath);
    const sheetNames = workbook.SheetNames;

    const resultados = [];

    for (const sheetName of sheetNames) {
      const data = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
      if (!data.length) continue;

      const nombreCategoria = sheetName;
      let categoria = await Inventario.findOne({ nombre: nombreCategoria });

      if (!categoria) {
        categoria = new Inventario({
          nombre: nombreCategoria,
          color: '#CCCCCC',
          equipos: [],
        });
      }

      for (const item of data) {
        const existe = categoria.equipos.find(eq => eq.nombre === item.nombre);
        if (!existe) {
          categoria.equipos.push({
            nombre: item.nombre,
            precio: item.precio,
            descripcion: item.descripcion || '',
            stock: item.stock || 0,
            stockMinimo: item.stockMinimo || 1,
            estado: item.estado || 'Activo',
          });
        }
      }

      await categoria.save();
      resultados.push({
        categoria: categoria.nombre,
        totalEquipos: categoria.equipos.length,
      });
    }

    fs.unlinkSync(filePath);

    res.status(200).json({
      message: 'Carga masiva completada con éxito',
      detalles: resultados,
    });
  } catch (error) {
    console.error('Error en carga masiva:', error);
    res.status(500).json({ message: 'Error al procesar la carga masiva' });
  }
};
