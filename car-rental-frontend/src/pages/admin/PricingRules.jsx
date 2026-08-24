import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip,
  Dialog, DialogTitle, DialogContent, DialogActions,
  TextField, MenuItem, Alert, Switch
} from '@mui/material'
import { Add, Edit, Delete } from '@mui/icons-material'
import { getAllPricingRules, createPricingRule, updatePricingRule, deletePricingRule, togglePricingRule } from '../../api/pricingRules'
import dayjs from 'dayjs'

const RULE_TYPES = ['WEEKEND', 'SEASONAL', 'DISCOUNT', 'LOYALTY']
const emptyForm = { name: '', ruleType: '', multiplier: '', startDate: '', endDate: '', description: '', active: true }

export default function PricingRules() {
  const [rules, setRules] = useState([])
  const [open, setOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [error, setError] = useState('')

  const fetchRules = () => getAllPricingRules().then((r) => setRules(r.data))
  useEffect(() => { fetchRules() }, [])

  const handleOpen = (rule = null) => { setEditing(rule); setForm(rule ? { ...rule } : emptyForm); setError(''); setOpen(true) }
  const handleClose = () => { setOpen(false); setEditing(null) }
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async () => {
    setError('')
    try {
      if (editing) await updatePricingRule(editing.id, form)
      else await createPricingRule(form)
      fetchRules(); handleClose()
    } catch { setError('Failed to save pricing rule.') }
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Management</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>Pricing Rules</Typography>
        </Box>
        <Button variant="contained" startIcon={<Add />} onClick={() => handleOpen()} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' }, mt: 0.5 }}>Add Rule</Button>
      </Box>

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['Name', 'Type', 'Multiplier', 'Start Date', 'End Date', 'Description', 'Active', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rules.map((r, i) => (
                <tr key={r.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#111', fontWeight: 700 }}>{r.name}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{r.ruleType}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#FF6600', fontWeight: 700 }}>{r.multiplier}x</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{r.startDate ? dayjs(r.startDate).format('DD/MM/YYYY') : '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{r.endDate ? dayjs(r.endDate).format('DD/MM/YYYY') : '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333', maxWidth: 150 }}>{r.description ?? '-'}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Switch checked={r.active} onChange={async () => { await togglePricingRule(r.id); fetchRules() }} size="small" sx={{ '& .MuiSwitch-thumb': { bgcolor: r.active ? '#FF6600' : '#ccc' }, '& .MuiSwitch-track': { bgcolor: r.active ? 'rgba(255,102,0,0.3) !important' : '#eee !important' } }} />
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <Tooltip title="Edit"><IconButton size="small" onClick={() => handleOpen(r)} sx={{ color: '#999', '&:hover': { color: '#111' } }}><Edit sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                    <Tooltip title="Delete"><IconButton size="small" onClick={async () => { if (window.confirm('Delete?')) { await deletePricingRule(r.id); fetchRules() } }} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}><Delete sx={{ fontSize: 16 }} /></IconButton></Tooltip>
                  </td>
                </tr>
              ))}
              {rules.length === 0 && (
                <tr><td colSpan={8} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>No pricing rules found.</td></tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>

      <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>{editing ? 'Edit Rule' : 'Add Rule'}</DialogTitle>
        <DialogContent sx={{ pt: 2.5 }}>
          {error && <Alert severity="error" sx={{ mb: 2, borderRadius: '2px' }}>{error}</Alert>}
          <Box display="flex" flexDirection="column" gap={2} mt={1}>
            <TextField label="Name" name="name" value={form.name} onChange={handleChange} size="small" fullWidth required />
            <Box display="grid" sx={{ gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField label="Rule Type" name="ruleType" value={form.ruleType} onChange={handleChange} select size="small" required>
                {RULE_TYPES.map((t) => <MenuItem key={t} value={t}>{t}</MenuItem>)}
              </TextField>
              <TextField label="Multiplier" name="multiplier" type="number" value={form.multiplier} onChange={handleChange} size="small" required />
            </Box>
            <Box display="grid" sx={{ gridTemplateColumns: '1fr 1fr', gap: 2 }}>
              <TextField label="Start Date" name="startDate" type="date" value={form.startDate} onChange={handleChange} size="small" InputLabelProps={{ shrink: true }} />
              <TextField label="End Date" name="endDate" type="date" value={form.endDate} onChange={handleChange} size="small" InputLabelProps={{ shrink: true }} />
            </Box>
            <TextField label="Description" name="description" value={form.description} onChange={handleChange} size="small" fullWidth multiline rows={2} />
          </Box>
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={handleClose} sx={{ color: '#999', fontSize: 12 }}>Cancel</Button>
          <Button variant="contained" onClick={handleSubmit} sx={{ borderRadius: '2px', fontSize: 12, bgcolor: '#FF6600', '&:hover': { bgcolor: '#E55A00' } }}>{editing ? 'Update' : 'Create'}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}