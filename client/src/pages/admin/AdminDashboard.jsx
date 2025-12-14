import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import axios from 'axios'
import { 
  LayoutDashboard, 
  FileText, 
  Image, 
  Users, 
  LogOut,
  ExternalLink,
  Bell,
  TrendingUp
} from 'lucide-react'
import './Admin.css'

function AdminDashboard() {
  const navigate = useNavigate()
  const location = useLocation()
  const [stats, setStats] = useState({
    totalLeads: 0,
    newLeads: 0,
    galleryCount: 0
  })
  const [recentLeads, setRecentLeads] = useState([])
  const username = localStorage.getItem('adminUsername') || 'Администратор'

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const headers = { Authorization: `Bearer ${token}` }

      const [leadsRes, contentRes] = await Promise.all([
        axios.get('/api/leads?limit=5', { headers }),
        axios.get('/api/content')
      ])

      const allLeads = leadsRes.data.leads
      const newLeads = allLeads.filter(lead => lead.status === 'new')

      setStats({
        totalLeads: leadsRes.data.total,
        newLeads: newLeads.length,
        galleryCount: contentRes.data.gallery?.length || 0
      })

      setRecentLeads(allLeads.slice(0, 5))
    } catch (error) {
      console.error('Error fetching stats:', error)
      if (error.response?.status === 401 || error.response?.status === 403) {
        handleLogout()
      }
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
            <Link 
              to="/admin" 
              className={`admin-header__link ${isActive('/admin') ? 'admin-header__link--active' : ''}`}
            >
              <LayoutDashboard size={18} />
              <span>Главная</span>
            </Link>
            <Link 
              to="/admin/content" 
              className={`admin-header__link ${isActive('/admin/content') ? 'admin-header__link--active' : ''}`}
            >
              <FileText size={18} />
              <span>Контент</span>
            </Link>
            <Link 
              to="/admin/gallery" 
              className={`admin-header__link ${isActive('/admin/gallery') ? 'admin-header__link--active' : ''}`}
            >
              <Image size={18} />
              <span>Галерея</span>
            </Link>
            <Link 
              to="/admin/leads" 
              className={`admin-header__link ${isActive('/admin/leads') ? 'admin-header__link--active' : ''}`}
            >
              <Users size={18} />
              <span>Заявки</span>
              {stats.newLeads > 0 && (
                <span className="status-badge status-badge--new">{stats.newLeads}</span>
              )}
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
            <LayoutDashboard />
            Добро пожаловать, {username}!
          </h1>

          <div className="dashboard-stats">
            <div className="stat-card">
              <div className="stat-card__icon">
                <Users size={24} />
              </div>
              <div>
                <div className="stat-card__value">{stats.totalLeads}</div>
                <div className="stat-card__label">Всего заявок</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card__icon">
                <Bell size={24} />
              </div>
              <div>
                <div className="stat-card__value">{stats.newLeads}</div>
                <div className="stat-card__label">Новых заявок</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card__icon">
                <Image size={24} />
              </div>
              <div>
                <div className="stat-card__value">{stats.galleryCount}</div>
                <div className="stat-card__label">Фото в галерее</div>
              </div>
            </div>

            <div className="stat-card">
              <div className="stat-card__icon">
                <TrendingUp size={24} />
              </div>
              <div>
                <a href="/" target="_blank" rel="noopener noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  Открыть сайт <ExternalLink size={14} />
                </a>
                <div className="stat-card__label">Посмотреть лендинг</div>
              </div>
            </div>
          </div>

          <div className="admin-card">
            <h3 className="admin-card__title">Последние заявки</h3>
            
            {recentLeads.length > 0 ? (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>Имя</th>
                    <th>Телефон</th>
                    <th>Статус</th>
                    <th>Дата</th>
                  </tr>
                </thead>
                <tbody>
                  {recentLeads.map(lead => (
                    <tr key={lead.id}>
                      <td>{lead.name}</td>
                      <td>{lead.phone}</td>
                      <td>
                        <span className={`status-badge status-badge--${lead.status}`}>
                          {lead.status === 'new' && 'Новая'}
                          {lead.status === 'processed' && 'Обработана'}
                          {lead.status === 'cancelled' && 'Отменена'}
                        </span>
                      </td>
                      <td>{new Date(lead.created_at).toLocaleDateString('ru-RU')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: 'var(--color-stone)', textAlign: 'center', padding: 'var(--space-lg)' }}>
                Заявок пока нет
              </p>
            )}

            {recentLeads.length > 0 && (
              <div style={{ marginTop: 'var(--space-md)', textAlign: 'center' }}>
                <Link to="/admin/leads" className="btn btn--outline">
                  Все заявки
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default AdminDashboard



