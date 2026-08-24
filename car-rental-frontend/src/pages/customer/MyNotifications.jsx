import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip, Divider, CircularProgress
} from '@mui/material'
import { Delete, DoneAll } from '@mui/icons-material'
import { getNotificationsByUser, markAsRead, markAllAsRead, deleteNotification } from '../../api/notifications'
import { useAuth } from '../../context/AuthContext'
import dayjs from 'dayjs'

export default function MyNotifications() {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchNotifications = () =>
    getNotificationsByUser(user?.userId)
      .then((r) => setNotifications(r.data))
      .finally(() => setLoading(false))

  useEffect(() => { fetchNotifications() }, [])

  const unreadCount = notifications.filter((n) => !n.read).length

  if (loading) return <Box display="flex" justifyContent="center" mt={10}><CircularProgress sx={{ color: '#FF6600' }} /></Box>

  return (
    <Box sx={{ px: { xs: 3, md: 6 }, py: 5 }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Account</Typography>
          <Box display="flex" alignItems="center" gap={2}>
            <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>Notifications</Typography>
            {unreadCount > 0 && (
              <Box sx={{ bgcolor: '#FF6600', color: '#fff', fontSize: 10, fontWeight: 700, px: 1.2, py: 0.4, borderRadius: '2px' }}>
                {unreadCount} unread
              </Box>
            )}
          </Box>
        </Box>
        {unreadCount > 0 && (
          <Button startIcon={<DoneAll />} onClick={async () => { await markAllAsRead(user?.userId); fetchNotifications() }}
            sx={{ color: '#FF6600', fontSize: 12, fontWeight: 700, mt: 0.5, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Mark All Read
          </Button>
        )}
      </Box>

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        {notifications.length === 0 ? (
          <Box sx={{ p: 6, textAlign: 'center' }}>
            <Typography sx={{ color: '#bbb', fontSize: 13 }}>No notifications yet.</Typography>
          </Box>
        ) : (
          notifications.map((n, i) => (
            <Box key={n.id}>
              <Box sx={{ px: 3, py: 2.5, bgcolor: n.read ? '#fff' : '#fff9f5', display: 'flex', alignItems: 'flex-start', gap: 2 }}>
                <Box sx={{ width: 6, height: 6, bgcolor: n.read ? 'transparent' : '#FF6600', borderRadius: '50%', mt: 0.8, flexShrink: 0 }} />
                <Box flex={1}>
                  <Box display="flex" alignItems="center" gap={1.5} mb={0.4}>
                    <Typography sx={{ fontSize: 13, fontWeight: n.read ? 500 : 700, color: '#111' }}>{n.title}</Typography>
                    <Box component="span" sx={{ fontSize: 9, fontWeight: 700, px: 1, py: 0.3, borderRadius: '2px', bgcolor: '#f0f0f0', color: '#999', textTransform: 'uppercase', letterSpacing: '0.4px' }}>{n.type}</Box>
                  </Box>
                  <Typography sx={{ fontSize: 12, color: '#666', mb: 0.5 }}>{n.message}</Typography>
                  <Typography sx={{ fontSize: 10, color: '#bbb' }}>{dayjs(n.createdAt).format('DD MMM YYYY HH:mm')}</Typography>
                </Box>
                <Box display="flex" gap={0.5}>
                  {!n.read && (
                    <Tooltip title="Mark as Read">
                      <IconButton size="small" onClick={async () => { await markAsRead(n.id); fetchNotifications() }} sx={{ color: '#FF6600' }}>
                        <DoneAll sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  )}
                  <Tooltip title="Delete">
                    <IconButton size="small" onClick={async () => { await deleteNotification(n.id); fetchNotifications() }} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}>
                      <Delete sx={{ fontSize: 16 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>
              {i < notifications.length - 1 && <Divider />}
            </Box>
          ))
        )}
      </Paper>
    </Box>
  )
}