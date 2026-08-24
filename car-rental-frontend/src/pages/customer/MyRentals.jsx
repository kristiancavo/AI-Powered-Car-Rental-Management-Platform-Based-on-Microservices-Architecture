import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Alert, Stack
} from '@mui/material'
import { Add, Cancel, PictureAsPdf, CreditCard } from '@mui/icons-material'
import { getRentalsByCustomer, createRental, cancelRental } from '../../api/rentals'
import { getAvailableCars } from '../../api/cars'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'
import dayjs from 'dayjs'

const statusStyle = {
  PENDING: { background: '#FF6600', color: '#fff' },
  ACTIVE: { background: '#111', color: '#fff' },
  COMPLETED: { background: '#f0f0f0', color: '#999' },
  CANCELLED: { background: '#f0f0f0', color: '#999' },
}

const emptyForm = { carId: '', startDate: '', endDate: '' }

const emptyPayment = { cardNumber: '', cardHolder: '', expiry: '', cvv: '' }

function formatCardNumber(val) {
  return val.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
}
function formatExpiry(val) {
  const digits = val.replace(/\D/g, '').slice(0, 4)
  return digits.length > 2 ? digits.slice(0, 2) + '/' + digits.slice(2) : digits
}

export default function MyRentals() {
  const { user } = useAuth()
  const [rentals, setRentals] = useState([])
  const [availableCars, setAvailableCars] = useState([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const [payOpen, setPayOpen] = useState(false)
  const [payRental, setPayRental] = useState(null)
  const [payForm, setPayForm] = useState(emptyPayment)
  const [payError, setPayError] = useState('')
  const [paySuccess, setPaySuccess] = useState(false)

  const fetchRentals = () => getRentalsByCustomer(user?.customerId).then((r) => setRentals(r.data))

  useEffect(() => {
    fetchRentals()
    getAvailableCars().then((r) => setAvailableCars(r.data))
  }, [])

  const handleOpen = () => { setForm(emptyForm); setError(''); setOpen(true) }
  const handleClose = () => setOpen(false)
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    setError('')
    try {
      await createRental(user?.customerId, form.carId, { startDate: form.startDate, endDate: form.endDate })
      fetchRentals(); handleClose()
    } catch { setError('Failed to create rental.') }
  }

  const handleOpenPay = (rental) => {
    setPayRental(rental)
    setPayForm(emptyPayment)
    setPayError('')
    setPaySuccess(false)
    setPayOpen(true)
  }

  const handlePayChange = (e) => {
    const { name, value } = e.target
    if (name === 'cardNumber') return setPayForm({ ...payForm, cardNumber: formatCardNumber(value) })
    if (name === 'expiry') return setPayForm({ ...payForm, expiry: formatExpiry(value) })
    if (name === 'cvv') return setPayForm({ ...payForm, cvv: value.replace(/\D/g, '').slice(0, 4) })
    setPayForm({ ...payForm, [name]: value })
  }

  const handlePay = async () => {
    setPayError('')
    if (!payForm.cardNumber || !payForm.cardHolder || !payForm.expiry || !payForm.cvv) {
      setPayError('Please fill in all card details.')
      return
    }
    try {
      await api.post(`/payments/${payRental.id}/simulate`, {
        amount: payRental.totalPrice,
        method: 'CARD',
        cardNumber: payForm.cardNumber.replace(/\s/g, ''),
        cardHolder: payForm.cardHolder,
        expiry: payForm.expiry,
        cvv: payForm.cvv,
      })
      setPaySuccess(true)
      fetchRentals()
    } catch {
      setPayError('Payment failed. Please try again.')
    }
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

  const cardDigits = payForm.cardNumber.replace(/\s/g, '').padEnd(16, '•')
  const cardDisplay = [cardDigits.slice(0,4), cardDigits.slice(4,8), cardDigits.slice(8,12), cardDigits.slice(12,16)].join(' ')

  return (
    <Box sx={{ px: { xs: 3, md: 6 }, py: 5 }}>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Account</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>My Rentals</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleOpen}
          sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' }, mt: 0.5 }}>
          New Rental
        </Button>
      </Box>

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['Car', 'Start Date', 'End Date', 'Total Price', 'Status', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rentals.map((r, i) => (
                <tr key={r.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#111', fontWeight: 700 }}>{r.car?.brand} {r.car?.model}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{dayjs(r.startDate).format('DD MMM YYYY')}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{dayjs(r.endDate).format('DD MMM YYYY')}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, fontWeight: 700, color: '#111' }}>${r.totalPrice}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Box component="span" sx={{ fontSize: 9, fontWeight: 700, px: 1.2, py: 0.5, textTransform: 'uppercase', letterSpacing: '0.4px', borderRadius: '2px', ...statusStyle[r.status] }}>{r.status}</Box>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {r.status === 'PENDING' && (
                      <Tooltip title="Pay Now">
                        <IconButton size="small" onClick={() => handleOpenPay(r)} sx={{ color: '#FF6600', '&:hover': { color: '#E55A00' } }}>
                          <CreditCard sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                    {(r.status === 'PENDING' || r.status === 'ACTIVE') && (
                      <Tooltip title="Cancel">
                        <IconButton size="small" onClick={async () => { if (window.confirm('Cancel?')) { await cancelRental(r.id); fetchRentals() } }} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}>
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
                <tr><td colSpan={6} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>No rentals yet. Book your first car!</td></tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>

      {/* NEW RENTAL DIALOG */}
      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>New Rental</DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '2px' }}>{error}</Alert>}
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField label="Car" name="carId" value={form.carId} onChange={handleChange} select size="small" fullWidth required>
              {availableCars.map((c) => <MenuItem key={c.id} value={c.id}>{c.brand} {c.model} — {c.plate} (${c.dailyRate}/day)</MenuItem>)}
            </TextField>
            <Stack direction="row" spacing={2}>
              <TextField label="Start Date" name="startDate" type="date" value={form.startDate} onChange={handleChange} size="small" fullWidth InputLabelProps={{ shrink: true }} required />
              <TextField label="End Date" name="endDate" type="date" value={form.endDate} onChange={handleChange} size="small" fullWidth InputLabelProps={{ shrink: true }} required />
            </Stack>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={handleClose} sx={{ color: '#999', fontSize: 12 }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>Create</Button>
        </DialogActions>
      </Dialog>

      {/* PAYMENT DIALOG */}
      <Dialog open={payOpen} onClose={() => setPayOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>
          Pay Now
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {paySuccess ? (
            <Alert severity="success" sx={{ borderRadius: '2px' }}>
              Payment successful! Your rental is now active.
            </Alert>
          ) : (
            <Box display="flex" flexDirection="column" gap={2.5}>
              {payError && <Alert severity="error" sx={{ borderRadius: '2px' }}>{payError}</Alert>}

              {/* Amount */}
              <Box sx={{ p: 2, bgcolor: '#f9f9f9', borderRadius: '2px', border: '1px solid #f0f0f0' }}>
                <Typography sx={{ fontSize: 11, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total Amount</Typography>
                <Typography sx={{ fontSize: 24, fontWeight: 900, color: '#111' }}>${payRental?.totalPrice}</Typography>
                <Typography sx={{ fontSize: 11, color: '#999' }}>{payRental?.car?.brand} {payRental?.car?.model}</Typography>
              </Box>

              {/* Card preview */}
              <Box sx={{
                background: 'linear-gradient(135deg, #111 0%, #333 100%)',
                borderRadius: '8px', p: 3, color: '#fff', position: 'relative', minHeight: 120,
              }}>
                <Typography sx={{ fontSize: 10, opacity: 0.6, letterSpacing: '1px', textTransform: 'uppercase', mb: 2 }}>Victoria Rental</Typography>
                <Typography sx={{ fontSize: 16, fontWeight: 700, letterSpacing: '3px', mb: 1.5, fontFamily: 'monospace' }}>
                  {cardDisplay}
                </Typography>
                <Box display="flex" justifyContent="space-between">
                  <Typography sx={{ fontSize: 11, opacity: 0.8 }}>{payForm.cardHolder || 'CARDHOLDER NAME'}</Typography>
                  <Typography sx={{ fontSize: 11, opacity: 0.8 }}>{payForm.expiry || 'MM/YY'}</Typography>
                </Box>
              </Box>

              {/* Card fields */}
              <TextField label="Card Number" name="cardNumber" value={payForm.cardNumber} onChange={handlePayChange} size="small" fullWidth placeholder="1234 5678 9012 3456" sx={{ '& .MuiOutlinedInput-root': { borderRadius: '2px' } }} />
              <TextField label="Cardholder Name" name="cardHolder" value={payForm.cardHolder} onChange={handlePayChange} size="small" fullWidth placeholder="JOHN DOE" sx={{ '& .MuiOutlinedInput-root': { borderRadius: '2px' } }} />
              <Stack direction="row" spacing={2}>
                <TextField label="Expiry" name="expiry" value={payForm.expiry} onChange={handlePayChange} size="small" fullWidth placeholder="MM/YY" sx={{ '& .MuiOutlinedInput-root': { borderRadius: '2px' } }} />
                <TextField label="CVV" name="cvv" value={payForm.cvv} onChange={handlePayChange} size="small" fullWidth placeholder="123" sx={{ '& .MuiOutlinedInput-root': { borderRadius: '2px' } }} />
              </Stack>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => setPayOpen(false)} sx={{ color: '#999', fontSize: 12 }}>
            {paySuccess ? 'Close' : 'Cancel'}
          </Button>
          {!paySuccess && (
            <Button variant="contained" onClick={handlePay}
              sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>
              Pay ${payRental?.totalPrice}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  )
}