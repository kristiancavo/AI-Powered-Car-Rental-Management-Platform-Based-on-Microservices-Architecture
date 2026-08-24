import { useEffect, useState } from 'react'
import { Box, Typography, Paper, CircularProgress, LinearProgress } from '@mui/material'
import { Stars } from '@mui/icons-material'
import { getLoyaltyPointsByCustomer } from '../../api/loyaltyPoints'
import { useAuth } from '../../context/AuthContext'

export default function MyLoyaltyPoints() {
  const { user } = useAuth()
  const [loyalty, setLoyalty] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    getLoyaltyPointsByCustomer(user?.customerId)
      .then((r) => setLoyalty(r.data))
      .catch(() => setLoyalty(null))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <Box display="flex" justifyContent="center" mt={10}><CircularProgress sx={{ color: '#FF6600' }} /></Box>

  if (!loyalty) return (
    <Box sx={{ px: { xs: 3, md: 6 }, py: 5 }}>
      <Box sx={{ mb: 4 }}>
        <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Account</Typography>
        <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>Loyalty Points</Typography>
      </Box>
      <Paper elevation={0} sx={{ p: 6, border: '1px solid #e8e8e8', borderRadius: '2px', textAlign: 'center' }}>
        <Typography sx={{ color: '#bbb', fontSize: 13 }}>No loyalty account found. Contact support.</Typography>
      </Paper>
    </Box>
  )

  const progress = Math.min((loyalty.points / 1000) * 100, 100)

  return (
    <Box sx={{ px: { xs: 3, md: 6 }, py: 5 }}>
      <Box sx={{ mb: 4 }}>
        <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Account</Typography>
        <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>Loyalty Points</Typography>
      </Box>

      <Paper elevation={0} sx={{ p: 5, border: '1px solid #e8e8e8', borderRadius: '2px', mb: 2, textAlign: 'center' }}>
        <Stars sx={{ fontSize: 56, color: '#FF6600', mb: 1 }} />
        <Typography sx={{ fontSize: 64, fontWeight: 900, color: '#111', letterSpacing: '-2px', lineHeight: 1 }}>
          {loyalty.points}
        </Typography>
        <Typography sx={{ fontSize: 12, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mt: 1, mb: 3 }}>
          Available Points
        </Typography>
        <Box sx={{ maxWidth: 400, mx: 'auto' }}>
          <Box display="flex" justifyContent="space-between" mb={0.8}>
            <Typography sx={{ fontSize: 10, color: '#bbb', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>Progress to next reward</Typography>
            <Typography sx={{ fontSize: 10, color: '#FF6600', fontWeight: 700 }}>{loyalty.points}/1000</Typography>
          </Box>
          <LinearProgress variant="determinate" value={progress}
            sx={{ height: 6, borderRadius: '2px', bgcolor: '#f0f0f0', '& .MuiLinearProgress-bar': { bgcolor: '#FF6600', borderRadius: '2px' } }}
          />
        </Box>
      </Paper>

      <Box display="grid" sx={{ gridTemplateColumns: '1fr 1fr', gap: 2 }}>
        <Paper elevation={0} sx={{ p: 3, border: '1px solid #e8e8e8', borderRadius: '2px', textAlign: 'center' }}>
          <Typography sx={{ fontSize: 9, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 1 }}>Total Earned</Typography>
          <Typography sx={{ fontSize: 32, fontWeight: 900, color: '#FF6600', letterSpacing: '-0.5px' }}>{loyalty.totalEarned}</Typography>
        </Paper>
        <Paper elevation={0} sx={{ p: 3, border: '1px solid #e8e8e8', borderRadius: '2px', textAlign: 'center' }}>
          <Typography sx={{ fontSize: 9, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 1 }}>Total Redeemed</Typography>
          <Typography sx={{ fontSize: 32, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>{loyalty.totalRedeemed}</Typography>
        </Paper>
      </Box>
    </Box>
  )
}