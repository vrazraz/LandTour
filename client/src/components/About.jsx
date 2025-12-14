import { RefreshCcw, Utensils, Shield, Compass } from 'lucide-react'
import './About.css'

const defaultBenefits = [
  {
    icon: RefreshCcw,
    title: 'Полная перезагрузка',
    text: 'Отключитесь от суеты и восстановите силы в окружении величественных гор'
  },
  {
    icon: Utensils,
    title: 'Гастрономические открытия',
    text: 'Авторская кухня от шеф-повара с использованием локальных продуктов'
  },
  {
    icon: Shield,
    title: 'Комфорт и безопасность',
    text: 'Опытный гид, продуманная логистика и уютное размещение'
  },
  {
    icon: Compass,
    title: 'Рефлексия и планы',
    text: 'Время для себя: подвести итоги года и построить планы на будущее'
  }
]

function About({ content }) {
  const benefits = [
    {
      icon: RefreshCcw,
      title: content?.benefit_1_title || defaultBenefits[0].title,
      text: content?.benefit_1_text || defaultBenefits[0].text
    },
    {
      icon: Utensils,
      title: content?.benefit_2_title || defaultBenefits[1].title,
      text: content?.benefit_2_text || defaultBenefits[1].text
    },
    {
      icon: Shield,
      title: content?.benefit_3_title || defaultBenefits[2].title,
      text: content?.benefit_3_text || defaultBenefits[2].text
    },
    {
      icon: Compass,
      title: content?.benefit_4_title || defaultBenefits[3].title,
      text: content?.benefit_4_text || defaultBenefits[3].text
    }
  ]

  return (
    <section id="about" className="section section--white about">
      <div className="container">
        <h2 className="about__title">
          {content?.about_title || 'Что вас ждет?'}
        </h2>

        <div className="about__grid">
          {benefits.map((benefit, index) => (
            <div 
              key={index} 
              className="benefit-card"
              style={{ animationDelay: `${index * 0.1}s` }}
            >
              <div className="benefit-card__icon">
                <benefit.icon size={32} strokeWidth={1.5} />
              </div>
              <h3 className="benefit-card__title">{benefit.title}</h3>
              <p className="benefit-card__text">{benefit.text}</p>
            </div>
          ))}
        </div>

        <div className="about__accent">
          <p>
            {content?.about_accent || 'Уникальная возможность совместить отдых в горах с погружением в гастро-культуру'}
          </p>
        </div>
      </div>
    </section>
  )
}

export default About



