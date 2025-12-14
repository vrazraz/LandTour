import express from 'express'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import db, { saveDatabase } from '../database/init.js'
import { JWT_SECRET } from '../middleware/auth.js'

const router = express.Router()

// POST /api/auth/login
router.post('/login', (req, res) => {
  try {
    const { username, password } = req.body

    if (!username || !password) {
      return res.status(400).json({ error: 'Введите логин и пароль' })
    }

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username)

    if (!user) {
      return res.status(401).json({ error: 'Неверный логин или пароль' })
    }

    const validPassword = bcrypt.compareSync(password, user.password)

    if (!validPassword) {
      return res.status(401).json({ error: 'Неверный логин или пароль' })
    }

    const token = jwt.sign(
      { id: user.id, username: user.username },
      JWT_SECRET,
      { expiresIn: '24h' }
    )

    res.json({ token, username: user.username })
  } catch (error) {
    console.error('Login error:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

// POST /api/auth/change-password
router.post('/change-password', (req, res) => {
  try {
    const { username, currentPassword, newPassword } = req.body

    const user = db.prepare('SELECT * FROM users WHERE username = ?').get(username)

    if (!user || !bcrypt.compareSync(currentPassword, user.password)) {
      return res.status(401).json({ error: 'Неверный текущий пароль' })
    }

    const hashedPassword = bcrypt.hashSync(newPassword, 10)
    db.prepare('UPDATE users SET password = ? WHERE id = ?').run(hashedPassword, user.id)
    saveDatabase()

    res.json({ message: 'Пароль успешно изменён' })
  } catch (error) {
    console.error('Change password error:', error)
    res.status(500).json({ error: 'Ошибка сервера' })
  }
})

export default router
