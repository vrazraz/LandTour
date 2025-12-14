import express from 'express'
import { Parser } from 'json2csv'
import db, { saveDatabase } from '../database/init.js'
import { authenticateToken } from '../middleware/auth.js'

const router = express.Router()

// POST /api/leads - Submit a lead (public)
router.post('/', (req, res) => {
  try {
    const { name, phone } = req.body

    if (!name || !phone) {
      return res.status(400).json({ error: 'Заполните все обязательные поля' })
    }

    // Basic phone validation
    const cleanPhone = phone.replace(/\D/g, '')
    if (cleanPhone.length < 10) {
      return res.status(400).json({ error: 'Введите корректный номер телефона' })
    }

    const result = db.prepare(
      'INSERT INTO leads (name, phone) VALUES (?, ?)'
    ).run(name.trim(), phone.trim())

    res.status(201).json({ 
      message: 'Заявка успешно отправлена',
      id: result.lastInsertRowid 
    })
  } catch (error) {
    console.error('Submit lead error:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

// GET /api/leads - Get all leads (protected)
router.get('/', authenticateToken, (req, res) => {
  try {
    const { status, limit = 50, offset = 0 } = req.query
    
    let leads
    let total
    
    if (status && status !== 'all') {
      leads = db.prepare(
        'SELECT * FROM leads WHERE status = ? ORDER BY created_at DESC LIMIT ? OFFSET ?'
      ).all(status, Number(limit), Number(offset))
      
      const countResult = db.prepare('SELECT COUNT(*) as total FROM leads WHERE status = ?').get(status)
      total = countResult?.total || 0
    } else {
      leads = db.prepare(
        'SELECT * FROM leads ORDER BY created_at DESC LIMIT ? OFFSET ?'
      ).all(Number(limit), Number(offset))
      
      const countResult = db.prepare('SELECT COUNT(*) as total FROM leads').get()
      total = countResult?.total || 0
    }

    res.json({ leads, total })
  } catch (error) {
    console.error('Get leads error:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

// GET /api/leads/export - Export leads to CSV (protected)
router.get('/export', authenticateToken, (req, res) => {
  try {
    const leads = db.prepare(
      'SELECT id, name, phone, status, created_at FROM leads ORDER BY created_at DESC'
    ).all()

    const statusMap = {
      new: 'Новая',
      processed: 'Обработана',
      cancelled: 'Отменена'
    }

    const data = leads.map(lead => ({
      'ID': lead.id,
      'Имя': lead.name,
      'Телефон': lead.phone,
      'Статус': statusMap[lead.status] || lead.status,
      'Дата заявки': new Date(lead.created_at).toLocaleString('ru-RU')
    }))

    const parser = new Parser()
    const csv = parser.parse(data)

    res.setHeader('Content-Type', 'text/csv; charset=utf-8')
    res.setHeader('Content-Disposition', 'attachment; filename=leads.csv')
    res.send('\ufeff' + csv) // BOM for Excel compatibility
  } catch (error) {
    console.error('Export leads error:', error)
    res.status(500).json({ error: 'Ошибка экспорта' })
  }
})

// PATCH /api/leads/:id - Update lead status (protected)
router.patch('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params
    const { status } = req.body

    if (!['new', 'processed', 'cancelled'].includes(status)) {
      return res.status(400).json({ error: 'Некорректный статус' })
    }

    const result = db.prepare(
      'UPDATE leads SET status = ? WHERE id = ?'
    ).run(status, id)

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Заявка не найдена' })
    }

    res.json({ message: 'Статус обновлён' })
  } catch (error) {
    console.error('Update lead error:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

// DELETE /api/leads/:id - Delete lead (protected)
router.delete('/:id', authenticateToken, (req, res) => {
  try {
    const { id } = req.params

    const result = db.prepare('DELETE FROM leads WHERE id = ?').run(id)

    if (result.changes === 0) {
      return res.status(404).json({ error: 'Заявка не найдена' })
    }

    res.json({ message: 'Заявка удалена' })
  } catch (error) {
    console.error('Delete lead error:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

export default router
