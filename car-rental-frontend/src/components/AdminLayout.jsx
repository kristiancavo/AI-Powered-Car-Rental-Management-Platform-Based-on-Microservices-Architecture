import { useState } from 'react'
import { useNavigate, useLocation, Outlet } from 'react-router-dom'
import {
  Box, Drawer, Typography, List, ListItem,
  ListItemButton, ListItemIcon, ListItemText, IconButton, Avatar
} from '@mui/material'
import {
  Dashboard, DirectionsCar, Assignment, People, Payment,
  Report, Description, Notifications, PriceChange, LocationOn,
  Stars, SmartToy, Logout, Menu
} from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'

const DRAWER_WIDTH = 220

const adminLinks = [
  { label: 'Dashboard', path: '/admin/dashboard', icon: <Dashboard />, group: 'Fleet' },
  { label: 'Cars', path: '/admin/cars', icon: <DirectionsCar />, group: 'Fleet' },
  { label: 'Car Locations', path: '/admin/car-locations', icon: <LocationOn />, group: 'Fleet' },
  { label: 'Rentals', path: '/admin/rentals', icon: <Assignment />, group: 'Operations' },
  { label: 'Payments', path: '/admin/payments', icon: <Payment />, group: 'Operations' },
  { label: 'Customers', path: '/admin/customers', icon: <People />, group: 'Operations' },
  { label: 'Damage Reports', path: '/admin/damage-reports', icon: <Report />, group: 'Management' },
  { label: 'Documents', path: '/admin/documents', icon: <Description />, group: 'Management' },
  { label: 'Notifications', path: '/admin/notifications', icon: <Notifications />, group: 'Management' },
  { label: 'Pricing Rules', path: '/admin/pricing-rules', icon: <PriceChange />, group: 'Management' },
  { label: 'Loyalty Points', path: '/admin/loyalty-points', icon: <Stars />, group: 'Management' },
  { label: 'AI Reports', path: '/admin/ai-reports', icon: <SmartToy />, group: 'AI' },
]

const groups = ['Fleet', 'Operations', 'Management', 'AI']

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const currentPage = adminLinks.find((l) => l.path === location.pathname)?.label ?? 'Dashboard'

  const drawer = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: '#111' }}>
      <Box sx={{ px: 2.5, py: 2.5, borderBottom: '1px solid #222' }}>
        <Typography sx={{ fontSize: 16, fontWeight: 900, color: '#fff', letterSpacing: '2px' }}>
          VICTORIA<Box component="span" sx={{ color: '#FF6600' }}> RENTAL</Box>
        </Typography>
      </Box>

      <Box sx={{ flex: 1, overflowY: 'auto', py: 1 }}>
        {groups.map((group) => (
          <Box key={group}>
            <Typography sx={{ px: 2.5, pt: 2, pb: 0.5, fontSize: 9, fontWeight: 700, color: '#333', textTransform: 'uppercase', letterSpacing: '1.5px' }}>
              {group}
            </Typography>
            {adminLinks.filter((l) => l.group === group).map((link) => {
              const isActive = location.pathname === link.path
              return (
                <ListItem key={link.path} disablePadding>
                  <ListItemButton
                    onClick={() => navigate(link.path)}
                    sx={{
                      mx: 1, borderRadius: '2px', mb: 0.2,
                      borderLeft: isActive ? '3px solid #FF6600' : '3px solid transparent',
                      bgcolor: isActive ? 'rgba(255,102,0,0.06)' : 'transparent',
                      color: isActive ? '#FF6600' : 'rgba(255,255,255,0.5)',
                      '&:hover': { bgcolor: '#1a1a1a', color: '#fff' },
                      py: 0.9,
                    }}
                  >
                    <ListItemIcon sx={{ color: 'inherit', minWidth: 34, '& .MuiSvgIcon-root': { fontSize: 17 } }}>
                      {link.icon}
                    </ListItemIcon>
                    <ListItemText
                      primary={link.label}
                      primaryTypographyProps={{ fontSize: 12.5, fontWeight: isActive ? 700 : 500 }}
                    />
                  </ListItemButton>
                </ListItem>
              )
            })}
          </Box>
        ))}
      </Box>

      <Box sx={{ borderTop: '1px solid #222', px: 2, py: 1.5, display: 'flex', alignItems: 'center', gap: 1.2 }}>
        <Avatar sx={{ width: 32, height: 32, bgcolor: '#FF6600', fontSize: 12, fontWeight: 900 }}>
          {user?.name?.charAt(0).toUpperCase()}
        </Avatar>
        <Box flex={1}>
          <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#fff' }}>{user?.name}</Typography>
          <Typography sx={{ fontSize: 9, color: '#444', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Administrator</Typography>
        </Box>
        <IconButton onClick={handleLogout} sx={{ color: '#333', '&:hover': { color: '#fff' } }} size="small">
          <Logout fontSize="small" />
        </IconButton>
      </Box>
    </Box>
  )

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Box component="nav" sx={{ width: { sm: DRAWER_WIDTH }, flexShrink: { sm: 0 } }}>
        <Drawer
          variant="temporary" open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          ModalProps={{ keepMounted: true }}
          sx={{ display: { xs: 'block', sm: 'none' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, bgcolor: '#111' } }}
        >
          {drawer}
        </Drawer>
        <Drawer
          variant="permanent"
          sx={{ display: { xs: 'none', sm: 'block' }, '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', bgcolor: '#111', border: 'none' } }}
          open
        >
          {drawer}
        </Drawer>
      </Box>

      <Box component="main" sx={{ flexGrow: 1, width: { sm: `calc(100% - ${DRAWER_WIDTH}px)` }, minHeight: '100vh', bgcolor: '#f6f6f6', display: 'flex', flexDirection: 'column' }}>
        {/* TOPBAR */}
        <Box sx={{ bgcolor: '#fff', borderBottom: '2px solid #FF6600', px: 4, height: 54, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100, flexShrink: 0 }}>
          <Box display="flex" alignItems="center" gap={1}>
            <IconButton sx={{ display: { sm: 'none' }, mr: 1 }} onClick={() => setMobileOpen(!mobileOpen)}>
              <Menu />
            </IconButton>
            <Box>
              <Typography sx={{ fontSize: 15, fontWeight: 900, color: '#111', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                {currentPage}
              </Typography>
              <Typography sx={{ fontSize: 11, color: '#bbb' }}>
                {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* CONTENT */}
        <Box sx={{ p: 4, flex: 1 }}>
          <Outlet />
        </Box>
      </Box>
    </Box>
  )
}