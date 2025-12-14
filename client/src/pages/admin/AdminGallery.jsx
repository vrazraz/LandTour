import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import axios from 'axios'
import { 
  LayoutDashboard, 
  FileText, 
  Image, 
  Users, 
  LogOut,
  Upload,
  Trash2,
  Eye,
  EyeOff
} from 'lucide-react'
import './Admin.css'

function AdminGallery() {
  const navigate = useNavigate()
  const location = useLocation()
  const fileInputRef = useRef(null)
  const [images, setImages] = useState([])
  const [loading, setLoading] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [dragActive, setDragActive] = useState(false)

  useEffect(() => {
    fetchImages()
  }, [])

  const fetchImages = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const response = await axios.get('/api/content', {
        headers: { Authorization: `Bearer ${token}` }
      })
      setImages(response.data.gallery || [])
    } catch (error) {
      console.error('Error fetching images:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleUpload = async (files) => {
    if (!files || files.length === 0) return

    setUploading(true)
    const token = localStorage.getItem('adminToken')

    for (const file of files) {
      const formData = new FormData()
      formData.append('image', file)

      try {
        const response = await axios.post('/api/upload', formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'multipart/form-data'
          }
        })

        setImages(prev => [...prev, response.data])
      } catch (error) {
        console.error('Error uploading file:', error)
        alert(`Ошибка загрузки: ${file.name}`)
      }
    }

    setUploading(false)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Удалить это изображение?')) return

    try {
      const token = localStorage.getItem('adminToken')
      await axios.delete(`/api/upload/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setImages(prev => prev.filter(img => img.id !== id))
    } catch (error) {
      console.error('Error deleting image:', error)
      alert('Ошибка удаления')
    }
  }

  const handleToggle = async (id) => {
    try {
      const token = localStorage.getItem('adminToken')
      const response = await axios.patch(`/api/upload/${id}/toggle`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      setImages(prev => prev.map(img => 
        img.id === id ? { ...img, is_active: response.data.is_active } : img
      ))
    } catch (error) {
      console.error('Error toggling image:', error)
    }
  }

  const handleDrag = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true)
    } else if (e.type === 'dragleave') {
      setDragActive(false)
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    e.stopPropagation()
    setDragActive(false)
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleUpload(Array.from(e.dataTransfer.files))
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUsername')
    navigate('/admin/login')
  }

  const isActive = (path) => location.pathname === path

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
            <Image />
            Управление галереей
          </h1>

          {/* Upload Zone */}
          <div 
            className={`upload-zone ${dragActive ? 'upload-zone--active' : ''}`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <div className="upload-zone__icon">
              <Upload size={32} />
            </div>
            <p className="upload-zone__text">
              {uploading ? 'Загрузка...' : 'Перетащите изображения сюда или кликните для выбора'}
            </p>
            <p className="upload-zone__hint">
              Поддерживаемые форматы: JPG, PNG, WebP, GIF. Макс. размер: 10MB
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              onChange={(e) => handleUpload(Array.from(e.target.files))}
              style={{ display: 'none' }}
            />
          </div>

          {/* Gallery Grid */}
          <div className="admin-card" style={{ marginTop: 'var(--space-xl)' }}>
            <h3 className="admin-card__title">Загруженные изображения ({images.length})</h3>
            
            {loading ? (
              <p style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--color-stone)' }}>
                Загрузка...
              </p>
            ) : images.length === 0 ? (
              <p style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--color-stone)' }}>
                Изображения ещё не загружены
              </p>
            ) : (
              <div className="gallery-admin-grid">
                {images.map(image => (
                  <div 
                    key={image.id} 
                    className="gallery-admin-item"
                    style={{ opacity: image.is_active === 0 ? 0.5 : 1 }}
                  >
                    <img 
                      src={`/uploads/${image.filename}`} 
                      alt={image.original_name}
                    />
                    <div className="gallery-admin-item__actions">
                      <button 
                        className="gallery-admin-item__btn"
                        onClick={() => handleToggle(image.id)}
                        title={image.is_active ? 'Скрыть' : 'Показать'}
                      >
                        {image.is_active === 0 ? <EyeOff size={16} /> : <Eye size={16} />}
                      </button>
                      <button 
                        className="gallery-admin-item__btn gallery-admin-item__btn--delete"
                        onClick={() => handleDelete(image.id)}
                        title="Удалить"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default AdminGallery



