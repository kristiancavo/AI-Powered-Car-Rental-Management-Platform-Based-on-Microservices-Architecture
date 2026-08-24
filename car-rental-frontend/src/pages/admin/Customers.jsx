import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip
} from '@mui/material'
import { Delete, Download } from '@mui/icons-material'
import { getAllCustomers, deleteCustomer } from '../../api/customers'
import api from '../../api/axios'
import dayjs from 'dayjs'

export default function Customers() {
  const [customers, setCustomers] = useState([])

  const fetchCustomers = () => getAllCustomers().then((r) => setCustomers(r.data))
  useEffect(() => { fetchCustomers() }, [])

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this customer?')) return
    await deleteCustomer(id)
    fetchCustomers()
  }

  const handleExport = async () => {
    const res = await api.get('/excel/customers', { responseType: 'blob' })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'customers.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>Operations</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>Customers</Typography>
        </Box>
        <Button
          variant="outlined"
          startIcon={<Download />}
          onClick={handleExport}
          sx={{ borderRadius: '2px', fontSize: 12, borderColor: '#e8e8e8', color: '#555', '&:hover': { borderColor: '#111', color: '#111' }, mt: 0.5 }}
        >
          Export Excel
        </Button>
      </Box>

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['Name', 'Email', 'Phone', 'License No.', 'Address', 'Date of Birth', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px', whiteSpace: 'nowrap' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {customers.map((c, i) => (
                <tr key={c.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#111', fontWeight: 700 }}>{c.user?.name}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{c.user?.email}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{c.user?.phone ?? '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{c.licenseNumber ?? '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{c.address ?? '-'}</td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{c.dateOfBirth ? dayjs(c.dateOfBirth).format('DD/MM/YYYY') : '-'}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Tooltip title="Delete">
                      <IconButton size="small" onClick={() => handleDelete(c.id)} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}>
                        <Delete sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </td>
                </tr>
              ))}
              {customers.length === 0 && (
                <tr><td colSpan={7} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>No customers found.</td></tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>
    </Box>
  )
}