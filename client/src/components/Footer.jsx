import { Instagram, Send, Phone } from 'lucide-react'
import './Footer.css'

function Footer({ content }) {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__content">
          <div className="footer__brand">
            <span className="footer__logo">Travel Lab</span>
            <p className="footer__tagline">
              Авторские путешествия с душой
            </p>
          </div>

          <div className="footer__social">
            {content?.telegram && (
              <a 
                href={content.telegram} 
                target="_blank" 
                rel="noopener noreferrer"
                className="footer__social-link"
                aria-label="Telegram"
              >
                <Send size={20} />
              </a>
            )}
            {content?.whatsapp && (
              <a 
                href={content.whatsapp} 
                target="_blank" 
                rel="noopener noreferrer"
                className="footer__social-link"
                aria-label="WhatsApp"
              >
                <Phone size={20} />
              </a>
            )}
            {content?.instagram && (
              <a 
                href={content.instagram} 
                target="_blank" 
                rel="noopener noreferrer"
                className="footer__social-link"
                aria-label="Instagram"
              >
                <Instagram size={20} />
              </a>
            )}
          </div>

          <p className="footer__copyright">
            © {currentYear} Travel Lab. Все права защищены.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer



