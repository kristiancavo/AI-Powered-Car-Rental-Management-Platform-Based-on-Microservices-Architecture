import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, IconButton, Tooltip, Button,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, CircularProgress
} from '@mui/material'
import { PictureAsPdf, CreditCard } from '@mui/icons-material'
import { getPaymentsByRental } from '../../api/payments'
import { getRentalsByCustomer } from '../../api/rentals'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'
import dayjs from 'dayjs'

const statusStyle = {
  PENDING: { background: '#FF6600', color: '#fff' },
  COMPLETED: { background: '#111', color: '#fff' },
  FAILED: { background: '#f0f0f0', color: '#999' },
  REFUNDED: { background: '#f0f0f0', color: '#999' },
}

export default function MyPayments() {
  const { user } = useAuth()
  const [payments, setPayments] = useState([])
  const [payOpen, setPayOpen] = useState(false)
  const [selectedPayment, setSelectedPayment] = useState(null)
  const [cardForm, setCardForm] = useState({ cardHolder: '', cardNumber: '', expiry: '', cvv: '' })
  const [payLoading, setPayLoading] = useState(false)
  const [payResult, setPayResult] = useState(null)

  const fetchPayments = () => {
    getRentalsByCustomer(user?.customerId).then(async (r) => {
      const allPayments = await Promise.all(r.data.map((rental) => getPaymentsByRental(rental.id).then((p) => p.data)))
      setPayments(allPayments.flat())
    })
  }

  useEffect(() => { fetchPayments() }, [])

  const handleDownloadInvoice = async (paymentId) => {
    const res = await api.get(`/pdf/invoice/${paymentId}`, { responseType: 'blob' })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', `invoice-${paymentId}.pdf`)
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  const handleOpenPay = (payment) => {
    setSelectedPayment(payment)
    setCardForm({ cardHolder: '', cardNumber: '', expiry: '', cvv: '' })
    setPayResult(null)
    setPayOpen(true)
  }

  const handleCardChange = (e) => {
    let { name, value } = e.target
    if (name === 'cardNumber') {
      value = value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim()
    }
    if (name === 'expiry') {
      value = value.replace(/\D/g, '').slice(0, 4)
      if (value.length > 2) value = value.slice(0, 2) + '/' + value.slice(2)
    }
    if (name === 'cvv') {
      value = value.replace(/\D/g, '').slice(0, 4)
    }
    setCardForm({ ...cardForm, [name]: value })
  }

  const handlePay = async () => {
    setPayLoading(true)
    setPayResult(null)
    try {
      const res = await api.post(`/payments/${selectedPayment.id}/simulate`, {
        cardHolder: cardForm.cardHolder,
        cardNumber: cardForm.cardNumber.replace(/\s/g, ''),
        expiry: cardForm.expiry,
        cvv: cardForm.cvv,
      })
      setPayResult(res.data)
      if (res.data.success) {
        fetchPayments()
      }
    } catch {
      setPayResult({ success: false, message: 'Payment failed. Please try again.' })
    } finally {
      setPayLoading(false)
    }
  }

  return (
    <Box sx={{ px: { xs: 3, md: 6 }, py: 5 }}>
      <Box sx={{ mb: 4 }}>
        <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Account</Typography>
        <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>My Payments</Typography>
      </Box>

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['Rental ID', 'Amount', 'Method', 'Date', 'Status', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((p, i) => (
                <tr key={p.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#999' }}>#{p.rental?.id}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, fontWeight: 700, color: '#111' }}>${p.amount}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{p.method}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{dayjs(p.paymentDate).format('DD MMM YYYY HH:mm')}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Box component="span" sx={{ fontSize: 9, fontWeight: 700, px: 1.2, py: 0.5, textTransform: 'uppercase', letterSpacing: '0.4px', borderRadius: '2px', ...statusStyle[p.status] }}>{p.status}</Box>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {p.status === 'PENDING' && (
                      <Tooltip title="Pay Now">
                        <IconButton size="small" onClick={() => handleOpenPay(p)} sx={{ color: '#FF6600', '&:hover': { color: '#E55A00' } }}>
                          <CreditCard sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    )}
                    <Tooltip title="Download Invoice">
                      <IconButton size="small" onClick={() => handleDownloadInvoice(p.id)} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}>
                        <PictureAsPdf sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </td>
                </tr>
              ))}
              {payments.length === 0 && (
                <tr><td colSpan={6} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>No payments found.</td></tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>

      {/* PAYMENT MODAL */}
      <Dialog open={payOpen} onClose={() => !payLoading && setPayOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '4px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>
          Pay ${selectedPayment?.amount}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>

          {/* CARD VISUAL */}
          <Box sx={{
            background: 'linear-gradient(135deg, #111 0%, #333 100%)',
            borderRadius: '12px', p: 3, mb: 3, color: '#fff', position: 'relative', overflow: 'hidden'
          }}>
            <Box sx={{ position: 'absolute', top: -20, right: -20, width: 120, height: 120, borderRadius: '50%', bgcolor: 'rgba(255,102,0,0.3)' }} />
            <Box sx={{ position: 'absolute', top: 20, right: 20, width: 80, height: 80, borderRadius: '50%', bgcolor: 'rgba(255,102,0,0.2)' }} />
            <Typography sx={{ fontSize: 10, color: 'rgba(255,255,255,0.5)', mb: 2, letterSpacing: '2px' }}>VICTORIA RENTAL</Typography>
            <Typography sx={{ fontSize: 18, fontWeight: 700, letterSpacing: '3px', mb: 2, fontFamily: 'monospace' }}>
              {cardForm.cardNumber || '•••• •••• •••• ••••'}
            </Typography>
            <Box display="flex" justifyContent="space-between">
              <Box>
                <Typography sx={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', letterSpacing: '1px' }}>CARD HOLDER</Typography>
                <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{cardForm.cardHolder || 'FULL NAME'}</Typography>
              </Box>
              <Box>
                <Typography sx={{ fontSize: 9, color: 'rgba(255,255,255,0.5)', letterSpacing: '1px' }}>EXPIRES</Typography>
                <Typography sx={{ fontSize: 12, fontWeight: 600 }}>{cardForm.expiry || 'MM/YY'}</Typography>
              </Box>
            </Box>
          </Box>

          {payResult && (
            <Alert severity={payResult.success ? 'success' : 'error'} sx={{ mb: 2, borderRadius: '2px' }}>
              {payResult.message}
            </Alert>
          )}

          {!payResult?.success && (
            <Box display="flex" flexDirection="column" gap={2}>
              <TextField
                label="Card Holder Name"
                name="cardHolder"
                value={cardForm.cardHolder}
                onChange={handleCardChange}
                size="small"
                fullWidth
                placeholder="John Doe"
              />
              <TextField
                label="Card Number"
                name="cardNumber"
                value={cardForm.cardNumber}
                onChange={handleCardChange}
                size="small"
                fullWidth
                placeholder="1234 5678 9012 3456"
                inputProps={{ maxLength: 19 }}
              />
              <Box display="grid" sx={{ gridTemplateColumns: '1fr 1fr', gap: 2 }}>
                <TextField
                  label="Expiry (MM/YY)"
                  name="expiry"
                  value={cardForm.expiry}
                  onChange={handleCardChange}
                  size="small"
                  placeholder="MM/YY"
                  inputProps={{ maxLength: 5 }}
                />
                <TextField
                  label="CVV"
                  name="cvv"
                  value={cardForm.cvv}
                  onChange={handleCardChange}
                  size="small"
                  placeholder="123"
                  inputProps={{ maxLength: 4 }}
                />
              </Box>
              <Typography sx={{ fontSize: 10, color: '#bbb', textAlign: 'center' }}>
                🔒 Test mode — use any 16-digit card number
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => setPayOpen(false)} sx={{ color: '#999', fontSize: 12 }} disabled={payLoading}>
            {payResult?.success ? 'Close' : 'Cancel'}
          </Button>
          {!payResult?.success && (
            <Button
              variant="contained"
              onClick={handlePay}
              disabled={payLoading || !cardForm.cardNumber || !cardForm.expiry || !cardForm.cvv || !cardForm.cardHolder}
              sx={{ borderRadius: '4px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' }, minWidth: 120 }}
            >
              {payLoading ? <CircularProgress size={16} sx={{ color: '#fff' }} /> : `Pay $${selectedPayment?.amount}`}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  )
}