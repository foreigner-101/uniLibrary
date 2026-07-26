const multer = require('multer');

// memoryStorage: file arrives as a Buffer on req.file.buffer. The
// controller then hands it to utils/storage.js, which uploads to
// Supabase Storage (if configured) or writes it to local disk.
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const allowed = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.mimetype)) {
    return cb(new Error('Only JPEG, PNG, or WEBP images are allowed'));
  }
  cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: (Number(process.env.MAX_UPLOAD_MB) || 5) * 1024 * 1024 },
});

module.exports = upload;
