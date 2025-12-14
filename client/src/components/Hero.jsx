import { Calendar, MapPin } from 'lucide-react'
import './Hero.css'

function Hero({ content, onBookClick }) {
  return (
    <section className="hero">
      <div className="hero__background">
        <img 
          src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1920&q=80" 
          alt="Горы Адыгеи"
          className="hero__image"
        />
        <div className="hero__overlay"></div>
      </div>

      <div className="container hero__content">
        <div className="hero__text animate-fade-in-up">
          <h1 className="hero__title">
            {content?.hero_title || 'Авторский тур в Адыгею «Дыхание гор»'}
          </h1>
          
          <p className="hero__subtitle">
            {content?.hero_subtitle || 'Полная перезагрузка в объятиях природы и тишины'}
          </p>

          <div className="hero__meta">
            <div className="hero__meta-item">
              <Calendar size={20} />
              <span>
                {content?.tour_dates || '06 - 08 января 2025'}
                <small>{content?.tour_dates_detail || 'Вторник — Четверг'}</small>
              </span>
            </div>
            <div className="hero__meta-item">
              <MapPin size={20} />
              <span>Республика Адыгея</span>
            </div>
          </div>

          <button onClick={onBookClick} className="btn btn--primary btn--large hero__cta">
            Забронировать место
          </button>
        </div>

        <div className="hero__scroll-indicator">
          <span>Листайте вниз</span>
          <div className="hero__scroll-line"></div>
        </div>
      </div>
    </section>
  )
}

export default Hero

