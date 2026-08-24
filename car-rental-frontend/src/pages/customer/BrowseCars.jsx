import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Box, Typography, Paper, Button, TextField,
  MenuItem, InputAdornment
} from '@mui/material'
import Grid from '@mui/material/Grid'
import { DirectionsCar, Search } from '@mui/icons-material'
import { getAllCars } from '../../api/cars'

const CATEGORIES = ['ALL', 'ECONOMY', 'STANDARD', 'SUV', 'LUXURY', 'VAN']
const FUELS = ['ALL', 'GASOLINE', 'DIESEL', 'HYBRID', 'ELECTRIC']

export default function BrowseCars() {
  const navigate = useNavigate()
  const [cars, setCars] = useState([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('ALL')
  const [fuel, setFuel] = useState('ALL')
  const [maxPrice, setMaxPrice] = useState('')

  useEffect(() => {
    getAllCars().then((r) => setCars(r.data))
  }, [])

  const filtered = cars.filter((car) => {
    if (car.status !== 'AVAILABLE') return false
    if (category !== 'ALL' && car.category !== category) return false
    if (fuel !== 'ALL' && car.fuelType !== fuel) return false
    if (maxPrice && car.dailyRate > Number(maxPrice)) return false
    if (search && !`${car.brand} ${car.model}`.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return null
    return imageUrl.replace(/%7C/g, '|').split('|')[0].trim()
  }

  return (
    <Box sx={{ px: { xs: 3, md: 6 }, py: 5 }}>
      {/* HEADER */}
      <Box sx={{ mb: 4 }}>
        <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>
          Fleet
        </Typography>
        <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>
          Available Cars
        </Typography>
      </Box>

      {/* FILTERS */}
      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '2fr 1fr 1fr 1fr' }, gap: 2, mb: 4 }}>
        <TextField
          placeholder="Search by brand or model..."
          size="small"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start"><Search sx={{ fontSize: 16, color: '#bbb' }} /></InputAdornment> }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '2px' } }}
        />
        <TextField
          select size="small" value={category}
          onChange={(e) => setCategory(e.target.value)}
          label="Category"
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '2px' } }}
        >
          {CATEGORIES.map((c) => <MenuItem key={c} value={c}>{c}</MenuItem>)}
        </TextField>
        <TextField
          select size="small" value={fuel}
          onChange={(e) => setFuel(e.target.value)}
          label="Fuel Type"
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '2px' } }}
        >
          {FUELS.map((f) => <MenuItem key={f} value={f}>{f}</MenuItem>)}
        </TextField>
        <TextField
          placeholder="Max price/day"
          size="small"
          type="number"
          value={maxPrice}
          onChange={(e) => setMaxPrice(e.target.value)}
          InputProps={{ startAdornment: <InputAdornment position="start">$</InputAdornment> }}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '2px' } }}
        />
      </Box>

      {/* RESULTS COUNT */}
      <Typography sx={{ fontSize: 12, color: '#bbb', mb: 2 }}>
        {filtered.length} cars available
      </Typography>

      {/* CARS GRID */}
      <Grid container spacing={2}>
        {filtered.map((car) => {
          const imgUrl = getImageUrl(car.imageUrl)
          return (
            <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={car.id}>
              <Paper elevation={0} sx={{
                border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden',
                '&:hover': { boxShadow: '0 4px 20px rgba(0,0,0,0.08)', cursor: 'pointer' },
                transition: 'box-shadow 0.2s'
              }}
                onClick={() => navigate(`/customer/cars/${car.id}`)}
              >
                {/* IMAGE */}
                <Box sx={{ height: 160, bgcolor: '#f2f2f2', position: 'relative', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  {imgUrl ? (
                    <img
                      src={imgUrl}
                      alt={`${car.brand} ${car.model}`}
                      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'flex' }}
                    />
                  ) : null}
                  <Box sx={{ display: imgUrl ? 'none' : 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', position: 'absolute', top: 0, left: 0 }}>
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
        {filtered.length === 0 && (
          <Grid size={{ xs: 12 }}>
            <Paper elevation={0} sx={{ p: 5, textAlign: 'center', border: '1px solid #e8e8e8', borderRadius: '2px' }}>
              <Typography sx={{ color: '#bbb', fontSize: 13 }}>No cars match your filters.</Typography>
            </Paper>
          </Grid>
        )}
      </Grid>
    </Box>
  )
}