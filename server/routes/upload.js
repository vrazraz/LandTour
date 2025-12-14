import express from 'express'
import multer from 'multer'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'
import { v4 as uuidv4 } from 'uuid'
import db, { saveDatabase } from '../database/init.js'
import { authenticateToken } from '../middleware/auth.js'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const router = express.Router()

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, '../uploads')
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true })
}

// Configure multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadsDir)
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    const filename = `${uuidv4()}${ext}`
    cb(null, filename)
  }
})

const fileFilter = (req, file, cb) => {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true)
  } else {
    cb(new Error('Недопустимый тип файла. Разрешены: JPG, PNG, WebP, GIF'), false)
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB
  }
})

// POST /api/upload - Upload image (protected)
router.post('/', authenticateToken, upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Файл не загружен' })
    }

    // Get max sort order
    const maxOrderResult = db.prepare('SELECT MAX(sort_order) as max FROM gallery').get()
    const sortOrder = (maxOrderResult?.max || 0) + 1

    // Save to database
    const result = db.prepare(
      'INSERT INTO gallery (filename, original_name, sort_order) VALUES (?, ?, ?)'
    ).run(req.file.filename, req.file.originalname, sortOrder)

    res.json({
      id: result.lastInsertRowid,
      filename: req.file.filename,
      original_name: req.file.originalname,
      url: `/uploads/${req.file.filename}`
    })
  } catch (error) {
    console.error('Upload error:', error)
    res.status(500).json({ error: 'Ошибка загрузки' })
  }
})

// DELETE /api/upload/:id - Delete image (protected)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params

    // Get filename from database
    const image = db.prepare('SELECT filename FROM gallery WHERE id = ?').get(id)

    if (!image) {
      return res.status(404).json({ error: 'Изображение не найдено' })
    }

    // Delete file from disk
    const filePath = path.join(uploadsDir, image.filename)
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath)
    }

    // Delete from database
    db.prepare('DELETE FROM gallery WHERE id = ?').run(id)

    res.json({ message: 'Изображение удалено' })
  } catch (error) {
    console.error('Delete image error:', error)
    res.status(500).json({ error: 'Ошибка удаления' })
  }
})

// PUT /api/upload/reorder - Reorder images (protected)
router.put('/reorder', authenticateToken, (req, res) => {
  try {
    const { order } = req.body // Array of { id, sort_order }

    for (const item of order) {
      db.prepare('UPDATE gallery SET sort_order = ? WHERE id = ?').run(item.sort_order, item.id)
    }
    
    saveDatabase()

    res.json({ message: 'Порядок обновлён' })
  } catch (error) {
    console.error('Reorder error:', error)
    res.status(500).json({ error: 'Ошибка обновления порядка' })
  }
})

// PATCH /api/upload/:id/toggle - Toggle image visibility (protected)
router.patch('/:id/toggle', authenticateToken, (req, res) => {
  try {
    const { id } = req.params

    const image = db.prepare('SELECT is_active FROM gallery WHERE id = ?').get(id)

    if (!image) {
      return res.status(404).json({ error: 'Изображение не найдено' })
    }

    const newStatus = image.is_active ? 0 : 1
    db.prepare('UPDATE gallery SET is_active = ? WHERE id = ?').run(newStatus, id)

    res.json({ is_active: newStatus })
  } catch (error) {
    console.error('Toggle image error:', error)
    res.status(500).json({ error: 'Ошибка обновления' })
  }
})

// Error handling for multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ error: 'Файл слишком большой. Максимум 10MB' })
    }
    return res.status(400).json({ error: error.message })
  }
  next(error)
})

export default router
