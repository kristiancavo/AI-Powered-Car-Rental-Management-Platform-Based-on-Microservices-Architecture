import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Alert, Stack
} from '@mui/material'
import { Add, Edit, Delete, Build, Download, Speed,} from '@mui/icons-material'
import { getAllCars, createCar, updateCar, deleteCar } from '../../api/cars'
import api from '../../api/axios'
 
const CATEGORIES = ['ECONOMY', 'STANDARD', 'SUV', 'LUXURY', 'VAN']
const STATUSES = ['AVAILABLE', 'RENTED', 'MAINTENANCE']
const FUEL_TYPES = ['GASOLINE', 'DIESEL', 'ELECTRIC', 'HYBRID']
 
const emptyForm = {
  brand: '', model: '', year: '', plate: '', category: '',
  dailyRate: '', status: 'AVAILABLE', fuelType: '', seats: '', color: '', imageUrl: ''
}
 
const statusStyle = {
  AVAILABLE: { background: '#FF6600', color: '#fff' },
  RENTED: { background: '#111', color: '#fff' },
  MAINTENANCE: { background: '#f0f0f0', color: '#999' },
}
 
const Row = ({ children }) => (
  <Stack direction="row" spacing={2} sx={{ width: '100%' }}>
    {children}
  </Stack>
)
 
export default function Cars() {
  const [cars, setCars] = useState([])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')
  const [kmOpen, setKmOpen] = useState(false)
  const [selectedCar, setSelectedCar] = useState(null)
  const [newKm, setNewKm] = useState('')
  const [maintChecking, setMaintChecking] = useState(false)
  const [maintResult, setMaintResult] = useState('')
 
  const fetchCars = () => getAllCars().then((r) => setCars(r.data))
  useEffect(() => { fetchCars() }, [])
 
  const handleOpen = (car = null) => {
    setEditing(car)
    setForm(car ? { ...car } : emptyForm)
    setError('')
    setOpen(true)
  }
 
  const handleClose = () => { setOpen(false); setEditing(null) }
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })
 
  const handleSubmit = async () => {
    setError('')
    try {
      if (editing) await updateCar(editing.id, form)
      else await createCar(form)
      fetchCars()
      handleClose()
    } catch {
      setError('Failed to save car. Check all fields.')
    }
  }
 
  const handleDelete = async (id) => {
    if (!window.confirm('Delete this car?')) return
    await deleteCar(id)
    fetchCars()
  }
 
  const handleOpenKm = (car) => {
    setSelectedCar(car)
    setNewKm(car.currentKm ?? 0)
    setKmOpen(true)
  }
 
  const handleUpdateKm = async () => {
    try {
      await api.put(`/maintenance/cars/${selectedCar.id}/kilometers?km=${newKm}`)
      fetchCars()
      setKmOpen(false)
    } catch {
      alert('Failed to update km.')
    }
  }
 
  const handleMarkServiced = async (carId) => {
    if (!window.confirm('Mark this car as serviced?')) return
    try {
      await api.put(`/maintenance/cars/${carId}/serviced`)
      fetchCars()
    } catch {
      alert('Failed to mark as serviced.')
    }
  }
 
  const handleRunMaintenance = async () => {
    setMaintChecking(true)
    setMaintResult('')
    try {
      await api.post('/maintenance/check')
      await fetchCars()
      const flagged = cars.filter(c => c.status === 'MAINTENANCE').length
      setMaintResult(`Maintenance check complete. ${flagged} vehicle(s) flagged.`)
    } catch {
      setMaintResult('Maintenance check failed.')
    } finally {
      setMaintChecking(false)
    }
  }
 
  const handleExport = async () => {
    const res = await api.get('/excel/cars', { responseType: 'blob' })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'fleet.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
  }
 
  return (
    <Box>
      {/* HEADER */}
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>
            Fleet
          </Typography>
          <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>
            Cars
          </Typography>
        </Box>
        <Box display="flex" gap={1} alignItems="center">
          {maintResult && (
            <Typography sx={{ fontSize: 11, color: '#FF6600', fontWeight: 600 }}>{maintResult}</Typography>
          )}
          <Button variant="outlined" startIcon={<Download />} onClick={handleExport}
            sx={{ borderRadius: '2px', fontSize: 12, borderColor: '#e8e8e8', color: '#555', '&:hover': { borderColor: '#111', color: '#111' } }}>
            Export Excel
          </Button>
          <Button
            variant="outlined"
            startIcon={<Build />}
            onClick={handleRunMaintenance}
            disabled={maintChecking}
            sx={{ borderRadius: '2px', fontSize: 12, borderColor: '#e8e8e8', color: '#555', '&:hover': { borderColor: '#FF6600', color: '#FF6600' } }}
          >
            {maintChecking ? 'Checking...' : 'Run Maintenance Check'}
          </Button>
          <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()}
            sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>
            Add Car
          </Button>
        </Box>
      </Box>
 
      {/* TABLE */}
      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['Brand', 'Model', 'Year', 'Plate', 'Category', 'Daily Rate', 'Fuel', 'Seats', 'Current KM', 'Status', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cars.map((car, i) => (
                <tr key={car.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#111', fontWeight: 700 }}>{car.brand}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{car.model}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{car.year}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333', fontWeight: 600 }}>{car.plate}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{car.category}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#111', fontWeight: 700 }}>${car.dailyRate}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{car.fuelType ?? '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{car.seats ?? '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{car.currentKm ?? 0} km</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Box component="span" sx={{
                      fontSize: 9, fontWeight: 700, px: 1.2, py: 0.5,
                      textTransform: 'uppercase', letterSpacing: '0.4px', borderRadius: '2px',
                      ...statusStyle[car.status]
                    }}>
                      {car.status}
                    </Box>
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <Tooltip title="Edit">
                      <IconButton size="small" onClick={() => handleOpen(car)} sx={{ color: '#999', '&:hover': { color: '#111' } }}>
                        <Edit sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Update KM">
                      <IconButton size="small" onClick={() => handleOpenKm(car)} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}>
                        <Speed sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Mark Serviced">
                      <IconButton size="small" onClick={() => handleMarkServiced(car.id)} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}>
                        <Build sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" onClick={() => handleDelete(car.id)} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}>
                        <Delete sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </td>
                </tr>
              ))}
              {cars.length === 0 && (
                <tr>
                  <td colSpan={11} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>
                    No cars found. Add your first car!
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>
 
      {/* CAR DIALOG */}
      <Dialog open={open} onClose={handleClose} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>
          {editing ? 'Edit Car' : 'Add Car'}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '2px' }}>{error}</Alert>}
          <Stack spacing={2} sx={{ mt: 1 }}>
            <Row>
              <TextField label="Brand" name="brand" value={form.brand} onChange={handleChange} size="small" fullWidth required />
              <TextField label="Model" name="model" value={form.model} onChange={handleChange} size="small" fullWidth required />
            </Row>
            <Row>
              <TextField label="Year" name="year" type="number" value={form.year} onChange={handleChange} size="small" fullWidth required />
              <TextField label="Plate" name="plate" value={form.plate} onChange={handleChange} size="small" fullWidth required />
            </Row>
            <Row>
              <TextField label="Category" name="category" value={form.category} onChange={handleChange} select size="small" fullWidth required>
                {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
              </TextField>
              <TextField label="Daily Rate ($)" name="dailyRate" type="number" value={form.dailyRate} onChange={handleChange} size="small" fullWidth required />
            </Row>
            <Row>
              <TextField label="Status" name="status" value={form.status} onChange={handleChange} select size="small" fullWidth required>
                {STATUSES.map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
              </TextField>
              <TextField label="Fuel Type" name="fuelType" value={form.fuelType} onChange={handleChange} select size="small" fullWidth>
                <MenuItem value="">— None —</MenuItem>
                {FUEL_TYPES.map((f) => <MenuItem key={f} value={f}>{f}</MenuItem>)}
              </TextField>
            </Row>
            <Row>
              <TextField label="Seats" name="seats" type="number" value={form.seats} onChange={handleChange} size="small" fullWidth />
              <TextField label="Color" name="color" value={form.color} onChange={handleChange} size="small" fullWidth />
            </Row>
            <TextField
              label="Image URL"
              name="imageUrl"
              value={form.imageUrl || ''}
              onChange={handleChange}
              size="small"
              fullWidth
              placeholder="https://..."
              helperText="Paste any direct image URL from the web"
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={handleClose} sx={{ color: '#999', fontSize: 12 }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit}
            sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>
            {editing ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
 
      {/* KM DIALOG */}
      <Dialog open={kmOpen} onClose={() => setKmOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>
          Update Kilometers
        </DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          <Typography sx={{ fontSize: 12, color: '#555', mb: 2 }}>
            {selectedCar?.brand} {selectedCar?.model} — Current: {selectedCar?.currentKm ?? 0} km
          </Typography>
          <TextField
            label="New Kilometers"
            type="number"
            value={newKm}
            onChange={(e) => setNewKm(e.target.value)}
            fullWidth
            size="small"
          />
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => setKmOpen(false)} sx={{ color: '#999', fontSize: 12 }}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdateKm}
            sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>
            Update
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}
 