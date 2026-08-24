import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Alert
} from '@mui/material'
import { Add, Delete } from '@mui/icons-material'
import { getAllDocuments, uploadDocument, deleteDocument } from '../../api/documents'
import { getAllCustomers } from '../../api/customers'
import dayjs from 'dayjs'

const DOC_TYPES = ['DRIVERS_LICENSE', 'CONTRACT', 'INVOICE', 'DAMAGE_PHOTO', 'OTHER']
const emptyForm = { customerId: '', rentalId: '', documentType: '', file: null }

export default function Documents() {
  const [documents, setDocuments] = useState([])
  const [customers, setCustomers] = useState([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const fetchDocuments = () => getAllDocuments().then((r) => setDocuments(r.data))
  useEffect(() => { fetchDocuments(); getAllCustomers().then((r) => setCustomers(r.data)) }, [])

  const handleOpen = () => { setForm(emptyForm); setError(''); setOpen(true) }
  const handleClose = () => setOpen(false)
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
  const handleFileChange = (e) => setForm({ ...form, file: e.target.files[0] })

  const handleSubmit = async () => {
    setError('')
    if (!form.file) { setError('Please select a file.'); return }
    try {
      await uploadDocument(form.customerId, form.rentalId || null, form.documentType, form.file)
      fetchDocuments(); handleClose()
    } catch { setError('Failed to upload document.') }
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Management</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>Documents</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleOpen} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' }, mt: 0.5 }}>Upload Document</Button>
      </Box>

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['#', 'Customer', 'Rental', 'Filename', 'Type', 'Uploaded At', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {documents.map((d, i) => (
                <tr key={d.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#999' }}>#{d.id}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#111', fontWeight: 600 }}>{d.customer?.user?.name ?? '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{d.rental ? `#${d.rental.id}` : '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{d.filename}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{d.documentType}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{dayjs(d.uploadedAt).format('DD MMM YYYY HH:mm')}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Tooltip title="Delete"><IconButton size="small" onClick={async () => { if (window.confirm('Delete?')) { await deleteDocument(d.id); fetchDocuments() } }} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}><Delete sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                  </td>
                </tr>
              ))}
              {documents.length === 0 && (
                <tr><td colSpan={7} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>No documents found.</td></tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>Upload Document</DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '2px' }}>{error}</Alert>}
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField label="Customer" name="customerId" value={form.customerId} onChange={handleChange} select size="small" fullWidth required>
              {customers.map((c) => <MenuItem key={c.id} value={c.id}>{c.user?.name} ({c.user?.email})</MenuItem>)}
            </TextField>
            <TextField label="Rental ID (optional)" name="rentalId" value={form.rentalId} onChange={handleChange} size="small" fullWidth />
            <TextField label="Document Type" name="documentType" value={form.documentType} onChange={handleChange} select size="small" fullWidth required>
              {DOC_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
            </TextField>
            <Button variant="outlined" component="label" fullWidth sx={{ borderRadius: '2px', fontSize: 12 }}>
              {form.file ? form.file.name : 'Select File'}
              <input type="file" hidden onChange={handleFileChange} />
            </Button>
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={handleClose} sx={{ color: '#999', fontSize: 12 }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>Upload</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}