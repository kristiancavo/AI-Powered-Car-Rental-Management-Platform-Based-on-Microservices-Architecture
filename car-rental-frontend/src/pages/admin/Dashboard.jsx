import { useEffect, useState } from 'react'
import { Box, Paper, Typography, CircularProgress, Button, ToggleButton, ToggleButtonGroup } from '@mui/material'
import Grid from '@mui/material/Grid'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { getAllCars } from '../../api/cars'
import { getAllRentals } from '../../api/rentals'
import { getAllCustomers } from '../../api/customers'
import { getAllPayments } from '../../api/payments'
import api from '../../api/axios'
import dayjs from 'dayjs'
 
export default function Dashboard() {
  const [cars, setCars] = useState([])
  const [rentals, setRentals] = useState([])
  const [customers, setCustomers] = useState([])
  const [payments, setPayments] = useState([])
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)
  const [chartMode, setChartMode] = useState('12months') // '12months' | 'thisyear'
 
  useEffect(() => {
    Promise.all([
      getAllCars(),
      getAllRentals(),
      getAllCustomers(),
      getAllPayments(),
      api.get('/dashboard/stats'),
    ])
      .then(([c, r, cu, p, s]) => {
        setCars(c.data)
        setRentals(r.data)
        setCustomers(cu.data)
        setPayments(p.data)
        setStats(s.data)
      })
      .finally(() => setLoading(false))
  }, [])
 
  if (loading) return <Box display="flex" justifyContent="center" mt={10}><CircularProgress sx={{ color: '#FF6600' }} /></Box>
 
  const totalRevenue = payments
    .filter((p) => p.status === 'COMPLETED')
    .reduce((sum, p) => sum + Number(p.amount), 0)
 
  const activeRentals = rentals.filter((r) => r.status === 'ACTIVE').length
 
  // Anchor for last 12 months mode
  const latestRentalDate = rentals.length
    ? rentals.reduce((latest, r) => {
        const d = dayjs(r.createdAt)
        return d.isAfter(latest) ? d : latest
      }, dayjs(rentals[0].createdAt))
    : dayjs()
 
  const latestPaymentDate = payments.length
    ? payments.reduce((latest, p) => {
        const d = dayjs(p.paymentDate)
        return d.isAfter(latest) ? d : latest
      }, dayjs(payments[0].paymentDate))
    : dayjs()
 
  const rentalsByMonth = chartMode === '12months'
    ? Array.from({ length: 12 }, (_, i) => {
        const month = latestRentalDate.subtract(11 - i, 'month')
        return {
          month: month.format('MMM YY'),
          rentals: rentals.filter((r) =>
            dayjs(r.createdAt).format('YYYY-MM') === month.format('YYYY-MM')
          ).length,
          current: i === 11,
        }
      })
    : Array.from({ length: 12 }, (_, i) => {
        const month = dayjs().startOf('year').add(i, 'month')
        return {
          month: month.format('MMM'),
          rentals: rentals.filter((r) =>
            dayjs(r.createdAt).format('YYYY-MM') === month.format('YYYY-MM')
          ).length,
          current: month.format('YYYY-MM') === dayjs().format('YYYY-MM'),
        }
      })
 
  const revenueByMonth = chartMode === '12months'
    ? Array.from({ length: 12 }, (_, i) => {
        const month = latestPaymentDate.subtract(11 - i, 'month')
        return {
          month: month.format('MMM YY'),
          revenue: payments
            .filter((p) =>
              p.status === 'COMPLETED' &&
              dayjs(p.paymentDate).format('YYYY-MM') === month.format('YYYY-MM')
            )
            .reduce((sum, p) => sum + Number(p.amount), 0),
        }
      })
    : Array.from({ length: 12 }, (_, i) => {
        const month = dayjs().startOf('year').add(i, 'month')
        return {
          month: month.format('MMM'),
          revenue: payments
            .filter((p) =>
              p.status === 'COMPLETED' &&
              dayjs(p.paymentDate).format('YYYY-MM') === month.format('YYYY-MM')
            )
            .reduce((sum, p) => sum + Number(p.amount), 0),
        }
      })
 
  const available = cars.filter((c) => c.status === 'AVAILABLE').length
  const rented = cars.filter((c) => c.status === 'RENTED').length
  const maintenance = cars.filter((c) => c.status === 'MAINTENANCE').length
  const total = cars.length || 1
 
  const kpiStats = [
    { label: 'Total Cars', value: stats?.totalCars ?? cars.length, trend: `${available} available` },
    { label: 'Active Rentals', value: stats?.activeRentals ?? activeRentals, trend: `${stats?.pendingRentals ?? 0} pending` },
    { label: 'Customers', value: stats?.totalCustomers ?? customers.length, trend: `${stats?.completedRentals ?? 0} completed rentals` },
    { label: 'Revenue', value: `$${totalRevenue.toFixed(0)}`, trend: '↑ from completed payments' },
  ]
 
  const handleExportRentals = async () => {
    const res = await api.get('/excel/rentals', { responseType: 'blob' })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'rentals.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
  }
 
  const handleExportPayments = async () => {
    const res = await api.get('/excel/payments', { responseType: 'blob' })
    const url = window.URL.createObjectURL(new Blob([res.data]))
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'payments.xlsx')
    document.body.appendChild(link)
    link.click()
    link.remove()
  }
 
  const chartLabel = chartMode === '12months' ? 'Last 12 Months' : `This Year (${dayjs().year()})`
 
  return (
    <Box>
      {/* STATS ROW */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '2px', mb: 2.5, border: '1px solid #e5e5e5', bgcolor: '#e5e5e5' }}>
        {kpiStats.map((s, i) => (
          <Box key={s.label} sx={{ bgcolor: '#fff', p: 2.5, position: 'relative', overflow: 'hidden' }}>
            {i === 0 && <Box sx={{ position: 'absolute', bottom: 0, left: 0, width: '100%', height: '3px', bgcolor: '#FF6600' }} />}
            <Typography sx={{ fontSize: 9.5, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 1 }}>
              {s.label}
            </Typography>
            <Typography sx={{ fontSize: 28, fontWeight: 900, color: '#111', letterSpacing: '-0.5px', mb: 0.5 }}>
              {s.value}
            </Typography>
            <Typography sx={{ fontSize: 10, fontWeight: 600, color: '#FF6600' }}>
              {s.trend}
            </Typography>
          </Box>
        ))}
      </Box>
 
      {/* CHART MODE TOGGLE */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end', mb: 1.5 }}>
        <ToggleButtonGroup
          value={chartMode}
          exclusive
          onChange={(_, val) => { if (val) setChartMode(val) }}
          size="small"
          sx={{
            '& .MuiToggleButton-root': {
              fontSize: 10, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.5px',
              px: 2, py: 0.6, border: '1px solid #e0e0e0', color: '#999',
              '&.Mui-selected': { bgcolor: '#111', color: '#fff', borderColor: '#111',
                '&:hover': { bgcolor: '#333' }
              },
            }
          }}
        >
          <ToggleButton value="12months">Last 12 Months</ToggleButton>
          <ToggleButton value="thisyear">This Year</ToggleButton>
        </ToggleButtonGroup>
      </Box>
 
      {/* CHARTS ROW */}
      <Grid container spacing={2} mb={2.5}>
        <Grid size={{ xs: 12, md: 8 }}>
          <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
            <Box sx={{ px: 2.5, py: 1.8, borderBottom: '1px solid #f2f2f2', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Typography sx={{ fontSize: 11, fontWeight: 900, color: '#111', textTransform: 'uppercase', letterSpacing: '0.7px' }}>
                Rentals — {chartLabel}
              </Typography>
              <Button size="small" onClick={handleExportRentals}
                sx={{ fontSize: 10, color: '#FF6600', fontWeight: 700, textTransform: 'uppercase', minWidth: 0, p: 0 }}>
                Export →
              </Button>
            </Box>
            <Box sx={{ p: 2.5 }}>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={rentalsByMonth} barSize={32}>
                  <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#bbb', fontWeight: 600 }} axisLine={false} tickLine={false} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 10, fill: '#bbb' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{ border: '1px solid #e8e8e8', borderRadius: '2px', fontSize: 11, boxShadow: 'none' }}
                    cursor={{ fill: '#f9f9f9' }}
                  />
                  <Bar dataKey="rentals" radius={[2, 2, 0, 0]}>
                    {rentalsByMonth.map((entry, index) => (
                      <Cell key={index} fill={entry.current ? '#111111' : '#FF6600'} opacity={entry.current ? 1 : 0.5 + index * 0.05} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </Box>
          </Paper>
        </Grid>
 
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', height: '100%' }}>
            <Box sx={{ px: 2.5, py: 1.8, borderBottom: '1px solid #f2f2f2' }}>
              <Typography sx={{ fontSize: 11, fontWeight: 900, color: '#111', textTransform: 'uppercase', letterSpacing: '0.7px' }}>
                Fleet Status
              </Typography>
            </Box>
            <Box sx={{ p: 2.5 }}>
              {[
                { label: 'Available', value: available, pct: Math.round((available / total) * 100), color: '#FF6600' },
                { label: 'Rented', value: rented, pct: Math.round((rented / total) * 100), color: '#111' },
                { label: 'Maintenance', value: maintenance, pct: Math.round((maintenance / total) * 100), color: '#ddd' },
              ].map((item) => (
                <Box key={item.label} sx={{ mb: 2 }}>
                  <Box display="flex" justifyContent="space-between" mb={0.6}>
                    <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#444', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                      {item.label}
                    </Typography>
                    <Typography sx={{ fontSize: 10, fontWeight: 700, color: '#111' }}>{item.pct}%</Typography>
                  </Box>
                  <Box sx={{ height: 5, bgcolor: '#f0f0f0', borderRadius: '2px', overflow: 'hidden' }}>
                    <Box sx={{ height: '100%', width: `${item.pct}%`, bgcolor: item.color, borderRadius: '2px' }} />
                  </Box>
                </Box>
              ))}
              <Box sx={{ borderTop: '1px solid #f2f2f2', pt: 2, mt: 1 }}>
                {[
                  { label: 'Avg Daily Rate', value: cars.length ? `$${(cars.reduce((s, c) => s + Number(c.dailyRate), 0) / cars.length).toFixed(0)}` : '$0' },
                  { label: 'Utilization', value: `${Math.round((rented / total) * 100)}%` },
                  { label: 'Total Fleet', value: cars.length },
                ].map((q) => (
                  <Box key={q.label} display="flex" justifyContent="space-between" alignItems="center" sx={{ py: 0.8, borderBottom: '0.5px solid #f7f7f7' }}>
                    <Typography sx={{ fontSize: 10, color: '#bbb', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{q.label}</Typography>
                    <Typography sx={{ fontSize: 13, fontWeight: 900, color: '#111' }}>{q.value}</Typography>
                  </Box>
                ))}
              </Box>
            </Box>
          </Paper>
        </Grid>
      </Grid>
 
      {/* REVENUE CHART */}
      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden', mb: 2.5 }}>
        <Box sx={{ px: 2.5, py: 1.8, borderBottom: '1px solid #f2f2f2', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontSize: 11, fontWeight: 900, color: '#111', textTransform: 'uppercase', letterSpacing: '0.7px' }}>
            Revenue — {chartLabel}
          </Typography>
          <Button size="small" onClick={handleExportPayments}
            sx={{ fontSize: 10, color: '#FF6600', fontWeight: 700, textTransform: 'uppercase', minWidth: 0, p: 0 }}>
            Export →
          </Button>
        </Box>
        <Box sx={{ p: 2.5 }}>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={revenueByMonth} barSize={32}>
              <XAxis dataKey="month" tick={{ fontSize: 10, fill: '#bbb', fontWeight: 600 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 10, fill: '#bbb' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ border: '1px solid #e8e8e8', borderRadius: '2px', fontSize: 11, boxShadow: 'none' }}
                cursor={{ fill: '#f9f9f9' }}
                formatter={(value) => [`$${Number(value).toFixed(0)}`, 'Revenue']}
              />
              <Bar dataKey="revenue" radius={[2, 2, 0, 0]} fill="#FF6600" />
            </BarChart>
          </ResponsiveContainer>
        </Box>
      </Paper>
 
      {/* RECENT RENTALS TABLE */}
      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ px: 2.5, py: 1.8, borderBottom: '1px solid #f2f2f2', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Typography sx={{ fontSize: 11, fontWeight: 900, color: '#111', textTransform: 'uppercase', letterSpacing: '0.7px' }}>
            Recent Rentals
          </Typography>
          <Typography sx={{ fontSize: 10, color: '#FF6600', fontWeight: 700, cursor: 'pointer', textTransform: 'uppercase' }}>
            View all →
          </Typography>
        </Box>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#fafafa', borderBottom: '1px solid #f2f2f2' }}>
                {['#', 'Customer', 'Vehicle', 'Start', 'End', 'Amount', 'Status'].map((h) => (
                  <th key={h} style={{ padding: '10px 18px', textAlign: 'left', fontSize: 9, color: '#bbb', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rentals.slice(0, 5).map((r) => (
                <tr key={r.id} style={{ borderBottom: '0.5px solid #f7f7f7' }}>
                  <td style={{ padding: '10px 18px', fontSize: 11.5, color: '#999' }}>#{r.id}</td>
                  <td style={{ padding: '10px 18px', fontSize: 11.5, color: '#333', fontWeight: 500 }}>{r.customer?.user?.name ?? '-'}</td>
                  <td style={{ padding: '10px 18px', fontSize: 11.5, color: '#333' }}>{r.car ? `${r.car.brand} ${r.car.model}` : '-'}</td>
                  <td style={{ padding: '10px 18px', fontSize: 11.5, color: '#333' }}>{dayjs(r.startDate).format('DD MMM YYYY')}</td>
                  <td style={{ padding: '10px 18px', fontSize: 11.5, color: '#333' }}>{dayjs(r.endDate).format('DD MMM YYYY')}</td>
                  <td style={{ padding: '10px 18px', fontSize: 11.5, color: '#333', fontWeight: 700 }}>${r.totalPrice ?? '-'}</td>
                  <td style={{ padding: '10px 18px' }}>
                    <Box component="span" sx={{
                      fontSize: 9, fontWeight: 700, px: 1.2, py: 0.5, textTransform: 'uppercase', letterSpacing: '0.4px', borderRadius: '2px',
                      bgcolor: r.status === 'ACTIVE' ? '#111' : r.status === 'PENDING' ? '#FF6600' : '#f0f0f0',
                      color: r.status === 'ACTIVE' ? '#fff' : r.status === 'PENDING' ? '#fff' : '#999',
                    }}>
                      {r.status}
                    </Box>
                  </td>
                </tr>
              ))}
              {rentals.length === 0 && (
                <tr>
                  <td colSpan={7} style={{ padding: '24px 18px', textAlign: 'center', fontSize: 12, color: '#bbb' }}>No rentals yet.</td>
                </tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>
    </Box>
  )
}