import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { EmptyState } from './components/EmptyState'
import { Layout } from './components/Layout'
import { LandingPage } from './pages/LandingPage'
import { CustomerPage } from './pages/CustomerPage'
import { ShopPage } from './pages/ShopPage'
import { DashboardPage } from './pages/DashboardPage'

function NotFoundPage() {
  return (
    <div className="container section">
      <EmptyState
        icon="🧭"
        title="Page not found"
        description="That SokoSafi page does not exist. Jump back to browse live surplus food offers or open the Shop Portal."
        action={
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap', marginTop: 12 }}>
            <Link to="/" className="btn btn-outline">
              Go home
            </Link>
            <Link to="/browse" className="btn btn-primary">
              Browse offers
            </Link>
          </div>
        }
      />
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/browse" element={<CustomerPage />} />
          <Route path="/shop" element={<ShopPage />} />
          <Route path="/impact" element={<DashboardPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  )
}

export default App
