import { useState } from 'react'
import axios from 'axios'
import InputMask from 'react-input-mask'
import { Send, Phone, MessageCircle } from 'lucide-react'
import './ContactForm.css'

function ContactForm({ content, onSuccess }) {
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
    <section id="contact" className="section section--forest contact">
      <div className="container">
        <div className="contact__grid">
          <div className="contact__info">
            <h2 className="contact__title">
              {content?.form_title || 'Оставьте заявку на «Дыхание гор»'}
            </h2>
            <p className="contact__subtitle">
              {content?.form_subtitle || 'Мы свяжемся с вами и отправим всю подробную информацию'}
            </p>

            <div className="contact__links">
              <a href={`tel:${content?.phone || '+79991234567'}`} className="contact__link">
                <Phone size={20} />
                <span>{content?.phone || '+7 (999) 123-45-67'}</span>
              </a>
              
              {content?.telegram && (
                <a href={content.telegram} target="_blank" rel="noopener noreferrer" className="contact__link">
                  <MessageCircle size={20} />
                  <span>Telegram</span>
                </a>
              )}
              
              {content?.whatsapp && (
                <a href={content.whatsapp} target="_blank" rel="noopener noreferrer" className="contact__link">
                  <MessageCircle size={20} />
                  <span>WhatsApp</span>
                </a>
              )}
            </div>
          </div>

          <form className="contact__form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label form-label--light" htmlFor="name">
                Ваше имя
              </label>
              <input
                type="text"
                id="name"
                name="name"
                className="form-input"
                placeholder="Как к вам обращаться?"
                value={formData.name}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label className="form-label form-label--light" htmlFor="phone">
                Телефон
              </label>
              <InputMask
                mask="+7 (999) 999-99-99"
                type="tel"
                id="phone"
                name="phone"
                className="form-input"
                placeholder="+7 (___) ___-__-__"
                value={formData.phone}
                onChange={handleChange}
                disabled={loading}
              />
            </div>

            {error && <p className="contact__error">{error}</p>}

            <button 
              type="submit" 
              className="btn btn--primary btn--large contact__submit"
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
                id="privacy-consent"
                name="privacy-consent"
                className="form-checkbox"
                checked={privacyConsent}
                onChange={() => setPrivacyConsent(!privacyConsent)}
              />
              <label htmlFor="privacy-consent" className="form-label-checkbox">
                Я согласен на <a href="/privacy-policy.html" target="_blank" rel="noopener noreferrer">обработку моих персональных данных</a>
              </label>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}

export default ContactForm


