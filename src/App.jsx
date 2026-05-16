import { HashRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { useAuth } from './hooks/useAuth.js'
import Shell from './components/Shell.jsx'
import Login from './pages/Login.jsx'
import Snapshot from './pages/Snapshot.jsx'
import Bills from './pages/Bills.jsx'
import Spending from './pages/Spending.jsx'
import Savings from './pages/Savings.jsx'
import CheckIn from './pages/CheckIn.jsx'
import Settings from './pages/Settings.jsx'

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: true,
      staleTime: 30_000
    }
  }
})

function Gate() {
  const { user, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-ink-soft">·</div>
      </div>
    )
  }
  if (!user) return <Navigate to="/login" replace />
  return <Shell><Outlet /></Shell>
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <HashRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route element={<Gate />}>
            <Route path="/" element={<Snapshot />} />
            <Route path="/bills" element={<Bills />} />
            <Route path="/spending" element={<Spending />} />
            <Route path="/savings" element={<Savings />} />
            <Route path="/checkin" element={<CheckIn />} />
            <Route path="/settings" element={<Settings />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </QueryClientProvider>
  )
}
