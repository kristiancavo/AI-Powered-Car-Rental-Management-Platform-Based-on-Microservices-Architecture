import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { token, isAdmin } = useAuth()
  
  console.log('token:', token)
  console.log('isAdmin:', isAdmin)
  console.log('adminOnly:', adminOnly)

  if (!token) return <Navigate to="/login" replace />
  if (adminOnly && !isAdmin) return <Navigate to="/unauthorized" replace />

  return children
}