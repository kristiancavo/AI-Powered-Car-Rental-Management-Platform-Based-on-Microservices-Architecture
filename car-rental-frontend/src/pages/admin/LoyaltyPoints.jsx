import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Alert
} from '@mui/material'
import { Add, Remove } from '@mui/icons-material'
import { getAllLoyaltyPoints, addPoints, redeemPoints, createLoyaltyPoints } from '../../api/loyaltyPoints'
import { getAllCustomers } from '../../api/customers'

export default function LoyaltyPoints() {
  const [loyaltyPoints, setLoyaltyPoints] = useState([])
  const [customers, setCustomers] = useState([])
  const [open, setOpen] = useState(false)
  const [actionOpen, setActionOpen] = useState(false)
  const [selectedCustomerId, setSelectedCustomerId] = useState(null)
  const [actionType, setActionType] = useState('add')
  const [points, setPoints] = useState('')
  const [customerId, setCustomerId] = useState('')
  const [error, setError] = useState('')

  const fetchLoyaltyPoints = () => getAllLoyaltyPoints().then((r) => setLoyaltyPoints(r.data))
  useEffect(() => { fetchLoyaltyPoints(); getAllCustomers().then((r) => setCustomers(r.data)) }, [])

  const handleCreate = async () => {
    setError('')
    try { await createLoyaltyPoints(customerId); fetchLoyaltyPoints(); setOpen(false) }
    catch { setError('Failed. May already exist.') }
  }

  const handleAction = async () => {
    setError('')
    try {
      if (actionType === 'add') await addPoints(selectedCustomerId, parseInt(points))
      else await redeemPoints(selectedCustomerId, parseInt(points))
      fetchLoyaltyPoints(); setActionOpen(false)
    } catch { setError('Failed to update points.') }
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Management</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>Loyalty Points</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => { setCustomerId(''); setError(''); setOpen(true) }} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' }, mt: 0.5 }}>Create Account</Button>
      </Box>

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['Customer', 'Email', 'Points', 'Total Earned', 'Total Redeemed', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loyaltyPoints.map((lp, i) => (
                <tr key={lp.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#111', fontWeight: 700 }}>{lp.customer?.user?.name ?? '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{lp.customer?.user?.email ?? '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 14, fontWeight: 900, color: '#FF6600' }}>{lp.points}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{lp.totalEarned}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{lp.totalRedeemed}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Tooltip title="Add Points">
                      <IconButton size="small" onClick={() => { setSelectedCustomerId(lp.customer.id); setActionType('add'); setPoints(''); setError(''); setActionOpen(true) }} sx={{ color: '#FF6600' }}>
                        <Add sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Redeem Points">
                      <IconButton size="small" onClick={() => { setSelectedCustomerId(lp.customer.id); setActionType('redeem'); setPoints(''); setError(''); setActionOpen(true) }} sx={{ color: '#999', '&:hover': { color: '#111' } }}>
                        <Remove sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </td>
                </tr>
              ))}
              {loyaltyPoints.length === 0 && (
                <tr><td colSpan={6} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>No loyalty accounts found.</td></tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>

      <Dialog open={open} onClose={() => setOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>Create Loyalty Account</DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '2px' }}>{error}</Alert>}
          <TextField label="Customer" value={customerId} onChange={(e) => setCustomerId(e.target.value)} select size="small" fullWidth required sx={{ mt: 1 }}>
            {customers.map((c) => <MenuItem key={c.id} value={c.id}>{c.user?.name} ({c.user?.email})</MenuItem>)}
          </TextField>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => setOpen(false)} sx={{ color: '#999', fontSize: 12 }}>Cancel</Button>
          <Button variant="contained" onClick={handleCreate} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>Create</Button>
        </DialogActions>
      </Dialog>

      <Dialog open={actionOpen} onClose={() => setActionOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>{actionType === 'add' ? 'Add Points' : 'Redeem Points'}</DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '2px' }}>{error}</Alert>}
          <TextField label="Points" type="number" value={points} onChange={(e) => setPoints(e.target.value)} size="small" fullWidth required sx={{ mt: 1 }} />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => setActionOpen(false)} sx={{ color: '#999', fontSize: 12 }}>Cancel</Button>
          <Button variant="contained" onClick={handleAction} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: actionType === 'add' ? '#FF6600' : '#111', '&:hover': { bgcolor: actionType === 'add' ? '#E55A00' : '#222' } }}>{actionType === 'add' ? 'Add' : 'Redeem'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}