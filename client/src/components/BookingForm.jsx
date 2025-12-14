import { useState } from 'react'
import axios from 'axios'
import InputMask from 'react-input-mask'
import { Send, Calendar, MapPin } from 'lucide-react'
import './BookingForm.css'

function BookingForm({ content, onSuccess }) {
  const [formData, setFormData] = useState({
    name: '',
    phone: ''
  })
  const [privacyConsent, setPrivacyConsent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!formData.name.trim()) {
      setError('Введите ваше имя')
      return
    }

    const cleanPhone = formData.phone.replace(/\D/g, '')
    if (cleanPhone.length < 11) {
      setError('Введите корректный номер телефона')
      return
    }

    if (!privacyConsent) {
      setError('Необходимо согласие на обработку персональных данных')
      return
    }

    setLoading(true)
    setError('')

    try {
      await axios.post('/api/leads', {
        name: formData.name.trim(),
        phone: formData.phone
      })
      
      setFormData({ name: '', phone: '' })
      onSuccess?.()
    } catch (err) {
      setError(err.response?.data?.error || 'Ошибка отправки. Попробуйте позже.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="booking-form">
      <div className="booking-form__header">
        <h3 className="booking-form__title">Забронировать место</h3>
        <p className="booking-form__subtitle">
          Оставьте заявку и мы свяжемся с вами
        </p>
      </div>

      <div className="booking-form__tour-info">
        <div className="booking-form__tour-item">
          <Calendar size={18} />
          <span>{content?.tour_dates || '06 - 08 января 2025'}</span>
        </div>
        <div className="booking-form__tour-item">
          <MapPin size={18} />
          <span>Адыгея</span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label className="form-label" htmlFor="modal-name">
            Ваше имя
          </label>
          <input
            type="text"
            id="modal-name"
            name="name"
            className="form-input"
            placeholder="Как к вам обращаться?"
            value={formData.name}
            onChange={handleChange}
            disabled={loading}
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="modal-phone">
            Телефон
          </label>
          <InputMask
            mask="+7 (999) 999-99-99"
            type="tel"
            id="modal-phone"
            name="phone"
            className="form-input"
            placeholder="+7 (___) ___-__-__"
            value={formData.phone}
            onChange={handleChange}
            disabled={loading}
          />
        </div>

        {error && <p className="booking-form__error">{error}</p>}

        <button 
          type="submit" 
          className="btn btn--primary btn--large booking-form__submit"
          disabled={loading}
        >
          {loading ? (
            'Отправка...'
          ) : (
            <>
              <Send size={18} />
              Отправить заявку
            </>
          )}
        </button>

        <div className="form-group-checkbox">
          <input
            type="checkbox"
            id="privacy-consent-booking"
            name="privacy-consent-booking"
            className="form-checkbox"
            checked={privacyConsent}
            onChange={() => setPrivacyConsent(!privacyConsent)}
          />
          <label htmlFor="privacy-consent-booking" className="form-label-checkbox">
            Я согласен на <a href="/privacy-policy.html" target="_blank" rel="noopener noreferrer">обработку моих персональных данных</a>
          </label>
        </div>
      </form>
    </div>
  )
}

export default BookingForm



