import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Alert
} from '@mui/material'
import { Add, CheckCircle, Cancel, Replay, PictureAsPdf, Download } from '@mui/icons-material'
import { getAllPayments, createPayment, completePayment, failPayment, refundPayment } from '../../api/payments'
import { getAllRentals } from '../../api/rentals'
import api from '../../api/axios'
import dayjs from 'dayjs'

const METHODS = ['CASH', 'CARD', 'BANK_TRANSFER']
const statusStyle = {
  PENDING: { background: '#FF6600', color: '#fff' },
  COMPLETED: { background: '#111', color: '#fff' },
  FAILED: { background: '#f0f0f0', color: '#999' },
  REFUNDED: { background: '#f0f0f0', color: '#999' },
}
const emptyForm = { rentalId: '', amount: '', method: '' }

export default function Payments() {
  const [payments, setPayments] = useState([])
  const [rentals, setRentals] = useState([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const fetchPayments = () => getAllPayments().then((r) => setPayments(r.data))
  useEffect(() => { fetchPayments(); getAllRentals().then((r) => setRentals(r.data)) }, [])

  const handleOpen = () => { setForm(emptyForm); setError(''); setOpen(true) }
  const handleClose = () => setOpen(false)
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    setError('')
    try {
      await createPayment(form.rentalId, { amount: form.amount, method: form.method })
      fetchPayments(); handleClose()
    } catch { setError('Failed to create payment.') }
  }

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

  const handleExport = async () => {
    const res = await api.get('/excel/payments', { responseType: 'blob' })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'payments.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Operations</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>Payments</Typography>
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
            New Payment
          </Button>
        </Box>
      </Box>

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['#', 'Rental', 'Customer', 'Amount', 'Method', 'Date', 'Status', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {payments.map((p, i) => (
                <tr key={p.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#999' }}>#{p.id}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>#{p.rental?.id}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#111', fontWeight: 600 }}>{p.rental?.customer?.user?.name ?? '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, fontWeight: 700, color: '#111' }}>${p.amount}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{p.method}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{dayjs(p.paymentDate).format('DD MMM YYYY HH:mm')}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Box component="span" sx={{ fontSize: 9, fontWeight: 700, px: 1.2, py: 0.5, textTransform: 'uppercase', letterSpacing: '0.4px', borderRadius: '2px', ...statusStyle[p.status] }}>{p.status}</Box>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    {p.status === 'PENDING' && <>
                      <Tooltip title="Complete">
                        <IconButton size="small" onClick={async () => { await completePayment(p.id); fetchPayments() }} sx={{ color: '#111' }}>
                          <CheckCircle sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Fail">
                        <IconButton size="small" onClick={async () => { await failPayment(p.id); fetchPayments() }} sx={{ color: '#999' }}>
                          <Cancel sx={{ fontSize: 16 }} />
                        </IconButton>
                      </Tooltip>
                    </>}
                    {p.status === 'COMPLETED' && (
                      <Tooltip title="Refund">
                        <IconButton size="small" onClick={async () => { await refundPayment(p.id); fetchPayments() }} sx={{ color: '#FF6600' }}>
                          <Replay sx={{ fontSize: 16 }} />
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
                <tr><td colSpan={8} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>No payments found.</td></tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>New Payment</DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '2px' }}>{error}</Alert>}
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField label="Rental" name="rentalId" value={form.rentalId} onChange={handleChange} select size="small" fullWidth required>
              {rentals.map((r) => <MenuItem key={r.id} value={r.id}>#{r.id} — {r.customer?.user?.name} ({r.car?.brand} {r.car?.model})</MenuItem>)}
            </TextField>
            <TextField label="Amount" name="amount" type="number" value={form.amount} onChange={handleChange} size="small" fullWidth required />
            <TextField label="Method" name="method" value={form.method} onChange={handleChange} select size="small" fullWidth required>
              {METHODS.map((m) => <MenuItem key={m} value={m}>{m}</MenuItem>)}
            </TextField>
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