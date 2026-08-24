import { useState } from 'react'
import { useNavigate, useLocation, Outlet } from 'react-router-dom'
import {
  Box, Typography, IconButton, Drawer, List,
  ListItem, ListItemButton, ListItemText, Divider
} from '@mui/material'
import { Menu, Close, Logout } from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import ChatBot from '../components/ChatBot'

const customerLinks = [
  { label: 'Cars', path: '/customer/home' },
  { label: 'Browse Cars', path: '/customer/cars' },
  { label: 'My Rentals', path: '/customer/rentals' },
  { label: 'Payments', path: '/customer/payments' },
  { label: 'Documents', path: '/customer/documents' },
  { label: 'Loyalty', path: '/customer/loyalty-points' },
  { label: 'Notifications', path: '/customer/notifications' },
]

export default function CustomerLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [drawerOpen, setDrawerOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: '#f6f6f6', display: 'flex', flexDirection: 'column' }}>

      {/* TOP NAVBAR */}
      <Box sx={{
        bgcolor: '#111', px: 4, height: 58,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        position: 'sticky', top: 0, zIndex: 1000, flexShrink: 0, width: '100%'
      }}>
        <Box display="flex" alignItems="center" gap={4}>
          <Typography
            sx={{ fontSize: 17, fontWeight: 900, color: '#fff', letterSpacing: '2px', cursor: 'pointer' }}
            onClick={() => navigate('/customer/home')}
          >
            VICTORIA<Box component="span" sx={{ color: '#FF6600' }}> RENTAL</Box>
          </Typography>

          <Box sx={{ display: { xs: 'none', md: 'flex' }, gap: 3 }}>
            {customerLinks.map((link) => (
              <Typography
                key={link.path}
                onClick={() => navigate(link.path)}
                sx={{
                  fontSize: 12.5, fontWeight: 500, cursor: 'pointer',
                  color: location.pathname === link.path ? '#FF6600' : 'rgba(255,255,255,0.55)',
                  '&:hover': { color: '#fff' },
                  transition: 'color 0.15s',
                  borderBottom: location.pathname === link.path ? '2px solid #FF6600' : '2px solid transparent',
                  pb: 0.3,
                }}
              >
                {link.label}
              </Typography>
            ))}
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={2}>
          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 32, height: 32, bgcolor: '#FF6600', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 900 }}>
              {user?.name?.charAt(0).toUpperCase()}
            </Box>
            <Typography sx={{ color: '#fff', fontSize: 12.5, fontWeight: 600 }}>
              {user?.name}
            </Typography>
            <IconButton onClick={handleLogout} sx={{ color: 'rgba(255,255,255,0.4)', '&:hover': { color: '#fff' } }} size="small">
              <Logout fontSize="small" />
            </IconButton>
          </Box>

          <IconButton sx={{ display: { xs: 'flex', md: 'none' }, color: '#fff' }} onClick={() => setDrawerOpen(true)}>
            <Menu />
          </IconButton>
        </Box>
      </Box>

      {/* MOBILE DRAWER */}
      <Drawer anchor="right" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 260, bgcolor: '#111', height: '100%', display: 'flex', flexDirection: 'column' }}>
          <Box display="flex" justifyContent="space-between" alignItems="center" sx={{ p: 2, borderBottom: '1px solid #222' }}>
            <Typography sx={{ fontSize: 15, fontWeight: 900, color: '#fff', letterSpacing: '2px' }}>
              VICTORIA<Box component="span" sx={{ color: '#FF6600' }}> RENTAL</Box>
            </Typography>
            <IconButton onClick={() => setDrawerOpen(false)} sx={{ color: '#fff' }}>
              <Close />
            </IconButton>
          </Box>
          <List sx={{ flex: 1, px: 1, py: 2 }}>
            {customerLinks.map((link) => (
              <ListItem key={link.path} disablePadding>
                <ListItemButton
                  onClick={() => { navigate(link.path); setDrawerOpen(false) }}
                  sx={{
                    borderRadius: 1, mb: 0.5,
                    color: location.pathname === link.path ? '#FF6600' : 'rgba(255,255,255,0.6)',
                    '&:hover': { bgcolor: '#1a1a1a', color: '#fff' },
                  }}
                >
                  <ListItemText primary={link.label} primaryTypographyProps={{ fontSize: 13, fontWeight: 600 }} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <Divider sx={{ borderColor: '#222' }} />
          <Box sx={{ p: 2, display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{ width: 32, height: 32, bgcolor: '#FF6600', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 12, fontWeight: 900 }}>
              {user?.name?.charAt(0).toUpperCase()}
            </Box>
            <Box flex={1}>
              <Typography sx={{ color: '#fff', fontSize: 12, fontWeight: 700 }}>{user?.name}</Typography>
              <Typography sx={{ color: '#555', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Customer</Typography>
            </Box>
            <IconButton onClick={handleLogout} sx={{ color: '#555' }} size="small">
              <Logout fontSize="small" />
            </IconButton>
          </Box>
        </Box>
      </Drawer>

      {/* PAGE CONTENT — full width, no padding */}
      <Box sx={{ flex: 1, width: '100%' }}>
        <Outlet />
      </Box>

      <ChatBot />

    </Box>
  )
}