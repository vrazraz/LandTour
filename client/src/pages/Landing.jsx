import { useState, useEffect } from 'react'
import axios from 'axios'
import Header from '../components/Header'
import Hero from '../components/Hero'
import About from '../components/About'
import Program from '../components/Program'
import Pricing from '../components/Pricing'
import Gallery from '../components/Gallery'
import ContactForm from '../components/ContactForm'
import Footer from '../components/Footer'
import Modal from '../components/Modal'
import BookingForm from '../components/BookingForm'
import './Landing.css'

function Landing() {
  const [content, setContent] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [formSubmitted, setFormSubmitted] = useState(false)

  useEffect(() => {
    fetchContent()
  }, [])

  const fetchContent = async () => {
    try {
      const response = await axios.get('/api/content')
      setContent(response.data)
    } catch (error) {
      console.error('Error fetching content:', error)
    } finally {
      setLoading(false)
    }
  }

  const openModal = () => setIsModalOpen(true)
  const closeModal = () => {
    setIsModalOpen(false)
    setFormSubmitted(false)
  }

  const handleFormSuccess = () => {
    setFormSubmitted(true)
  }

  if (loading) {
    return (
      <div className="loading-screen">
        <div className="loading-spinner"></div>
        <p>Загрузка...</p>
      </div>
    )
  }

  return (
    <div className="landing">
      <Header onBookClick={openModal} />
      
      <main>
        <Hero content={content} onBookClick={openModal} />
        <About content={content} />
        <Program content={content} />
        <Pricing content={content} onBookClick={openModal} />
        <Gallery images={content?.gallery || []} />
        <ContactForm 
          content={content} 
          onSuccess={handleFormSuccess}
        />
      </main>
      
      <Footer content={content} />

      <Modal isOpen={isModalOpen} onClose={closeModal}>
        {formSubmitted ? (
          <div className="success-message">
            <div className="success-icon">✓</div>
            <h3>Заявка отправлена!</h3>
            <p>Мы свяжемся с вами в ближайшее время</p>
            <button className="btn btn--primary" onClick={closeModal}>
              Закрыть
            </button>
          </div>
        ) : (
          <BookingForm 
            content={content} 
            onSuccess={handleFormSuccess}
          />
        )}
      </Modal>
    </div>
  )
}

export default Landing



