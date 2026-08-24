import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import {
  Box, Button, TextField, Typography, Paper,
  Alert, FormControlLabel, Checkbox, Divider,
  IconButton, InputAdornment, Dialog, DialogTitle,
  DialogContent, DialogActions
} from '@mui/material'
import { Visibility, VisibilityOff } from '@mui/icons-material'
import { useAuth } from '../context/AuthContext'
import api from '../api/axios'
 
export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [rememberMe, setRememberMe] = useState(false)
  const [error, setError] = useState('')
  const [showPassword, setShowPassword] = useState(false)
 
  const [forgotOpen, setForgotOpen] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotMessage, setForgotMessage] = useState('')
 
  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    try {
      const res = await api.post('/auth/login', form)
      const { token, role, email, name, userId, customerId } = res.data
      login(token, { email, name, role, userId, customerId }, rememberMe)
      role === 'ADMIN' ? navigate('/admin/dashboard') : navigate('/customer/home')
    } catch {
      setError('Invalid email or password')
    }
  }
 
  const handleForgotPassword = async () => {
    if (!forgotEmail) return
    try {
      await api.post('/auth/forgot-password', { email: forgotEmail })
      setForgotMessage('If this email exists, a reset link has been sent.')
    } catch {
      setForgotMessage('If this email exists, a reset link has been sent.')
    }
  }
 
  return (
    <Box sx={{
      width: '100vw', height: '100vh', display: 'flex',
      justifyContent: 'center', alignItems: 'center',
      bgcolor: '#f5f5f5', position: 'fixed', top: 0, left: 0,
    }}>
      <Paper elevation={0} sx={{ p: 6, width: 480, borderRadius: '2px', border: '1px solid #e8e8e8' }}>
 
        <Typography sx={{ fontSize: 28, fontWeight: 900, letterSpacing: '2px', textAlign: 'center', mb: 0.5 }}>
          VICTORIA<Box component="span" sx={{ color: '#FF6600' }}> RENTAL</Box>
        </Typography>
        <Typography sx={{ fontSize: 11, color: '#bbb', textAlign: 'center', mb: 5, textTransform: 'uppercase', letterSpacing: '1px' }}>
          Sign in to your account
        </Typography>
 
        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '2px' }}>{error}</Alert>}
 
        <Box component="form" onSubmit={handleSubmit} display="flex" flexDirection="column" gap={3}>
 
          <TextField
            label="Email"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            required
            fullWidth
            size="medium"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '2px' } }}
          />
 
          <TextField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            value={form.password}
            onChange={(e) => setForm({ ...form, password: e.target.value })}
            required
            fullWidth
            size="medium"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '2px' } }}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton
                      onClick={() => setShowPassword(!showPassword)}
                      edge="end"
                      size="small"
                    >
                      {showPassword
                        ? <VisibilityOff sx={{ fontSize: 18 }} />
                        : <Visibility sx={{ fontSize: 18 }} />}
                    </IconButton>
                  </InputAdornment>
                )
              }
            }}
          />
 
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <FormControlLabel
              control={
                <Checkbox
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  sx={{ color: '#ddd', '&.Mui-checked': { color: '#FF6600' } }}
                />
              }
              label={<Typography sx={{ fontSize: 12, color: '#888' }}>Remember me</Typography>}
            />
            <Typography
              sx={{ fontSize: 12, color: '#FF6600', fontWeight: 700, cursor: 'pointer', '&:hover': { textDecoration: 'underline' } }}
              onClick={() => { setForgotOpen(true); setForgotMessage('') }}
            >
              Forgot password?
            </Typography>
          </Box>
 
          <Button
            type="submit"
            variant="contained"
            fullWidth
            size="large"
            sx={{
              bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' },
              borderRadius: '2px', fontSize: 12, fontWeight: 900,
              py: 1.8, letterSpacing: '1.5px', mt: 1,
            }}
          >
            LOGIN
          </Button>
 
          <Divider sx={{ borderColor: '#f0f0f0' }} />
 
          <Typography textAlign="center" sx={{ color: '#aaa', fontSize: 12 }}>
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#FF6600', fontWeight: 700, textDecoration: 'none' }}>
              Register
            </Link>
          </Typography>
 
        </Box>
      </Paper>
 
      <Dialog open={forgotOpen} onClose={() => setForgotOpen(false)} maxWidth="xs" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>
          Forgot Password
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {forgotMessage ? (
            <Alert severity="success" sx={{ borderRadius: '2px' }}>{forgotMessage}</Alert>
          ) : (
            <Box display="flex" flexDirection="column" gap={2}>
              <Typography sx={{ fontSize: 12, color: '#555' }}>
                Enter your email address and we'll send you a password reset link.
              </Typography>
              <TextField
                label="Email"
                type="email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                size="small"
                fullWidth
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: '2px' } }}
              />
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => setForgotOpen(false)} sx={{ color: '#999', fontSize: 12 }}>Close</Button>
          {!forgotMessage && (
            <Button
              variant="contained"
              onClick={handleForgotPassword}
              disabled={!forgotEmail}
              sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}
            >
              Send Reset Link
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Box>
  )
}
 