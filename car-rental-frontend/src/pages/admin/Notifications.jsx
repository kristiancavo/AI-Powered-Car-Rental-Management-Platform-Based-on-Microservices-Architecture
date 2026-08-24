import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Alert
} from '@mui/material'
import { Add, Delete } from '@mui/icons-material'
import { getAllNotifications, createNotification, deleteNotification } from '../../api/notifications'
import { getAllCustomers } from '../../api/customers'
import dayjs from 'dayjs'

const TYPES = ['EMAIL', 'SMS', 'SYSTEM']
const emptyForm = { userId: '', title: '', message: '', type: 'SYSTEM' }

export default function Notifications() {
  const [notifications, setNotifications] = useState([])
  const [customers, setCustomers] = useState([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const fetchNotifications = () => getAllNotifications().then((r) => setNotifications(r.data))
  useEffect(() => { fetchNotifications(); getAllCustomers().then((r) => setCustomers(r.data)) }, [])

  const handleOpen = () => { setForm(emptyForm); setError(''); setOpen(true) }
  const handleClose = () => setOpen(false)
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    setError('')
    try {
      await createNotification(form.userId, { title: form.title, message: form.message, type: form.type })
      fetchNotifications(); handleClose()
    } catch { setError('Failed to create notification.') }
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Management</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>Notifications</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleOpen} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' }, mt: 0.5 }}>New Notification</Button>
      </Box>

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['User', 'Title', 'Message', 'Type', 'Read', 'Created At', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {notifications.map((n, i) => (
                <tr key={n.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#111', fontWeight: 600 }}>{n.user?.name ?? '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{n.title}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333', maxWidth: 200 }}>{n.message}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{n.type}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Box component="span" sx={{ fontSize: 9, fontWeight: 700, px: 1.2, py: 0.5, textTransform: 'uppercase', letterSpacing: '0.4px', borderRadius: '2px', background: n.read ? '#f0f0f0' : '#FF6600', color: n.read ? '#999' : '#fff' }}>{n.read ? 'Read' : 'Unread'}</Box>
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{dayjs(n.createdAt).format('DD MMM YYYY HH:mm')}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Tooltip title="Delete"><IconButton size="small" onClick={async () => { if (window.confirm('Delete?')) { await deleteNotification(n.id); fetchNotifications() } }} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}><Delete sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                  </td>
                </tr>
              ))}
              {notifications.length === 0 && (
                <tr><td colSpan={7} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>No notifications found.</td></tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>New Notification</DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '2px' }}>{error}</Alert>}
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField label="User" name="userId" value={form.userId} onChange={handleChange} select size="small" fullWidth required>
              {customers.map((c) => <MenuItem key={c.user.id} value={c.user.id}>{c.user?.name} ({c.user?.email})</MenuItem>)}
            </TextField>
            <TextField label="Title" name="title" value={form.title} onChange={handleChange} size="small" fullWidth required />
            <TextField label="Message" name="message" value={form.message} onChange={handleChange} size="small" fullWidth required multiline rows={3} />
            <TextField label="Type" name="type" value={form.type} onChange={handleChange} select size="small" fullWidth required>
              {TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={handleClose} sx={{ color: '#999', fontSize: 12 }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>Send</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}