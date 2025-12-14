import { Check } from 'lucide-react'
import './Pricing.css'

const defaultIncluded = [
  'Трансфер из Краснодара и обратно',
  'Проживание в уютном гостевом доме',
  'Питание от шеф-повара (завтрак, обед, ужин)',
  'Экскурсии с профессиональным гидом',
  'Посещение бани/чана',
  'Дегустации локальных продуктов',
  'Страховка на время тура'
]

function Pricing({ content, onBookClick }) {
  const includedItems = content?.included_items || defaultIncluded

  return (
    <section id="pricing" className="section section--white pricing">
      <div className="container">
        <h2 className="pricing__title">
          {content?.included_title || 'Что включено'}
        </h2>

        <div className="pricing__grid">
          <div className="pricing__included">
            <ul className="included-list">
              {includedItems.map((item, index) => (
                <li key={index} className="included-list__item">
                  <span className="included-list__icon">
                    <Check size={18} />
                  </span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pricing__card">
            <div className="pricing__card-inner">
              <span className="pricing__label">Стоимость участия</span>
              <div className="pricing__amount">
                <span className="pricing__value">
                  {content?.price || '45 000'}
                </span>
                <span className="pricing__currency">₽/чел</span>
              </div>
              
              <p className="pricing__note">
                {content?.price_note || 'Группа до 10 человек! Успейте забронировать'}
              </p>

              <button 
                onClick={onBookClick} 
                className="btn btn--primary btn--large pricing__cta"
              >
                Хочу в тур
              </button>

              <p className="pricing__guarantee">
                Бесплатная отмена за 14 дней до начала тура
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Pricing



