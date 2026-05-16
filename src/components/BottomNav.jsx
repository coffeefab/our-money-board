import { NavLink } from 'react-router-dom'

const tabs = [
  {
    to: '/',
    label: 'Home',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 11l9-8 9 8" />
        <path d="M5 10v10h14V10" />
      </svg>
    )
  },
  {
    to: '/bills',
    label: 'Bills',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <rect x="4" y="3" width="16" height="18" rx="2" />
        <path d="M8 8h8M8 12h8M8 16h5" />
      </svg>
    )
  },
  {
    to: '/spending',
    label: 'Spending',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 7h16M4 12h10M4 17h7" />
        <circle cx="18" cy="17" r="2" />
      </svg>
    )
  },
  {
    to: '/savings',
    label: 'Savings',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M5 11a7 7 0 1 1 14 0v6a2 2 0 0 1-2 2h-2v2H9v-2H7a2 2 0 0 1-2-2v-6z" />
        <circle cx="15" cy="11" r="1" />
      </svg>
    )
  },
  {
    to: '/checkin',
    label: 'Check-in',
    icon: (
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
        <path d="M9 11l2 2 4-4" />
      </svg>
    )
  }
]

export default function BottomNav() {
  return (
    <nav className="fixed left-0 right-0 bottom-0 z-40 bg-paper/90 backdrop-blur-md border-t border-hairline safe-area-bottom">
      <div className="max-w-md mx-auto grid grid-cols-5">
        {tabs.map(t => (
          <NavLink
            key={t.to}
            to={t.to}
            end={t.to === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-1 py-2.5 ${
                isActive ? 'text-accent' : 'text-ink-soft'
              }`
            }
          >
            {t.icon}
            <span className="text-[10.5px] font-medium tracking-wide">{t.label}</span>
          </NavLink>
        ))}
      </div>
    </nav>
  )
}
