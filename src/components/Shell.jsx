import TopBar from './TopBar.jsx'
import BottomNav from './BottomNav.jsx'

export default function Shell({ children }) {
  return (
    <div className="min-h-screen bg-paper text-ink">
      <div className="max-w-md mx-auto pb-28">
        <TopBar />
        <main className="px-5">{children}</main>
      </div>
      <BottomNav />
    </div>
  )
}
