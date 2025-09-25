const path = require('path');
const multer = require('multer');
const fs = require('fs');
const conexion = require('../model/db');
const e = require('express');
const { Console } = require('console');





// Asegurar que exista la carpeta uploads
const uploadDir = path.join(__dirname, '../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Configuración de almacenamiento
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const base = path.basename(file.originalname, ext)
      .toLowerCase()
      .replace(/\s+/g, '-')
      .replace(/[^a-z0-9\-_.]/g, '');
    cb(null, Date.now() + '-' + base + ext);
  }
});

// Validación de tipo de archivo
const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/gif'];
  if (allowed.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Tipo de archivo no permitido. Solo JPG, PNG o GIF.'));
  }
};

// Configuración de multer
const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 2 * 1024 * 1024 } // 2 MB
}).single('image');

// Controlador de subida
exports.uploadImage = (req, res) => {
  upload(req, res, (err) => {
    if (err) {
      return res.status(400).json({ ok: false, error: err.message });
    }
    if (!req.file) {
      return res.status(400).json({ ok: false, error: 'No se recibió imagen.' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;

    // Guardar en la DB
    const sql = 'INSERT INTO images (filename, url) VALUES (?, ?)';
    conexion.query(sql, [req.file.filename, fileUrl], (dbErr, result) => {
      if (dbErr) {
        return res.status(500).json({ ok: false, error: 'Error al guardar en DB' });
      }
      res.json({ ok: true, url: fileUrl, filename: req.file.filename, id: result.insertId });
    });
  });
};
