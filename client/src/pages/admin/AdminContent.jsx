import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import axios from 'axios'
import { 
  LayoutDashboard, 
  FileText, 
  Image, 
  Users, 
  LogOut,
  Save,
  Plus,
  Trash2
} from 'lucide-react'
import './Admin.css'

function AdminContent() {
  const navigate = useNavigate()
  const location = useLocation()
  const [content, setContent] = useState({})
  const [includedItems, setIncludedItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetchContent()
  }, [])

  const fetchContent = async () => {
    try {
      const response = await axios.get('/api/content')
      setContent(response.data)
      setIncludedItems(response.data.included_items || [])
    } catch (error) {
      console.error('Error fetching content:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (key, value) => {
    setContent(prev => ({ ...prev, [key]: value }))
    setSaved(false)
  }

  const handleIncludedChange = (index, value) => {
    const newItems = [...includedItems]
    newItems[index] = value
    setIncludedItems(newItems)
    setSaved(false)
  }

  const addIncludedItem = () => {
    setIncludedItems([...includedItems, ''])
    setSaved(false)
  }

  const removeIncludedItem = (index) => {
    setIncludedItems(includedItems.filter((_, i) => i !== index))
    setSaved(false)
  }

  const handleSave = async () => {
    setSaving(true)
    try {
      const token = localStorage.getItem('adminToken')
      const dataToSave = {
        ...content,
        included_items: includedItems.filter(item => item.trim())
      }

      await axios.put('/api/content', dataToSave, {
        headers: { Authorization: `Bearer ${token}` }
      })

      setSaved(true)
      setTimeout(() => setSaved(false), 3000)
    } catch (error) {
      console.error('Error saving content:', error)
      alert('Ошибка сохранения')
    } finally {
      setSaving(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUsername')
    navigate('/admin/login')
  }

  const isActive = (path) => location.pathname === path

  if (loading) {
    return <div className="admin-layout"><div className="container" style={{ padding: '4rem', textAlign: 'center' }}>Загрузка...</div></div>
  }

  return (
    <div className="admin-layout">
      <header className="admin-header">
        <div className="container admin-header__content">
          <div className="admin-header__brand">
            <span className="admin-header__title">Travel Lab Admin</span>
          </div>

          <nav className="admin-header__nav">
            <Link to="/admin" className={`admin-header__link ${isActive('/admin') ? 'admin-header__link--active' : ''}`}>
              <LayoutDashboard size={18} />
              <span>Главная</span>
            </Link>
            <Link to="/admin/content" className={`admin-header__link ${isActive('/admin/content') ? 'admin-header__link--active' : ''}`}>
              <FileText size={18} />
              <span>Контент</span>
            </Link>
            <Link to="/admin/gallery" className={`admin-header__link ${isActive('/admin/gallery') ? 'admin-header__link--active' : ''}`}>
              <Image size={18} />
              <span>Галерея</span>
            </Link>
            <Link to="/admin/leads" className={`admin-header__link ${isActive('/admin/leads') ? 'admin-header__link--active' : ''}`}>
              <Users size={18} />
              <span>Заявки</span>
            </Link>
            <button onClick={handleLogout} className="admin-header__link admin-header__logout">
              <LogOut size={18} />
              <span>Выход</span>
            </button>
          </nav>
        </div>
      </header>

      <main className="admin-content">
        <div className="container">
          <h1 className="admin-page-title">
            <FileText />
            Редактирование контента
          </h1>

          {/* Hero Section */}
          <div className="admin-card">
            <h3 className="admin-card__title">Главный экран (Hero)</h3>
            <div className="admin-form-grid">
              <div className="form-group form-group--full">
                <label className="form-label">Заголовок</label>
                <input
                  type="text"
                  className="form-input"
                  value={content.hero_title || ''}
                  onChange={(e) => handleChange('hero_title', e.target.value)}
                />
              </div>
              <div className="form-group form-group--full">
                <label className="form-label">Подзаголовок (УТП)</label>
                <input
                  type="text"
                  className="form-input"
                  value={content.hero_subtitle || ''}
                  onChange={(e) => handleChange('hero_subtitle', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Даты тура</label>
                <input
                  type="text"
                  className="form-input"
                  value={content.tour_dates || ''}
                  onChange={(e) => handleChange('tour_dates', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Дни недели</label>
                <input
                  type="text"
                  className="form-input"
                  value={content.tour_dates_detail || ''}
                  onChange={(e) => handleChange('tour_dates_detail', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Benefits Section */}
          <div className="admin-card">
            <h3 className="admin-card__title">Преимущества (Что вас ждет)</h3>
            <div className="admin-form-grid">
              {[1, 2, 3, 4].map(num => (
                <div key={num} className="form-group">
                  <label className="form-label">Преимущество {num}</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Заголовок"
                    value={content[`benefit_${num}_title`] || ''}
                    onChange={(e) => handleChange(`benefit_${num}_title`, e.target.value)}
                    style={{ marginBottom: '0.5rem' }}
                  />
                  <textarea
                    className="form-input"
                    placeholder="Описание"
                    rows={2}
                    value={content[`benefit_${num}_text`] || ''}
                    onChange={(e) => handleChange(`benefit_${num}_text`, e.target.value)}
                  />
                </div>
              ))}
              <div className="form-group form-group--full">
                <label className="form-label">Акцентный текст</label>
                <textarea
                  className="form-input"
                  rows={2}
                  value={content.about_accent || ''}
                  onChange={(e) => handleChange('about_accent', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Program Section */}
          <div className="admin-card">
            <h3 className="admin-card__title">Программа тура</h3>
            <div className="admin-form-grid">
              {[1, 2, 3].map(num => (
                <div key={num} className="form-group form-group--full">
                  <label className="form-label">День {num}</label>
                  <input
                    type="text"
                    className="form-input"
                    placeholder="Заголовок дня"
                    value={content[`day_${num}_title`] || ''}
                    onChange={(e) => handleChange(`day_${num}_title`, e.target.value)}
                    style={{ marginBottom: '0.5rem' }}
                  />
                  <textarea
                    className="form-input"
                    placeholder="Активности (через запятую)"
                    rows={2}
                    value={content[`day_${num}_activities`] || ''}
                    onChange={(e) => handleChange(`day_${num}_activities`, e.target.value)}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Pricing Section */}
          <div className="admin-card">
            <h3 className="admin-card__title">Стоимость</h3>
            <div className="admin-form-grid">
              <div className="form-group">
                <label className="form-label">Цена (только цифры)</label>
                <input
                  type="text"
                  className="form-input"
                  value={content.price || ''}
                  onChange={(e) => handleChange('price', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Примечание к цене</label>
                <input
                  type="text"
                  className="form-input"
                  value={content.price_note || ''}
                  onChange={(e) => handleChange('price_note', e.target.value)}
                />
              </div>
            </div>
          </div>

          {/* Included Items */}
          <div className="admin-card">
            <h3 className="admin-card__title">Что включено в тур</h3>
            {includedItems.map((item, index) => (
              <div key={index} className="form-group" style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                <input
                  type="text"
                  className="form-input"
                  value={item}
                  onChange={(e) => handleIncludedChange(index, e.target.value)}
                  placeholder={`Пункт ${index + 1}`}
                />
                <button 
                  type="button"
                  className="action-btn action-btn--danger"
                  onClick={() => removeIncludedItem(index)}
                >
                  <Trash2 size={18} />
                </button>
              </div>
            ))}
            <button 
              type="button"
              className="btn btn--outline"
              onClick={addIncludedItem}
              style={{ marginTop: '0.5rem' }}
            >
              <Plus size={18} />
              Добавить пункт
            </button>
          </div>

          {/* Contact Info */}
          <div className="admin-card">
            <h3 className="admin-card__title">Контактная информация</h3>
            <div className="admin-form-grid">
              <div className="form-group">
                <label className="form-label">Телефон</label>
                <input
                  type="text"
                  className="form-input"
                  value={content.phone || ''}
                  onChange={(e) => handleChange('phone', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Telegram</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="https://t.me/..."
                  value={content.telegram || ''}
                  onChange={(e) => handleChange('telegram', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">WhatsApp</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="https://wa.me/..."
                  value={content.whatsapp || ''}
                  onChange={(e) => handleChange('whatsapp', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label className="form-label">Instagram</label>
                <input
                  type="text"
                  className="form-input"
                  placeholder="https://instagram.com/..."
                  value={content.instagram || ''}
                  onChange={(e) => handleChange('instagram', e.target.value)}
                />
              </div>
            </div>
          </div>

          <button 
            className={`btn btn--primary admin-save-btn ${saved ? 'btn--success' : ''}`}
            onClick={handleSave}
            disabled={saving}
          >
            <Save size={18} />
            {saving ? 'Сохранение...' : saved ? 'Сохранено!' : 'Сохранить изменения'}
          </button>
        </div>
      </main>
    </div>
  )
}

export default AdminContent



