import { useEffect } from 'react'
import { X } from 'lucide-react'
import { useEscape } from '../../hooks'
import { SidebarContent } from './Sidebar'
import { user } from '../../data/mock'

/** Slide-in drawer for < md screens. */
export default function MobileSidebar({ open, onClose, profile = user }) {
  useEscape(onClose, open)
  useEffect(() => {
    if (!open) return
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = prev }
  }, [open])

  return (
    <div className={`fixed inset-0 z-50 md:hidden ${open ? '' : 'pointer-events-none'}`} aria-hidden={!open}>
      <div onClick={onClose}
        className={`absolute inset-0 bg-sidebar/60 backdrop-blur-[2px] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0'}`} />
      <aside role="dialog" aria-modal="true" aria-label="Navigation"
        className={`absolute inset-y-0 left-0 w-[17.5rem] max-w-[85vw] shadow-pop transition-transform duration-300 ease-out ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarContent onNavigate={onClose} profile={profile} />
        <button type="button" onClick={onClose} aria-label="Close navigation"
          className="absolute right-3 top-4 grid h-9 w-9 place-items-center rounded-md text-white/60 hover:bg-white/10 hover:text-white">
          <X size={18} />
        </button>
      </aside>
    </div>
  )
}
