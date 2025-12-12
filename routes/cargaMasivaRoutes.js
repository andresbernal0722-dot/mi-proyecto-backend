const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { cargaMasiva } = require('../controllers/cargaMasivaController');

// Configuración de multer (subida de archivos Excel)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + '-' + file.originalname);
  },
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    if (
      file.mimetype ===
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ) {
      cb(null, true);
    } else {
      cb(new Error('Solo se permiten archivos .xlsx'));
    }
  },
});

// Endpoint de carga masiva
router.post('/carga-masiva', upload.single('archivoExcel'), cargaMasiva);

module.exports = router;
