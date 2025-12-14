import { Mountain, Sun, Sunset } from 'lucide-react'
import './Program.css'

const defaultDays = [
  {
    icon: Sun,
    title: 'День 1: Знакомство',
    activities: 'Встреча в Краснодаре, трансфер в горы, заселение, приветственный ужин от шефа, знакомство с группой у камина'
  },
  {
    icon: Mountain,
    title: 'День 2: Погружение',
    activities: 'Завтрак, поход на плато Лаго-Наки, обед-пикник с видом на Фишт и Оштен, посещение пещер, баня/чан, гастро-ужин'
  },
  {
    icon: Sunset,
    title: 'День 3: Завершение',
    activities: 'Поздний завтрак, прогулка, дегустация местных сыров и вин, обед, трансфер в Краснодар'
  }
]

function Program({ content }) {
  const days = [
    {
      icon: Sun,
      title: content?.day_1_title || defaultDays[0].title,
      activities: content?.day_1_activities || defaultDays[0].activities
    },
    {
      icon: Mountain,
      title: content?.day_2_title || defaultDays[1].title,
      activities: content?.day_2_activities || defaultDays[1].activities
    },
    {
      icon: Sunset,
      title: content?.day_3_title || defaultDays[2].title,
      activities: content?.day_3_activities || defaultDays[2].activities
    }
  ]

  return (
    <section id="program" className="section section--cream program">
      <div className="container">
        <h2 className="program__title">
          {content?.program_title || 'Программа путешествия'}
        </h2>

        <div className="program__timeline">
          {days.map((day, index) => (
            <div key={index} className="timeline-item">
              <div className="timeline-item__marker">
                <div className="timeline-item__icon">
                  <day.icon size={24} strokeWidth={1.5} />
                </div>
                {index < days.length - 1 && <div className="timeline-item__line"></div>}
              </div>
              
              <div className="timeline-item__content">
                <h3 className="timeline-item__title">{day.title}</h3>
                <p className="timeline-item__activities">{day.activities}</p>
                
                <div className="timeline-item__tags">
                  {day.activities.split(',').slice(0, 3).map((activity, i) => (
                    <span key={i} className="timeline-item__tag">
                      {activity.trim()}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>

        <p className="program__note">
          * Программа насыщена, но включает достаточно времени для отдыха и неспешных прогулок
        </p>
      </div>
    </section>
  )
}

export default Program



