import { useState } from 'react'
import { X, ChevronLeft, ChevronRight } from 'lucide-react'
import './Gallery.css'

const defaultImages = [
  {
    id: 1,
    url: 'https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?w=800&q=80',
    alt: 'Горный пейзаж'
  },
  {
    id: 2,
    url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=80',
    alt: 'Вершины гор'
  },
  {
    id: 3,
    url: 'https://images.unsplash.com/photo-1414235077428-338989a2e8c0?w=800&q=80',
    alt: 'Гастрономия'
  },
  {
    id: 4,
    url: 'https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=800&q=80',
    alt: 'Природа'
  },
  {
    id: 5,
    url: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800&q=80',
    alt: 'Поход в горы'
  },
  {
    id: 6,
    url: 'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?w=800&q=80',
    alt: 'Еда'
  }
]

function Gallery({ images }) {
  const [lightboxOpen, setLightboxOpen] = useState(false)
  const [currentIndex, setCurrentIndex] = useState(0)

  const galleryImages = images.length > 0 
    ? images.map(img => ({
        id: img.id,
        url: `/uploads/${img.filename}`,
        alt: img.original_name
      }))
    : defaultImages

  const openLightbox = (index) => {
    setCurrentIndex(index)
    setLightboxOpen(true)
    document.body.style.overflow = 'hidden'
  }

  const closeLightbox = () => {
    setLightboxOpen(false)
    document.body.style.overflow = ''
  }

  const goToPrev = () => {
    setCurrentIndex((prev) => 
      prev === 0 ? galleryImages.length - 1 : prev - 1
    )
  }

  const goToNext = () => {
    setCurrentIndex((prev) => 
      prev === galleryImages.length - 1 ? 0 : prev + 1
    )
  }

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') closeLightbox()
    if (e.key === 'ArrowLeft') goToPrev()
    if (e.key === 'ArrowRight') goToNext()
  }

  return (
    <section id="gallery" className="section section--cream gallery">
      <div className="container">
        <h2 className="gallery__title">Атмосфера путешествия</h2>

        <div className="gallery__grid">
          {galleryImages.map((image, index) => (
            <div 
              key={image.id} 
              className="gallery__item"
              onClick={() => openLightbox(index)}
            >
              <img 
                src={image.url} 
                alt={image.alt}
                loading="lazy"
              />
              <div className="gallery__item-overlay">
                <span>Открыть</span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {lightboxOpen && (
        <div 
          className="lightbox"
          onClick={closeLightbox}
          onKeyDown={handleKeyDown}
          tabIndex={0}
        >
          <button className="lightbox__close" onClick={closeLightbox}>
            <X size={24} />
          </button>

          <button 
            className="lightbox__nav lightbox__nav--prev"
            onClick={(e) => { e.stopPropagation(); goToPrev(); }}
          >
            <ChevronLeft size={32} />
          </button>

          <div className="lightbox__content" onClick={(e) => e.stopPropagation()}>
            <img 
              src={galleryImages[currentIndex].url} 
              alt={galleryImages[currentIndex].alt}
            />
          </div>

          <button 
            className="lightbox__nav lightbox__nav--next"
            onClick={(e) => { e.stopPropagation(); goToNext(); }}
          >
            <ChevronRight size={32} />
          </button>

          <div className="lightbox__counter">
            {currentIndex + 1} / {galleryImages.length}
          </div>
        </div>
      )}
    </section>
  )
}

export default Gallery



