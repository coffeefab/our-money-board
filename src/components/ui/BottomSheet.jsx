import { useEffect } from 'react'

export default function BottomSheet({ open, onClose, title, children }) {
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = e => {
      if (e.key === 'Escape') onClose?.()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  return (
    <div
      className={`fixed inset-0 z-50 transition-opacity duration-200 ${
        open ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
      }`}
      aria-hidden={!open}
    >
      <div
        className="absolute inset-0 bg-ink/30 backdrop-blur-[2px]"
        onClick={onClose}
      />
      <div
        className={`absolute left-0 right-0 bottom-0 bg-paper rounded-t-3xl shadow-sheet transition-transform duration-300 ease-out safe-area-bottom ${
          open ? 'translate-y-0' : 'translate-y-full'
        }`}
      >
        <div className="flex justify-center pt-2 pb-1">
          <div className="h-1.5 w-12 rounded-full bg-hairline" />
        </div>
        {title && (
          <div className="px-5 pt-2 pb-3 flex items-center justify-between">
            <h3 className="text-xl">{title}</h3>
            <button
              onClick={onClose}
              className="text-ink-soft text-xl h-8 w-8 flex items-center justify-center rounded-full hover:bg-paper-soft"
              aria-label="Close"
            >
              ×
            </button>
          </div>
        )}
        <div className="px-5 pb-4">{children}</div>
      </div>
    </div>
  )
}
