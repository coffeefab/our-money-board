import TopBar from './TopBar.jsx'
import BottomNav from './BottomNav.jsx'
import { IS_DEMO } from '../lib/demoMode.js'

export default function Shell({ children }) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="max-w-md mx-auto pb-28">
        {IS_DEMO && (
          <div className="bg-clay/20 border-b border-clay/40 px-5 py-1.5 text-[11px] text-ink-soft text-center tracking-wide">
            Demo mode · changes don't persist
          </div>
        )}
        <TopBar />
        <main className="px-5">{children}</main>
      </div>
      <BottomNav />
    </div>
  )
}
