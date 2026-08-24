import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Alert
} from '@mui/material'
import { LocationOn, Edit, Delete } from '@mui/icons-material'
import { getAllCarLocations, setCarLocation, deleteCarLocation } from '../../api/carLocations'
import { getAllCars } from '../../api/cars'
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet'
import 'leaflet/dist/leaflet.css'
import L from 'leaflet'
import dayjs from 'dayjs'

delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
})

const emptyForm = { carId: '', latitude: '', longitude: '', address: '' }

export default function CarLocations() {
  const [locations, setLocations] = useState([])
  const [cars, setCars] = useState([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const fetchLocations = () => getAllCarLocations().then((r) => setLocations(r.data))
  useEffect(() => { fetchLocations(); getAllCars().then((r) => setCars(r.data)) }, [])

  const handleOpen = (loc = null) => {
    setForm(loc ? { carId: loc.car?.id ?? '', latitude: loc.latitude, longitude: loc.longitude, address: loc.address ?? '' } : emptyForm)
    setError(''); setOpen(true)
  }

  const handleClose = () => setOpen(false)
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    setError('')
    try {
      await setCarLocation(form.carId, { latitude: parseFloat(form.latitude), longitude: parseFloat(form.longitude), address: form.address })
      fetchLocations(); handleClose()
    } catch { setError('Failed to set location.') }
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Fleet</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>Car Locations</Typography>
        </Box>
        <Button variant="contained" startIcon={<LocationOn />} onClick={() => handleOpen()} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' }, mt: 0.5 }}>Set Location</Button>
      </Box>

      {locations.length > 0 && (
        <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden', mb: 3 }}>
          <MapContainer center={[41.3275, 19.8187]} zoom={7} style={{ height: 350, width: '100%' }}>
            <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
            {locations.map((loc) => (
              <Marker key={loc.id} position={[loc.latitude, loc.longitude]}>
                <Popup>{loc.car?.brand} {loc.car?.model} — {loc.car?.plate}<br />{loc.address ?? 'No address'}</Popup>
              </Marker>
            ))}
          </MapContainer>
        </Paper>
      )}

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['Car', 'Plate', 'Latitude', 'Longitude', 'Address', 'Updated At', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {locations.map((loc, i) => (
                <tr key={loc.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#111', fontWeight: 700 }}>{loc.car?.brand} {loc.car?.model}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{loc.car?.plate}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{loc.latitude}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{loc.longitude}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{loc.address ?? '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{dayjs(loc.updatedAt).format('DD MMM YYYY HH:mm')}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Tooltip title="Edit"><IconButton size="small" onClick={() => handleOpen(loc)} sx={{ color: '#999', '&:hover': { color: '#111' } }}><Edit sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" onClick={async () => { if (window.confirm('Delete?')) { await deleteCarLocation(loc.car?.id); fetchLocations() } }} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}><Delete sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                  </td>
                </tr>
              ))}
              {locations.length === 0 && (
                <tr><td colSpan={7} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>No locations set.</td></tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>Set Car Location</DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '2px' }}>{error}</Alert>}
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField label="Car" name="carId" value={form.carId} onChange={handleChange} select size="small" fullWidth required>
              {cars.map((c) => <MenuItem key={c.id} value={c.id}>{c.brand} {c.model} — {c.plate}</MenuItem>)}
            </TextField>
            <Box display="grid" sx={{ gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField label="Latitude" name="latitude" type="number" value={form.latitude} onChange={handleChange} size="small" required />
              <TextField label="Longitude" name="longitude" type="number" value={form.longitude} onChange={handleChange} size="small" required />
            </Box>
            <TextField label="Address" name="address" value={form.address} onChange={handleChange} size="small" fullWidth />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={handleClose} sx={{ color: '#999', fontSize: 12 }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}