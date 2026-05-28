import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './context/AppContext'
import PageShell from './components/PageShell'
import LandingPage from './pages/LandingPage'
import EmployeeSelectPage from './pages/EmployeeSelectPage'
import EmployeeDashboardPage from './pages/EmployeeDashboardPage'
import DailyEntryPage from './pages/DailyEntryPage'
import HistoricalPage from './pages/HistoricalPage'
import EmployeeAchievementsPage from './pages/EmployeeAchievementsPage'
import AdminPage from './pages/AdminPage'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/employees" element={<PageShell><EmployeeSelectPage /></PageShell>} />
          <Route path="/employee/:id" element={<PageShell><EmployeeDashboardPage /></PageShell>} />
          <Route path="/employee/:id/entry" element={<PageShell><DailyEntryPage /></PageShell>} />
          <Route path="/employee/:id/historical" element={<PageShell><HistoricalPage /></PageShell>} />
          <Route path="/employee/:id/achievements" element={<PageShell><EmployeeAchievementsPage /></PageShell>} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </BrowserRouter>
    </AppProvider>
  )
}
