const fs = require('fs');
const path = require('path');
const supabase = require('../config/supabase');

const BUCKET = process.env.SUPABASE_STORAGE_BUCKET || 'resource-covers';
const localUploadDir = path.join(process.cwd(), process.env.UPLOAD_DIR || 'uploads');

/**
 * Uploads a file buffer (from multer memoryStorage) and returns a public
 * URL to store on the Resource record.
 *
 * Uses Supabase Storage when SUPABASE_URL / SUPABASE_SERVICE_ROLE_KEY are
 * set; otherwise writes to the local `uploads/` folder and returns a
 * relative `/uploads/...` path (served as static files by app.js). Local
 * disk works for development but does NOT persist on most hosting
 * platforms — set the Supabase env vars before deploying.
 */
async function uploadCoverImage(file) {
  const ext = path.extname(file.originalname);
  const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}${ext}`;

  if (supabase) {
    const { error } = await supabase.storage.from(BUCKET).upload(filename, file.buffer, {
      contentType: file.mimetype,
      upsert: false,
    });
    if (error) throw new Error(`Supabase Storage upload failed: ${error.message}`);

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(filename);
    return data.publicUrl;
  }

  // Local disk fallback
  if (!fs.existsSync(localUploadDir)) fs.mkdirSync(localUploadDir, { recursive: true });
  fs.writeFileSync(path.join(localUploadDir, filename), file.buffer);
  return `/uploads/${filename}`;
}

module.exports = { uploadCoverImage };
