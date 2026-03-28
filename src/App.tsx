import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import { NavBar } from './components/NavBar'
import { AlertToasts } from './components/AlertToasts'
import { OwnerKeyProvider } from './context/OwnerKeyContext'
import { ThemeProvider } from './context/ThemeContext'
import { HubProvider, useHub } from './context/HubContext'
import { AlertsPage } from './pages/AlertsPage'
import { AssetDetailPage } from './pages/AssetDetailPage'
import { DashboardPage } from './pages/DashboardPage'
import { MarketPage } from './pages/MarketPage'

function Shell() {
  const { status, recentAlerts, dismissAlert } = useHub()

  return (
    <div className="min-h-dvh flex flex-col">
      <NavBar hubStatus={status} />
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/market" element={<MarketPage />} />
          <Route path="/asset/:id" element={<AssetDetailPage />} />
          <Route path="/alerts" element={<AlertsPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <footer className="border-t border-[var(--bb-header-border)] bg-[var(--bb-header-bg)] py-8 text-center text-sm text-[var(--bb-muted)] shadow-[0_-18px_40px_-36px_rgba(15,23,42,0.85)] backdrop-blur-xl">
        <p className="tracking-wide">BlockBeat Securities — market pulse &amp; smart alerts</p>
      </footer>
      <AlertToasts items={recentAlerts} onDismiss={dismissAlert} />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <ThemeProvider>
        <OwnerKeyProvider>
          <HubProvider>
            <Shell />
          </HubProvider>
        </OwnerKeyProvider>
      </ThemeProvider>
    </BrowserRouter>
  )
}
