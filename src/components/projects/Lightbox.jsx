import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, Close } from '../ui/Icons';

export default function Lightbox({ images, index, title, onClose, onChange }) {
  const dialogRef = useRef(null);
  const total = images.length;

  // <dialog> bawaan browser sudah mengurus fokus, tombol Escape, dan latar yang tidak aktif.
  useEffect(() => {
    dialogRef.current.showModal();
    document.body.classList.add('no-scroll');
    return () => document.body.classList.remove('no-scroll');
  }, []);

  const step = (delta) => onChange((index + delta + total) % total);
  const handleKey = (event) => {
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  };

  return createPortal(
    <dialog
      ref={dialogRef}
      className="lightbox"
      aria-label={`${title} screenshot ${index + 1} of ${total}`}
      onClose={onClose}
      onKeyDown={handleKey}
      onClick={(event) => event.target === event.currentTarget && onClose()}
    >
      <img src={images[index]} alt={`${title} screenshot ${index + 1}`} />
      <button type="button" className="lightbox__close" aria-label="Close" onClick={onClose}>
        <Close />
      </button>
      {total > 1 && (
        <>
          <button type="button" className="lightbox__prev" aria-label="Previous image" onClick={() => step(-1)}>
            <ChevronLeft />
          </button>
          <button type="button" className="lightbox__next" aria-label="Next image" onClick={() => step(1)}>
            <ChevronRight />
          </button>
          <span className="lightbox__counter">
            {index + 1} / {total}
          </span>
        </>
      )}
    </dialog>,
    document.body,
  );
}
