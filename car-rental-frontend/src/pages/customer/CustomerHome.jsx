import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box, Typography, Button, Paper, TextField, InputAdornment
} from '@mui/material'
import Grid from '@mui/material/Grid'
import {
  DirectionsCar, LocationOn, CalendarToday, Search,
  Shield, HeadsetMic, Star
} from '@mui/icons-material'
import { getAvailableCars } from '../../api/cars'
import { useAuth } from '../../context/AuthContext'

export default function CustomerHome() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [cars, setCars] = useState([])
  const [location, setLocation] = useState('Tirana International Airport')
  const [pickupDate, setPickupDate] = useState('')
  const [returnDate, setReturnDate] = useState('')

  useEffect(() => {
    getAvailableCars().then((r) => setCars(r.data))
  }, [])

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null
    return imageUrl.replace(/%7C/g, '|').split('|')[0].trim()
  }

  return (
    <Box sx={{ width: '100%', bgcolor: '#fff' }}>

      {/* PROMO BANNER */}
      <Box sx={{ bgcolor: '#FF6600', py: 1.2, textAlign: 'center' }}>
        <Typography sx={{ fontSize: 12, fontWeight: 600, color: '#fff' }}>
          Welcome back, <strong>{user?.name}</strong>! You have loyalty points available.{' '}
          <Box component="span" sx={{ textDecoration: 'underline', cursor: 'pointer' }} onClick={() => navigate('/customer/loyalty-points')}>
            Redeem now →
          </Box>
        </Typography>
      </Box>

      {/* HERO */}
      <Box sx={{ bgcolor: '#1b1b1b', pt: 5, pb: 0 }}>
        <Box sx={{ px: { xs: 3, md: 6 } }}>
          <Typography sx={{ fontSize: { xs: 26, md: 34 }, fontWeight: 900, color: '#fff', letterSpacing: '-0.8px', lineHeight: 1.15, mb: 1 }}>
            Premium Car Rental<br />
            <Box component="span" sx={{ color: '#FF6600' }}>at prices you'll love.</Box>
          </Typography>
          <Typography sx={{ fontSize: 13, color: 'rgba(255,255,255,0.4)', mb: 3 }}>
            Albania's finest fleet — from economy to luxury.
          </Typography>
        </Box>

        {/* BOOKING WIDGET */}
        <Paper elevation={0} sx={{ p: { xs: 2.5, md: 3 }, borderRadius: '2px 2px 0 0' }}>
          {/* TABS */}
          <Box display="flex" gap={1} mb={2.5}>
            {['Cars', 'Long Term', 'Subscription'].map((t, i) => (
              <Box key={t} sx={{
                px: 2.5, py: 0.9, fontSize: 12, fontWeight: 600,
                border: '1.5px solid', cursor: 'pointer', borderRadius: '100px',
                borderColor: i === 0 ? '#111' : '#ddd',
                bgcolor: i === 0 ? '#111' : '#fff',
                color: i === 0 ? '#fff' : '#888',
                display: 'flex', alignItems: 'center', gap: 0.8,
                whiteSpace: 'nowrap',
              }}>
                {i === 0 && <DirectionsCar sx={{ fontSize: 15 }} />}
                {t}
              </Box>
            ))}
          </Box>

          {/* FIELDS */}
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr auto' }, gap: 1.5, alignItems: 'flex-end' }}>
            <Box>
              <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.9px', mb: 0.6 }}>
                Pickup & return location
              </Typography>
              <TextField size="small" fullWidth value={location} onChange={(e) => setLocation(e.target.value)}
                InputProps={{ startAdornment: <InputAdornment position="start"><LocationOn sx={{ fontSize: 16, color: '#ccc' }} /></InputAdornment> }}
                sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#fafafa', borderRadius: '2px', fontSize: 13 } }}
              />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.9px', mb: 0.6 }}>
                Pickup date
              </Typography>
              <TextField size="small" fullWidth type="date" value={pickupDate} onChange={(e) => setPickupDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                InputProps={{ startAdornment: <InputAdornment position="start"><CalendarToday sx={{ fontSize: 15, color: '#ccc' }} /></InputAdornment> }}
                sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#fafafa', borderRadius: '2px', fontSize: 13 } }}
              />
            </Box>
            <Box>
              <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: '#aaa', textTransform: 'uppercase', letterSpacing: '0.9px', mb: 0.6 }}>
                Return date
              </Typography>
              <TextField size="small" fullWidth type="date" value={returnDate} onChange={(e) => setReturnDate(e.target.value)}
                InputLabelProps={{ shrink: true }}
                InputProps={{ startAdornment: <InputAdornment position="start"><CalendarToday sx={{ fontSize: 15, color: '#ccc' }} /></InputAdornment> }}
                sx={{ '& .MuiOutlinedInput-root': { bgcolor: '#fafafa', borderRadius: '2px', fontSize: 13 } }}
              />
            </Box>
            <Button variant="contained" startIcon={<Search />} onClick={() => navigate('/customer/cars')}
              sx={{ height: 40, px: 3, borderRadius: '2px', fontSize: 12, whiteSpace: 'nowrap', bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>
              Show Cars
            </Button>
          </Box>

          {/* PROMO */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mt: 2, p: 1.5, bgcolor: '#fff9f5', border: '1px solid #ffd9b8', borderRadius: '2px' }}>
            <Box sx={{ width: 26, height: 26, bgcolor: '#FF6600', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <Star sx={{ fontSize: 13, color: '#fff' }} />
            </Box>
            <Typography sx={{ fontSize: 11.5, color: '#555', fontWeight: 500, flex: 1 }}>
              <strong>VICTORIA ONE:</strong> Drive more, save more! Up to 20% off for members.
            </Typography>
            <Typography sx={{ fontSize: 11.5, color: '#000', fontWeight: 700, textDecoration: 'underline', cursor: 'pointer', whiteSpace: 'nowrap' }}
              onClick={() => navigate('/customer/loyalty-points')}>
              Join and save now
            </Typography>
          </Box>
        </Paper>
      </Box>

      {/* FEATURES */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' }, bgcolor: '#fff', borderTop: '1px solid #f0f0f0', borderBottom: '1px solid #f0f0f0' }}>
        {[
          { icon: <Shield sx={{ fontSize: 20, color: '#fff' }} />, title: 'Best Price Guaranteed', sub: 'No hidden costs, ever' },
          { icon: <DirectionsCar sx={{ fontSize: 20, color: '#fff' }} />, title: 'Distinctive Fleet', sub: 'Economy to luxury vehicles' },
          { icon: <HeadsetMic sx={{ fontSize: 20, color: '#fff' }} />, title: 'Exceptional Service', sub: 'Stress-free experience' },
        ].map((f, i) => (
          <Box key={i} sx={{ p: 2.5, display: 'flex', alignItems: 'center', gap: 1.8, borderRight: { md: i < 2 ? '1px solid #f0f0f0' : 'none' } }}>
            <Box sx={{ width: 40, height: 40, bgcolor: '#FF6600', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, borderRadius: '2px' }}>
              {f.icon}
            </Box>
            <Box>
              <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#111' }}>{f.title}</Typography>
              <Typography sx={{ fontSize: 10.5, color: '#aaa', mt: 0.3 }}>{f.sub}</Typography>
            </Box>
          </Box>
        ))}
      </Box>

      {/* ORANGE SECTION */}
      <Box sx={{ bgcolor: '#FF6600', py: 6, textAlign: 'center', px: 3 }}>
        <Typography sx={{ fontSize: { xs: 22, md: 30 }, fontWeight: 900, color: '#000', textTransform: 'uppercase', letterSpacing: '-0.5px', lineHeight: 1.1 }}>
          Member-only rates<br />with VICTORIA ONE
        </Typography>
        <Typography sx={{ fontSize: 12, color: 'rgba(0,0,0,0.55)', mt: 1, fontWeight: 500 }}>
          Join now to unlock savings and exclusive rewards!
        </Typography>
        <Button variant="contained" color="secondary"
          sx={{ mt: 2.5, px: 4, py: 1.2, borderRadius: '2px', fontSize: 12 }}
          onClick={() => navigate('/customer/loyalty-points')}>
          Join for free →
        </Button>
      </Box>

      {/* AVAILABLE CARS */}
      <Box sx={{ px: { xs: 3, md: 6 }, py: 5, bgcolor: '#f6f6f6' }}>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography sx={{ fontSize: 20, fontWeight: 900, color: '#111', letterSpacing: '-0.4px' }}>
            Available Cars
          </Typography>
          <Typography sx={{ fontSize: 11, color: '#FF6600', fontWeight: 700, cursor: 'pointer', textTransform: 'uppercase', letterSpacing: '0.4px' }}
            onClick={() => navigate('/customer/cars')}>
            View all →
          </Typography>
        </Box>

        <Grid container spacing={2}>
          {cars.slice(0, 6).map((car) => {
            const imgUrl = getImageUrl(car.imageUrl)
            return (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={car.id}>
                <Paper
                  elevation={0}
                  onClick={() => navigate(`/customer/cars/${car.id}`)}
                  sx={{
                    border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden',
                    cursor: 'pointer',
                    '&:hover': { boxShadow: '0 4px 20px rgba(0,0,0,0.08)' },
                    transition: 'box-shadow 0.2s'
                  }}>

                  {/* CAR IMAGE */}
                  <Box sx={{ height: 160, bgcolor: '#f2f2f2', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {imgUrl ? (
                      <img
                        src={imgUrl}
                        alt={`${car.brand} ${car.model}`}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
                      />
                    ) : null}
                    <Box sx={{
                      display: imgUrl ? 'none' : 'flex',
                      width: '100%', height: '100%',
                      alignItems: 'center', justifyContent: 'center',
                      position: 'absolute', top: 0, left: 0
                    }}>
                      <DirectionsCar sx={{ fontSize: 60, color: '#ddd' }} />
                    </Box>
                    <Box sx={{ position: 'absolute', top: 10, left: 10, bgcolor: '#111', color: '#fff', fontSize: 9, fontWeight: 700, px: 1, py: 0.4, textTransform: 'uppercase', letterSpacing: '0.4px', borderRadius: '2px', zIndex: 2 }}>
                      {car.category}
                    </Box>
                    <Box sx={{ position: 'absolute', top: 10, right: 10, bgcolor: '#FF6600', color: '#fff', fontSize: 9, fontWeight: 700, px: 1, py: 0.4, borderRadius: '2px', zIndex: 2 }}>
                      Available
                    </Box>
                  </Box>

                  <Box sx={{ p: 2 }}>
                    <Typography sx={{ fontSize: 14, fontWeight: 800, color: '#111', letterSpacing: '-0.2px', mb: 0.5 }}>
                      {car.brand} {car.model}
                    </Typography>
                    <Typography sx={{ fontSize: 11, color: '#bbb', mb: 1.5 }}>
                      {car.seats} seats · {car.fuelType} · {car.year}
                    </Typography>
                    <Box display="flex" alignItems="center" justifyContent="space-between">
                      <Typography sx={{ fontSize: 18, fontWeight: 900, color: '#111' }}>
                        ${car.dailyRate}
                        <Box component="span" sx={{ fontSize: 11, color: '#bbb', fontWeight: 400 }}> / day</Box>
                      </Typography>
                      <Button variant="contained" size="small"
                        onClick={(e) => { e.stopPropagation(); navigate(`/customer/cars/${car.id}`) }}
                        sx={{ fontSize: 11, px: 2, py: 0.8, borderRadius: '2px', bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>
                        Book Now
                      </Button>
                    </Box>
                  </Box>
                </Paper>
              </Grid>
            )
          })}
          {cars.length === 0 && (
            <Grid size={{ xs: 12 }}>
              <Paper elevation={0} sx={{ p: 5, textAlign: 'center', border: '1px solid #e8e8e8', borderRadius: '2px' }}>
                <Typography sx={{ color: '#bbb', fontSize: 13 }}>No cars available at the moment.</Typography>
              </Paper>
            </Grid>
          )}
        </Grid>
      </Box>
    </Box>
  )
}