import { useState, useEffect } from 'react'
import { Menu, X } from 'lucide-react'
import './Header.css'

function Header({ onBookClick }) {
  const [isScrolled, setIsScrolled] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToSection = (id) => {
    const element = document.getElementById(id)
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' })
    }
    setIsMobileMenuOpen(false)
  }

  return (
    <header className={`header ${isScrolled ? 'header--scrolled' : ''}`}>
      <div className="container header__container">
        <a href="/" className="header__logo">
          <svg viewBox="0 0 120 40" className="logo-svg">
            <text x="0" y="28" className="logo-text">Travel Lab</text>
          </svg>
        </a>

        <nav className={`header__nav ${isMobileMenuOpen ? 'header__nav--open' : ''}`}>
          <button onClick={() => scrollToSection('about')} className="header__link">
            О туре
          </button>
          <button onClick={() => scrollToSection('program')} className="header__link">
            Программа
          </button>
          <button onClick={() => scrollToSection('pricing')} className="header__link">
            Стоимость
          </button>
          <button onClick={() => scrollToSection('gallery')} className="header__link">
            Галерея
          </button>
          <button onClick={() => scrollToSection('contact')} className="header__link">
            Контакты
          </button>
          <button onClick={onBookClick} className="btn btn--primary header__cta">
            Забронировать
          </button>
        </nav>

        <button 
          className="header__burger"
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-label="Меню"
        >
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>
    </header>
  )
}

export default Header



