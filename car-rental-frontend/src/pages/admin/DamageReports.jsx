import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Alert
} from '@mui/material'
import { Add, Delete } from '@mui/icons-material'
import { getAllDamageReports, createDamageReport, updateDamageReportStatus, deleteDamageReport } from '../../api/damageReports'
import { getAllRentals } from '../../api/rentals'
import { getAllCars } from '../../api/cars'
import dayjs from 'dayjs'

const STATUSES = ['REPORTED', 'UNDER_REVIEW', 'RESOLVED']
const statusStyle = {
  REPORTED: { background: '#FF6600', color: '#fff' },
  UNDER_REVIEW: { background: '#111', color: '#fff' },
  RESOLVED: { background: '#f0f0f0', color: '#999' },
}
const emptyForm = { rentalId: '', carId: '', description: '', repairCost: '', imageUrl: '' }

export default function DamageReports() {
  const [reports, setReports] = useState([])
  const [rentals, setRentals] = useState([])
  const [cars, setCars] = useState([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const fetchReports = () => getAllDamageReports().then((r) => setReports(r.data))
  useEffect(() => { fetchReports(); getAllRentals().then((r) => setRentals(r.data)); getAllCars().then((r) => setCars(r.data)) }, [])

  const handleOpen = () => { setForm(emptyForm); setError(''); setOpen(true) }
  const handleClose = () => setOpen(false)
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    setError('')
    try {
      await createDamageReport(form.rentalId, form.carId, { description: form.description, repairCost: form.repairCost || null, imageUrl: form.imageUrl || null })
      fetchReports(); handleClose()
    } catch { setError('Failed to create damage report.') }
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Management</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>Damage Reports</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={handleOpen} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' }, mt: 0.5 }}>New Report</Button>
      </Box>

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['#', 'Car', 'Rental', 'Description', 'Repair Cost', 'Reported At', 'Status', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reports.map((r, i) => (
                <tr key={r.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#999' }}>#{r.id}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#111', fontWeight: 600 }}>{r.car ? `${r.car.brand} ${r.car.model}` : '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>#{r.rental?.id}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333', maxWidth: 200 }}>{r.description}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{r.repairCost ? `$${r.repairCost}` : '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{dayjs(r.reportedAt).format('DD MMM YYYY')}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <TextField select size="small" value={r.status} onChange={(e) => { updateDamageReportStatus(r.id, e.target.value).then(fetchReports) }} sx={{ minWidth: 130, '& .MuiOutlinedInput-root': { fontSize: 10, borderRadius: '2px' } }}>
                      {STATUSES.map((s) => <MenuItem key={s} value={s} sx={{ fontSize: 10 }}>{s}</MenuItem>)}
                    </TextField>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <Tooltip title="Delete"><IconButton size="small" onClick={async () => { if (window.confirm('Delete?')) { await deleteDamageReport(r.id); fetchReports() } }} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}><Delete sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr><td colSpan={8} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>No damage reports found.</td></tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>New Damage Report</DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '2px' }}>{error}</Alert>}
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField label="Rental" name="rentalId" value={form.rentalId} onChange={handleChange} select size="small" fullWidth required>
              {rentals.map((r) => <MenuItem key={r.id} value={r.id}>#{r.id} — {r.customer?.user?.name}</MenuItem>)}
            </TextField>
            <TextField label="Car" name="carId" value={form.carId} onChange={handleChange} select size="small" fullWidth required>
              {cars.map((c) => <MenuItem key={c.id} value={c.id}>{c.brand} {c.model} — {c.plate}</MenuItem>)}
            </TextField>
            <TextField label="Description" name="description" value={form.description} onChange={handleChange} size="small" fullWidth required multiline rows={3} />
            <TextField label="Repair Cost" name="repairCost" type="number" value={form.repairCost} onChange={handleChange} size="small" fullWidth />
            <TextField label="Image URL" name="imageUrl" value={form.imageUrl} onChange={handleChange} size="small" fullWidth />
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