
import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Box, Button, TextField, Typography, Paper, Alert, Divider,
  IconButton, InputAdornment
} from '@mui/material'
import { Visibility, VisibilityOff } from '@mui/icons-material'
import api from '../api/axios'

export default function Register() {
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' })
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      await api.post('/auth/register', form)
      navigate('/login')
    } catch {
      setError('Registration failed. Email may already be in use.')
    }
  }

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  return (
    <Box sx={{
      width: '100vw', height: '100vh', display: 'flex',
      justifyContent: 'center', alignItems: 'center',
      bgcolor: '#f0f0f0', position: 'fixed', top: 0, left: 0,
    }}>
      <Paper elevation={4} sx={{ p: 5, width: 460, borderRadius: '4px' }}>

        {/* LOGO */}
        <Typography sx={{ fontSize: 26, fontWeight: 900, letterSpacing: '2px', textAlign: 'center', mb: 0.5 }}>
          VICTORIA<Box component="span" sx={{ color: '#FF6600' }}> RENTAL</Box>
        </Typography>
        <Typography sx={{ fontSize: 12, color: '#aaa', textAlign: 'center', mb: 4 }}>
          Create your account
        </Typography>

        {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

        <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2.5}>
          <TextField label="Full Name" name="name" value={form.name} onChange={handleChange} required fullWidth />
          <TextField label="Email" name="email" type="email" value={form.email} onChange={handleChange} required fullWidth />
          <TextField
            label="Password"
            name="password"
            type={showPassword ? 'text' : 'password'}
            value={form.password}
            onChange={handleChange}
            required
            fullWidth
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton onClick={() => setShowPassword(!showPassword)} edge="end" size="small">
                      {showPassword ? <VisibilityOff sx={{ fontSize: 18 }} /> : <Visibility sx={{ fontSize: 18 }} />}
                    </IconButton>
                  </InputAdornment>
                )
              }
            }}
          />
          <TextField label="Phone" name="phone" value={form.phone} onChange={handleChange} fullWidth />

          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            sx={{
              bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' },
              borderRadius: '4px', fontSize: 13, fontWeight: 700, py: 1.5, letterSpacing: '1px'
            }}
          >
            CREATE ACCOUNT
          </Button>

          <Divider sx={{ my: 0.5 }} />

          <Typography textAlign="center" variant="body2" sx={{ color: '#888', fontSize: 12 }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#FF6600', fontWeight: 700, textDecoration: 'none' }}>
              Login
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Box>
  )
}
