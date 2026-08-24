import { useState } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import {
  Box, Button, TextField, Typography, Paper,
  Alert, IconButton, InputAdornment
} from '@mui/material'
import { Visibility, VisibilityOff } from '@mui/icons-material'
import api from '../api/axios'

export default function ResetPassword() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const token = searchParams.get('token')

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }
    try {
      await api.post('/auth/reset-password', { token, password })
      setSuccess(true)
    } catch {
      setError('Invalid or expired reset link. Please request a new one.')
    }
  }

  return (
    <Box sx={{
      width: '100vw', height: '100vh', display: 'flex',
      justifyContent: 'center', alignItems: 'center',
      bgcolor: '#f0f0f0', position: 'fixed', top: 0, left: 0,
    }}>
      <Paper elevation={4} sx={{ p: 5, width: 460, borderRadius: '4px' }}>
        <Typography sx={{ fontSize: 26, fontWeight: 900, letterSpacing: '2px', textAlign: 'center', mb: 0.5 }}>
          VICTORIA<Box component="span" sx={{ color: '#FF6600' }}> RENTAL</Box>
        </Typography>
        <Typography sx={{ fontSize: 12, color: '#aaa', textAlign: 'center', mb: 4 }}>
          Reset your password
        </Typography>

        {success ? (
          <Box textAlign="center">
            <Alert severity="success" sx={{ mb: 3 }}>Password reset successfully!</Alert>
            <Button
              variant="contained"
              onClick={() => navigate('/login')}
              sx={{ bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' }, borderRadius: '4px', fontWeight: 700 }}
            >
              Back to Login
            </Button>
          </Box>
        ) : (
          <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={2.5}>
            {!token && <Alert severity="error">Invalid reset link.</Alert>}
            {error && <Alert severity="error">{error}</Alert>}

            <TextField
              label="New Password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required fullWidth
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
            <TextField
              label="Confirm Password"
              type={showConfirm ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required fullWidth
              slotProps={{
                input: {
                  endAdornment: (
                    <InputAdornment position="end">
                      <IconButton onClick={() => setShowConfirm(!showConfirm)} edge="end" size="small">
                        {showConfirm ? <VisibilityOff sx={{ fontSize: 18 }} /> : <Visibility sx={{ fontSize: 18 }} />}
                      </IconButton>
                    </InputAdornment>
                  )
                }
              }}
            />

            <Button
              type="submit"
              variant="contained"
              fullWidth
              size="large"
              disabled={!token}
              sx={{
                bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' },
                borderRadius: '4px', fontSize: 13, fontWeight: 700, py: 1.5, letterSpacing: '1px'
              }}
            >
              RESET PASSWORD
            </Button>

            <Typography textAlign="center" variant="body2" sx={{ color: '#888', fontSize: 12 }}>
              Remember your password?{' '}
              <Link to="/login" style={{ color: '#FF6600', fontWeight: 700, textDecoration: 'none' }}>
                Login
              </Link>
            </Typography>
          </Box>
        )}
      </Paper>
    </Box>
  )
}