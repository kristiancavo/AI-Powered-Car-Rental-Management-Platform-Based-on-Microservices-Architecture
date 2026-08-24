import BrowseCars from './pages/customer/BrowseCars'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { AuthProvider } from './context/AuthContext'
import ProtectedRoute from './components/ProtectedRoute'
import AdminLayout from './components/AdminLayout'
import CustomerLayout from './components/CustomerLayout'

import Login from './pages/Login'
import ResetPassword from './pages/ResetPassword'
import Register from './pages/Register'

import Dashboard from './pages/admin/Dashboard'
import Cars from './pages/admin/Cars'
import Rentals from './pages/admin/Rentals'
import Customers from './pages/admin/Customers'
import Payments from './pages/admin/Payments'
import DamageReports from './pages/admin/DamageReports'
import Documents from './pages/admin/Documents'
import Notifications from './pages/admin/Notifications'
import PricingRules from './pages/admin/PricingRules'
import CarLocations from './pages/admin/CarLocations'
import LoyaltyPoints from './pages/admin/LoyaltyPoints'
import AIReports from './pages/admin/AIReports'

import CustomerHome from './pages/customer/CustomerHome'
import MyRentals from './pages/customer/MyRentals'
import MyPayments from './pages/customer/MyPayments'
import MyDocuments from './pages/customer/MyDocuments'
import MyLoyaltyPoints from './pages/customer/MyLoyaltyPoints'
import MyNotifications from './pages/customer/MyNotifications'
import CarDetail from './pages/customer/CarDetail'


const queryClient = new QueryClient()

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/reset-password" element={<ResetPassword />} />
            <Route path="/" element={<Navigate to="/login" replace />} />
            <Route path="/unauthorized" element={<div>Access Denied</div>} />

            
            <Route element={<ProtectedRoute adminOnly><AdminLayout /></ProtectedRoute>}>
              <Route path="/admin/dashboard" element={<Dashboard />} />
              <Route path="/admin/cars" element={<Cars />} />
              <Route path="/admin/rentals" element={<Rentals />} />
              <Route path="/admin/customers" element={<Customers />} />
              <Route path="/admin/payments" element={<Payments />} />
              <Route path="/admin/damage-reports" element={<DamageReports />} />
              <Route path="/admin/documents" element={<Documents />} />
              <Route path="/admin/notifications" element={<Notifications />} />
              <Route path="/admin/pricing-rules" element={<PricingRules />} />
              <Route path="/admin/car-locations" element={<CarLocations />} />
              <Route path="/admin/loyalty-points" element={<LoyaltyPoints />} />
              <Route path="/admin/ai-reports" element={<AIReports />} />
            </Route>

            
            <Route element={<ProtectedRoute><CustomerLayout /></ProtectedRoute>}>
              <Route path="/customer/home" element={<CustomerHome />} />
              <Route path="/customer/cars" element={<BrowseCars />} />
              <Route path="/customer/rentals" element={<MyRentals />} />
              <Route path="/customer/cars/:id" element={<CarDetail />} />
              <Route path="/customer/payments" element={<MyPayments />} />
              <Route path="/customer/documents" element={<MyDocuments />} />
              <Route path="/customer/loyalty-points" element={<MyLoyaltyPoints />} />
              <Route path="/customer/notifications" element={<MyNotifications />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </QueryClientProvider>
  )
}