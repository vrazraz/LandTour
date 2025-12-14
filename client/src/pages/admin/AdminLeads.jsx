import { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import axios from 'axios'
import { 
  LayoutDashboard, 
  FileText, 
  Image, 
  Users, 
  LogOut,
  Download,
  Check,
  X,
  Clock,
  Trash2
} from 'lucide-react'
import './Admin.css'

function AdminLeads() {
  const navigate = useNavigate()
  const location = useLocation()
  const [leads, setLeads] = useState([])
  const [total, setTotal] = useState(0)
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchLeads()
  }, [filter])

  const fetchLeads = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const response = await axios.get(`/api/leads?status=${filter}&limit=100`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setLeads(response.data.leads)
      setTotal(response.data.total)
    } catch (error) {
      console.error('Error fetching leads:', error)
      if (error.response?.status === 401 || error.response?.status === 403) {
        handleLogout()
      }
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id, status) => {
    try {
      const token = localStorage.getItem('adminToken')
      await axios.patch(`/api/leads/${id}`, { status }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      
      setLeads(prev => prev.map(lead => 
        lead.id === id ? { ...lead, status } : lead
      ))
    } catch (error) {
      console.error('Error updating status:', error)
    }
  }

  const deleteLead = async (id) => {
    if (!confirm('Удалить эту заявку?')) return

    try {
      const token = localStorage.getItem('adminToken')
      await axios.delete(`/api/leads/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setLeads(prev => prev.filter(lead => lead.id !== id))
      setTotal(prev => prev - 1)
    } catch (error) {
      console.error('Error deleting lead:', error)
    }
  }

  const exportToCSV = async () => {
    try {
      const token = localStorage.getItem('adminToken')
      const response = await axios.get('/api/leads/export', {
        headers: { Authorization: `Bearer ${token}` },
        responseType: 'blob'
      })

      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `leads_${new Date().toISOString().split('T')[0]}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
    } catch (error) {
      console.error('Error exporting:', error)
      alert('Ошибка экспорта')
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('adminToken')
    localStorage.removeItem('adminUsername')
    navigate('/admin/login')
  }

  const isActive = (path) => location.pathname === path

  const statusCounts = {
    all: total,
    new: leads.filter(l => l.status === 'new').length,
    processed: leads.filter(l => l.status === 'processed').length,
    cancelled: leads.filter(l => l.status === 'cancelled').length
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
            <Users />
            Заявки на тур
          </h1>

          <div className="admin-toolbar">
            <div className="admin-toolbar__filters">
              <button 
                className={`filter-btn ${filter === 'all' ? 'filter-btn--active' : ''}`}
                onClick={() => setFilter('all')}
              >
                Все ({statusCounts.all})
              </button>
              <button 
                className={`filter-btn ${filter === 'new' ? 'filter-btn--active' : ''}`}
                onClick={() => setFilter('new')}
              >
                <Clock size={14} />
                Новые
              </button>
              <button 
                className={`filter-btn ${filter === 'processed' ? 'filter-btn--active' : ''}`}
                onClick={() => setFilter('processed')}
              >
                <Check size={14} />
                Обработанные
              </button>
              <button 
                className={`filter-btn ${filter === 'cancelled' ? 'filter-btn--active' : ''}`}
                onClick={() => setFilter('cancelled')}
              >
                <X size={14} />
                Отменённые
              </button>
            </div>

            <button className="btn btn--outline" onClick={exportToCSV}>
              <Download size={18} />
              Экспорт в CSV
            </button>
          </div>

          <div className="admin-card">
            {loading ? (
              <p style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--color-stone)' }}>
                Загрузка...
              </p>
            ) : leads.length === 0 ? (
              <p style={{ textAlign: 'center', padding: 'var(--space-xl)', color: 'var(--color-stone)' }}>
                {filter === 'all' ? 'Заявок пока нет' : 'Нет заявок с таким статусом'}
              </p>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Имя</th>
                    <th>Телефон</th>
                    <th>Статус</th>
                    <th>Дата</th>
                    <th>Действия</th>
                  </tr>
                </thead>
                <tbody>
                  {leads.map(lead => (
                    <tr key={lead.id}>
                      <td>#{lead.id}</td>
                      <td>{lead.name}</td>
                      <td>
                        <a href={`tel:${lead.phone}`} style={{ color: 'var(--color-forest)' }}>
                          {lead.phone}
                        </a>
                      </td>
                      <td>
                        <select
                          value={lead.status}
                          onChange={(e) => updateStatus(lead.id, e.target.value)}
                          className={`status-badge status-badge--${lead.status}`}
                          style={{ 
                            border: 'none', 
                            cursor: 'pointer',
                            background: 'transparent',
                            fontWeight: 500
                          }}
                        >
                          <option value="new">Новая</option>
                          <option value="processed">Обработана</option>
                          <option value="cancelled">Отменена</option>
                        </select>
                      </td>
                      <td>
                        {new Date(lead.created_at).toLocaleString('ru-RU', {
                          day: '2-digit',
                          month: '2-digit',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </td>
                      <td>
                        <div className="action-buttons">
                          <button 
                            className="action-btn"
                            onClick={() => updateStatus(lead.id, 'processed')}
                            title="Отметить как обработанную"
                          >
                            <Check size={18} />
                          </button>
                          <button 
                            className="action-btn action-btn--danger"
                            onClick={() => deleteLead(lead.id)}
                            title="Удалить"
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default AdminLeads



