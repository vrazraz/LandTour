import initSqlJs from 'sql.js'
import bcrypt from 'bcryptjs'
import path from 'path'
import fs from 'fs'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dbPath = path.join(__dirname, 'database.sqlite')

let db = null

async function initSqlJsDb() {
  const SQL = await initSqlJs()
  
  // Load existing database or create new one
  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath)
    db = new SQL.Database(buffer)
  } else {
    db = new SQL.Database()
  }
  
  return db
}

export async function initDatabase() {
  if (!db) {
    db = await initSqlJsDb()
  }

  // Create tables
  db.run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS content (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE NOT NULL,
      value TEXT NOT NULL,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS gallery (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0,
      is_active INTEGER DEFAULT 1,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  db.run(`
    CREATE TABLE IF NOT EXISTS leads (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      phone TEXT NOT NULL,
      status TEXT DEFAULT 'new',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `)

  // Check if admin user exists
  const adminResult = db.exec("SELECT id FROM users WHERE username = 'admin'")
  
  if (adminResult.length === 0 || adminResult[0].values.length === 0) {
    const hashedPassword = bcrypt.hashSync('admin123', 10)
    db.run('INSERT INTO users (username, password) VALUES (?, ?)', ['admin', hashedPassword])
    console.log('Admin user created: admin / admin123')
  }

  // Initialize default content if empty
  const contentResult = db.exec('SELECT COUNT(*) as count FROM content')
  const contentCount = contentResult[0]?.values[0]?.[0] || 0
  
  if (contentCount === 0) {
    const defaultContent = [
      { key: 'hero_title', value: 'Авторский тур в Адыгею «Дыхание гор»' },
      { key: 'hero_subtitle', value: 'Полная перезагрузка в объятиях природы и тишины' },
      { key: 'tour_dates', value: '06 - 08 января 2025' },
      { key: 'tour_dates_detail', value: 'Вторник — Четверг' },
      { key: 'price', value: '45 000' },
      { key: 'price_note', value: 'Группа до 10 человек! Успейте забронировать' },
      { key: 'about_title', value: 'Что вас ждет?' },
      { key: 'about_accent', value: 'Уникальная возможность совместить отдых в горах с погружением в гастро-культуру' },
      { key: 'program_title', value: 'Программа путешествия' },
      { key: 'included_title', value: 'Что включено' },
      { key: 'form_title', value: 'Оставьте заявку на «Дыхание гор»' },
      { key: 'form_subtitle', value: 'Мы свяжемся с вами и отправим всю подробную информацию' },
      { key: 'phone', value: '+7 (999) 123-45-67' },
      { key: 'telegram', value: 'https://t.me/travellab' },
      { key: 'whatsapp', value: 'https://wa.me/79991234567' },
      { key: 'instagram', value: 'https://instagram.com/travellab' },
      
      // Benefits
      { key: 'benefit_1_title', value: 'Полная перезагрузка' },
      { key: 'benefit_1_text', value: 'Отключитесь от суеты и восстановите силы в окружении величественных гор' },
      { key: 'benefit_2_title', value: 'Гастрономические открытия' },
      { key: 'benefit_2_text', value: 'Авторская кухня от шеф-повара с использованием локальных продуктов' },
      { key: 'benefit_3_title', value: 'Комфорт и безопасность' },
      { key: 'benefit_3_text', value: 'Опытный гид, продуманная логистика и уютное размещение' },
      { key: 'benefit_4_title', value: 'Рефлексия и планы' },
      { key: 'benefit_4_text', value: 'Время для себя: подвести итоги года и построить планы на будущее' },
      
      // Program days
      { key: 'day_1_title', value: 'День 1: Знакомство' },
      { key: 'day_1_activities', value: 'Встреча в Краснодаре, трансфер в горы, заселение, приветственный ужин от шефа, знакомство с группой у камина' },
      { key: 'day_2_title', value: 'День 2: Погружение' },
      { key: 'day_2_activities', value: 'Завтрак, поход на плато Лаго-Наки, обед-пикник с видом на Фишт и Оштен, посещение пещер, баня/чан, гастро-ужин' },
      { key: 'day_3_title', value: 'День 3: Завершение' },
      { key: 'day_3_activities', value: 'Поздний завтрак, прогулка, дегустация местных сыров и вин, обед, трансфер в Краснодар' },
      
      // Included items
      { key: 'included_items', value: JSON.stringify([
        'Трансфер из Краснодара и обратно',
        'Проживание в уютном гостевом доме',
        'Питание от шеф-повара (завтрак, обед, ужин)',
        'Экскурсии с профессиональным гидом',
        'Посещение бани/чана',
        'Дегустации локальных продуктов',
        'Страховка на время тура'
      ]) }
    ]

    for (const item of defaultContent) {
      db.run('INSERT INTO content (key, value) VALUES (?, ?)', [item.key, item.value])
    }
    
    console.log('Default content initialized')
  }

  // Save database to file
  saveDatabase()
  
  console.log('Database initialized successfully')
}

export function saveDatabase() {
  if (db) {
    const data = db.export()
    const buffer = Buffer.from(data)
    fs.writeFileSync(dbPath, buffer)
  }
}

export function getDb() {
  return db
}

// Helper functions to match better-sqlite3 style API
export const dbHelpers = {
  prepare: (sql) => ({
    run: (...params) => {
      db.run(sql, params)
      saveDatabase()
      return { lastInsertRowid: db.exec('SELECT last_insert_rowid()')[0]?.values[0]?.[0], changes: db.getRowsModified() }
    },
    get: (...params) => {
      const result = db.exec(sql, params)
      if (result.length === 0 || result[0].values.length === 0) return undefined
      const columns = result[0].columns
      const values = result[0].values[0]
      const obj = {}
      columns.forEach((col, i) => obj[col] = values[i])
      return obj
    },
    all: (...params) => {
      const result = db.exec(sql, params)
      if (result.length === 0) return []
      const columns = result[0].columns
      return result[0].values.map(row => {
        const obj = {}
        columns.forEach((col, i) => obj[col] = row[i])
        return obj
      })
    }
  }),
  exec: (sql) => {
    db.run(sql)
    saveDatabase()
  },
  transaction: (fn) => (items) => {
    fn(items)
    saveDatabase()
  }
}

export default dbHelpers
