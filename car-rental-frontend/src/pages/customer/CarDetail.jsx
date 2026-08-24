import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  Box, Typography, Button, Paper, Chip, Divider,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, Alert, CircularProgress
} from '@mui/material'
import {
  DirectionsCar, LocalGasStation, EventSeat, CalendarMonth,
  Speed, Build, ArrowBack, BookOnline
} from '@mui/icons-material'
import { useAuth } from '../../context/AuthContext'
import api from '../../api/axios'

export default function CarDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [car, setCar] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activePhoto, setActivePhoto] = useState(0)

  const [bookOpen, setBookOpen] = useState(false)
  const [form, setForm] = useState({ startDate: '', endDate: '' })
  const [bookError, setBookError] = useState('')
  const [bookLoading, setBookLoading] = useState(false)
  const [bookSuccess, setBookSuccess] = useState(false)

  useEffect(() => {
    api.get(`/cars/${id}`).then((r) => {
      setCar(r.data)
      setLoading(false)
    })
  }, [id])

  const handleBook = async () => {
    setBookError('')
    setBookLoading(true)
    try {
      await api.post(`/rentals/customer/${user?.customerId}/car/${id}`, {
        startDate: form.startDate,
        endDate: form.endDate,
      })
      setBookSuccess(true)
    } catch {
      setBookError('Failed to create rental. Please check the dates.')
    } finally {
      setBookLoading(false)
    }
  }

  // Generate placeholder photos array
  const photos = car?.imageUrl
    ? [car.imageUrl]
    : [null, null, null]

  if (loading) return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="60vh">
      <CircularProgress sx={{ color: '#FF6600' }} />
    </Box>
  )

  if (!car) return (
    <Box sx={{ px: 6, py: 5 }}>
      <Typography>Car not found.</Typography>
    </Box>
  )

  const days = form.startDate && form.endDate
    ? Math.max(0, Math.ceil((new Date(form.endDate) - new Date(form.startDate)) / (1000 * 60 * 60 * 24)))
    : 0

  const totalPrice = (days * car.dailyRate).toFixed(2)

  return (
    <Box sx={{ px: { xs: 3, md: 6 }, py: 5 }}>

      {/* BACK BUTTON */}
      <Button
        startIcon={<ArrowBack />}
        onClick={() => navigate('/customer/cars')}
        sx={{ color: '#999', fontSize: 12, mb: 3, '&:hover': { color: '#111' } }}
      >
        Back to Cars
      </Button>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1.2fr 1fr' }, gap: 4 }}>

        {/* LEFT — PHOTOS */}
        <Box>
          {/* MAIN PHOTO */}
          <Box sx={{
            height: 340, bgcolor: '#f2f2f2', borderRadius: '4px', overflow: 'hidden',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            border: '1px solid #e8e8e8', mb: 1.5, position: 'relative'
          }}>
            {photos[activePhoto] ? (
              <img src={photos[activePhoto]} alt={`${car.brand} ${car.model}`}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              <Box sx={{ textAlign: 'center' }}>
                <DirectionsCar sx={{ fontSize: 100, color: '#ddd' }} />
                <Typography sx={{ fontSize: 11, color: '#ccc', mt: 1 }}>No photo available</Typography>
              </Box>
            )}
            <Box sx={{
              position: 'absolute', top: 12, left: 12,
              bgcolor: '#111', color: '#fff', fontSize: 10, fontWeight: 700,
              px: 1.5, py: 0.5, borderRadius: '2px', textTransform: 'uppercase'
            }}>
              {car.category}
            </Box>
            <Box sx={{
              position: 'absolute', top: 12, right: 12,
              bgcolor: car.status === 'AVAILABLE' ? '#FF6600' : '#999',
              color: '#fff', fontSize: 10, fontWeight: 700,
              px: 1.5, py: 0.5, borderRadius: '2px'
            }}>
              {car.status}
            </Box>
          </Box>

          {/* THUMBNAILS */}
          <Box sx={{ display: 'flex', gap: 1 }}>
            {photos.map((photo, i) => (
              <Box
                key={i}
                onClick={() => setActivePhoto(i)}
                sx={{
                  width: 80, height: 60, bgcolor: '#f2f2f2', borderRadius: '2px',
                  border: activePhoto === i ? '2px solid #FF6600' : '2px solid #e8e8e8',
                  cursor: 'pointer', overflow: 'hidden',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  transition: 'border-color 0.2s'
                }}
              >
                {photo ? (
                  <img src={photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                ) : (
                  <DirectionsCar sx={{ fontSize: 24, color: '#ddd' }} />
                )}
              </Box>
            ))}
          </Box>
        </Box>

        {/* RIGHT — DETAILS */}
        <Box>
          <Typography sx={{ fontSize: 28, fontWeight: 900, color: '#111', letterSpacing: '-0.5px', mb: 0.5 }}>
            {car.brand} {car.model}
          </Typography>
          <Typography sx={{ fontSize: 13, color: '#bbb', mb: 2 }}>
            {car.year} · {car.color} · {car.plate}
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1, mb: 3 }}>
            <Typography sx={{ fontSize: 36, fontWeight: 900, color: '#FF6600' }}>
              ${car.dailyRate}
            </Typography>
            <Typography sx={{ fontSize: 13, color: '#bbb' }}>/day</Typography>
          </Box>

          <Divider sx={{ mb: 3 }} />

          {/* SPECS */}
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 2, mb: 3 }}>
            {[
              { icon: <LocalGasStation sx={{ fontSize: 18, color: '#FF6600' }} />, label: 'Fuel Type', value: car.fuelType ?? 'N/A' },
              { icon: <EventSeat sx={{ fontSize: 18, color: '#FF6600' }} />, label: 'Seats', value: `${car.seats ?? 'N/A'} seats` },
              { icon: <CalendarMonth sx={{ fontSize: 18, color: '#FF6600' }} />, label: 'Year', value: car.year },
              { icon: <Speed sx={{ fontSize: 18, color: '#FF6600' }} />, label: 'Mileage', value: `${car.currentKm?.toLocaleString() ?? 0} km` },
              { icon: <DirectionsCar sx={{ fontSize: 18, color: '#FF6600' }} />, label: 'Category', value: car.category },
              { icon: <Build sx={{ fontSize: 18, color: '#FF6600' }} />, label: 'Last Service', value: `${car.lastServiceKm?.toLocaleString() ?? 0} km` },
            ].map((spec) => (
              <Box key={spec.label} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 1.5, bgcolor: '#f9f9f9', borderRadius: '4px', border: '1px solid #f0f0f0' }}>
                {spec.icon}
                <Box>
                  <Typography sx={{ fontSize: 9.5, color: '#bbb', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                    {spec.label}
                  </Typography>
                  <Typography sx={{ fontSize: 13, fontWeight: 700, color: '#111' }}>
                    {spec.value}
                  </Typography>
                </Box>
              </Box>
            ))}
          </Box>

          <Divider sx={{ mb: 3 }} />

          {/* BOOK BUTTON */}
          {car.status === 'AVAILABLE' ? (
            <Button
              variant="contained"
              fullWidth
              size="large"
              startIcon={<BookOnline />}
              onClick={() => setBookOpen(true)}
              sx={{
                bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' },
                borderRadius: '4px', fontSize: 14, fontWeight: 700, py: 1.5
              }}
            >
              Book This Car
            </Button>
          ) : (
            <Button variant="contained" fullWidth size="large" disabled
              sx={{ borderRadius: '4px', fontSize: 14, py: 1.5 }}>
              Not Available
            </Button>
          )}
        </Box>
      </Box>

      {/* BOOKING DIALOG */}
      <Dialog open={bookOpen} onClose={() => !bookLoading && setBookOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '4px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>
          Book — {car.brand} {car.model}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {bookSuccess ? (
            <Alert severity="success" sx={{ borderRadius: '2px' }}>
              Booking confirmed! Check My Rentals for details.
            </Alert>
          ) : (
            <Box display="flex" flexDirection="column" gap={2.5}>
              {bookError && <Alert severity="error" sx={{ borderRadius: '2px' }}>{bookError}</Alert>}
              <TextField
                label="Pickup Date"
                type="date"
                value={form.startDate}
                onChange={(e) => setForm({ ...form, startDate: e.target.value })}
                size="small" fullWidth
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: new Date().toISOString().split('T')[0] }}
              />
              <TextField
                label="Return Date"
                type="date"
                value={form.endDate}
                onChange={(e) => setForm({ ...form, endDate: e.target.value })}
                size="small" fullWidth
                InputLabelProps={{ shrink: true }}
                inputProps={{ min: form.startDate || new Date().toISOString().split('T')[0] }}
              />
              {days > 0 && (
                <Box sx={{ p: 2, bgcolor: '#fff9f5', border: '1px solid #ffd9b8', borderRadius: '2px' }}>
                  <Box display="flex" justifyContent="space-between" mb={0.5}>
                    <Typography sx={{ fontSize: 12, color: '#555' }}>${car.dailyRate} × {days} days</Typography>
                    <Typography sx={{ fontSize: 12, color: '#555' }}>${totalPrice}</Typography>
                  </Box>
                  <Divider sx={{ my: 1 }} />
                  <Box display="flex" justifyContent="space-between">
                    <Typography sx={{ fontSize: 14, fontWeight: 900, color: '#111' }}>Total</Typography>
                    <Typography sx={{ fontSize: 14, fontWeight: 900, color: '#FF6600' }}>${totalPrice}</Typography>
                  </Box>
                </Box>
              )}
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => setBookOpen(false)} sx={{ color: '#999', fontSize: 12 }} disabled={bookLoading}>
            {bookSuccess ? 'Close' : 'Cancel'}
          </Button>
          {!bookSuccess && (
            <Button
              variant="contained"
              onClick={handleBook}
              disabled={bookLoading || !form.startDate || !form.endDate || days <= 0}
              sx={{ borderRadius: '4px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' }, minWidth: 120 }}
            >
              {bookLoading ? <CircularProgress size={16} sx={{ color: '#fff' }} /> : `Confirm Booking`}
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  )
}