import express from 'express'
import db, { saveDatabase } from '../database/init.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// GET /api/content - Get all content (public)
router.get('/', (req, res) => {
  try {
    const rows = db.prepare('SELECT key, value FROM content').all()
    const content = {}
    
    for (const row of rows) {
      // Try to parse JSON values
      try {
        content[row.key] = JSON.parse(row.value)
      } catch {
        content[row.key] = row.value
      }
    }
    
    // Get gallery images
    const gallery = db.prepare(
      'SELECT id, filename, original_name, is_active FROM gallery WHERE is_active = 1 ORDER BY sort_order, id'
    ).all()
    
    content.gallery = gallery
    
    res.json(content)
  } catch (error) {
    console.error('Get content error:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

// PUT /api/content - Update content (protected)
router.put('/', authenticateToken, (req, res) => {
  try {
    const updates = req.body

    for (const [key, value] of Object.entries(updates)) {
      if (key === 'gallery') continue // Skip gallery, handled separately
      
      const stringValue = typeof value === 'object' ? JSON.stringify(value) : String(value)
      
      // Check if key exists
      const existing = db.prepare('SELECT id FROM content WHERE key = ?').get(key)
      
      if (existing) {
        db.prepare('UPDATE content SET value = ?, updated_at = CURRENT_TIMESTAMP WHERE key = ?').run(stringValue, key)
      } else {
        db.prepare('INSERT INTO content (key, value) VALUES (?, ?)').run(key, stringValue)
      }
    }
    
    saveDatabase()
    res.json({ message: 'Контент успешно обновлён' })
  } catch (error) {
    console.error('Update content error:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

// GET /api/content/:key - Get single content item (public)
router.get('/:key', (req, res) => {
  try {
    const row = db.prepare('SELECT value FROM content WHERE key = ?').get(req.params.key)
    
    if (!row) {
      return res.status(404).json({ error: 'Контент не найден' })
    }
    
    try {
      res.json({ value: JSON.parse(row.value) })
    } catch {
      res.json({ value: row.value })
    }
  } catch (error) {
    console.error('Get content item error:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

export default router
