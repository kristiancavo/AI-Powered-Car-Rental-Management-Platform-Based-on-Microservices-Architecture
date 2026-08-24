import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Alert
} from '@mui/material'
import { Add, PlayArrow, CheckCircle, Cancel, PictureAsPdf, Download } from '@mui/icons-material'
import { getAllRentals, activateRental, completeRental, cancelRental, createRental } from '../../api/rentals'
import { getAllCustomers } from '../../api/customers'
import { getAvailableCars } from '../../api/cars'
import api from '../../api/axios'
import dayjs from 'dayjs'

const statusStyle = {
  PENDING: { background: '#FF6600', color: '#fff' },
  ACTIVE: { background: '#111', color: '#fff' },
  COMPLETED: { background: '#f0f0f0', color: '#999' },
  CANCELLED: { background: '#f0f0f0', color: '#999' },
}

const emptyForm = { customerId: '', carId: '', startDate: '', endDate: '' }

export default function Rentals() {
  const [rentals, setRentals] = useState([])
  const [customers, setCustomers] = useState([])
  const [availableCars, setAvailableCars] = useState([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const fetchRentals = () => getAllRentals().then((r) => setRentals(r.data))

  useEffect(() => {
    fetchRentals()
    getAllCustomers().then((r) => setCustomers(r.data))
    getAvailableCars().then((r) => setAvailableCars(r.data))
  }, [])

  const handleOpen = () => { setForm(emptyForm); setError(''); setOpen(true) }
  const handleClose = () => setOpen(false)
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    setError('')
    try {
      await createRental(form.customerId, form.carId, { startDate: form.startDate, endDate: form.endDate })
      fetchRentals()
      handleClose()
    } catch { setError('Failed to create rental.') }
  }

  const handleDownloadAgreement = async (rentalId) => {
    const res = await api.get(`/pdf/rental-agreement/${rentalId}`, { responseType: 'blob' })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `rental-agreement-${rentalId}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  const handleExport = async () => {
    const res = await api.get('/excel/rentals', { responseType: 'blob' })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'rentals.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Operations</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>Rentals</Typography>
        </Box>
        <Box display="flex" gap={1}>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={handleExport}
            sx={{ borderRadius: '2px', fontSize: 12, borderColor: '#e8e8e8', color: '#555', '&:hover': { borderColor: '#111', color: '#111' } }}
          >
            Export Excel
          </Button>
          <Button
            variant="contained"
            startIcon={<Add />}
            onClick={handleOpen}
            sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}
          >
            New Rental
          </Button>
        </Box>
      </Box>

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['#', 'Customer', 'Car', 'Start', 'End', 'Total', 'Status', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rentals.map((r, i) => (
                <tr key={r.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#999' }}>#{r.id}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#111', fontWeight: 600 }}>{r.customer?.user?.name ?? '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{r.car ? `${r.car.brand} ${r.car.model}` : '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{dayjs(r.startDate).format('DD MMM YYYY')}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{dayjs(r.endDate).format('DD MMM YYYY')}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, fontWeight: 700, color: '#111' }}>${r.totalPrice ?? '-'}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Box component="span" sx={{ fontSize: 9, fontWeight: 700, px: 1.2, py: 0.5, textTransform: 'uppercase', letterSpacing: '0.4px', borderRadius: '2px', ...statusStyle[r.status] }}>{r.status}</Box>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {r.status === 'PENDING' && (
                      <Tooltip title="Activate">
                        <IconButton size="small" onClick={async () => { await activateRental(r.id); fetchRentals() }} sx={{ color: '#FF6600' }}>
                          <PlayArrow sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                    {r.status === 'ACTIVE' && (
                      <Tooltip title="Complete">
                        <IconButton size="small" onClick={async () => { await completeRental(r.id); fetchRentals() }} sx={{ color: '#111' }}>
                          <CheckCircle sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                    {(r.status === 'PENDING' || r.status === 'ACTIVE') && (
                      <Tooltip title="Cancel">
                        <IconButton size="small" onClick={async () => { await cancelRental(r.id); fetchRentals() }} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}>
                          <Cancel sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Download Agreement">
                      <IconButton size="small" onClick={() => handleDownloadAgreement(r.id)} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}>
                        <PictureAsPdf sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </td>
                </tr>
              ))}
              {rentals.length === 0 && (
                <tr><td colSpan={8} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>No rentals found.</td></tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>New Rental</DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '2px' }}>{error}</Alert>}
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField label="Customer" name="customerId" value={form.customerId} onChange={handleChange} select size="small" fullWidth required>
              {customers.map((c) => <MenuItem key={c.id} value={c.id}>{c.user?.name} ({c.user?.email})</MenuItem>)}
            </TextField>
            <TextField label="Car" name="carId" value={form.carId} onChange={handleChange} select size="small" fullWidth required>
              {availableCars.map((c) => <MenuItem key={c.id} value={c.id}>{c.brand} {c.model} — {c.plate}</MenuItem>)}
            </TextField>
            <Box display="grid" sx={{ gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField label="Start Date" name="startDate" type="date" value={form.startDate} onChange={handleChange} size="small" InputLabelProps={{ shrink: true }} required />
              <TextField label="End Date" name="endDate" type="date" value={form.endDate} onChange={handleChange} size="small" InputLabelProps={{ shrink: true }} required />
            </Box>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={handleClose} sx={{ color: '#999', fontSize: 12 }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>Create</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}