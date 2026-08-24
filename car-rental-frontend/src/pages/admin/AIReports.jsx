import { useEffect, useState } from 'react'
import {
  Box, Typography, Paper, Button, IconButton, Tooltip,
  Alert, CircularProgress, Dialog, DialogTitle, DialogContent, DialogActions
} from '@mui/material'
import { Delete, AutoAwesome, Visibility } from '@mui/icons-material'
import { getAllReports, generateDemandForecast, generateProfitAnalysis, generateFleetSuggestion, deleteReport } from '../../api/aiReports'
import { BarChart, Bar, XAxis, YAxis, Tooltip as RechartTooltip, ResponsiveContainer, LineChart, Line } from 'recharts'
import dayjs from 'dayjs'

const typeStyle = {
  DEMAND_FORECAST: { background: '#FF6600', color: '#fff' },
  PROFIT_ANALYSIS: { background: '#111', color: '#fff' },
  FLEET_SUGGESTION: { background: '#f0f0f0', color: '#555' },
}

export default function AIReports() {
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [viewReport, setViewReport] = useState(null)

  const fetchReports = () => getAllReports().then((r) => setReports(r.data))
  useEffect(() => { fetchReports() }, [])

  const handleGenerate = async (type) => {
    setLoading(true); setError('')
    try {
      if (type === 'DEMAND_FORECAST') await generateDemandForecast()
      if (type === 'PROFIT_ANALYSIS') await generateProfitAnalysis()
      if (type === 'FLEET_SUGGESTION') await generateFleetSuggestion()
      fetchReports()
    } catch { setError('Failed to generate report. Make sure the AI service is running.') }
    finally { setLoading(false) }
  }

  const handleView = (report) => setViewReport(report)

  const renderReportContent = (report) => {
    if (!report) return null
    try {
      const data = JSON.parse(report.resultJson)

      if (report.reportType === 'DEMAND_FORECAST') {
        if (data.message) return <Typography sx={{ color: '#bbb', textAlign: 'center', py: 4 }}>{data.message}</Typography>
        return (
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#111', mb: 2 }}>Rental Demand Forecast — Next 30 Days</Typography>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={data.forecast}>
                <XAxis dataKey="ds" tick={{ fontSize: 9, fill: '#bbb' }} axisLine={false} tickLine={false}
                  tickFormatter={(v) => dayjs(v).format('DD MMM')} interval={4} />
                <YAxis tick={{ fontSize: 9, fill: '#bbb' }} axisLine={false} tickLine={false} />
                <RechartTooltip contentStyle={{ fontSize: 11, borderRadius: '2px', border: '1px solid #e8e8e8' }}
                  formatter={(v) => [Number(v).toFixed(1), 'Predicted Rentals']}
                  labelFormatter={(l) => dayjs(l).format('DD MMM YYYY')} />
                <Line type="monotone" dataKey="yhat" stroke="#FF6600" strokeWidth={2} dot={false} name="Forecast" />
                <Line type="monotone" dataKey="yhat_upper" stroke="#FFB380" strokeWidth={1} dot={false} strokeDasharray="4 4" name="Upper" />
                <Line type="monotone" dataKey="yhat_lower" stroke="#FFB380" strokeWidth={1} dot={false} strokeDasharray="4 4" name="Lower" />
              </LineChart>
            </ResponsiveContainer>
          </Box>
        )
      }

      if (report.reportType === 'PROFIT_ANALYSIS') {
        if (data.message) return <Typography sx={{ color: '#bbb', textAlign: 'center', py: 4 }}>{data.message}</Typography>
        return (
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#111', mb: 2 }}>
              Revenue Analysis — R² Score: {data.r2_score}
            </Typography>
            <Typography sx={{ fontSize: 11, color: '#bbb', mb: 2 }}>Historical Revenue</Typography>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={data.historical}>
                <XAxis dataKey="month" tick={{ fontSize: 9, fill: '#bbb' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 9, fill: '#bbb' }} axisLine={false} tickLine={false} />
                <RechartTooltip contentStyle={{ fontSize: 11, borderRadius: '2px', border: '1px solid #e8e8e8' }}
                  formatter={(v) => [`$${Number(v).toFixed(0)}`, 'Revenue']} />
                <Bar dataKey="revenue" fill="#FF6600" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
            <Typography sx={{ fontSize: 11, color: '#bbb', mt: 3, mb: 2 }}>Predicted Next 3 Months</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
              {data.predictions.map((p) => (
                <Box key={p.period} sx={{ p: 2, border: '1px solid #f0f0f0', borderRadius: '2px', textAlign: 'center' }}>
                  <Typography sx={{ fontSize: 10, color: '#bbb', fontWeight: 700, textTransform: 'uppercase', mb: 0.5 }}>{p.period}</Typography>
                  <Typography sx={{ fontSize: 20, fontWeight: 900, color: '#FF6600' }}>${Number(p.predicted_revenue).toFixed(0)}</Typography>
                </Box>
              ))}
            </Box>
          </Box>
        )
      }

      if (report.reportType === 'FLEET_SUGGESTION') {
        if (data.message) return <Typography sx={{ color: '#bbb', textAlign: 'center', py: 4 }}>{data.message}</Typography>
        const clusterColors = { 'High Demand': '#FF6600', 'Medium Demand': '#111', 'Low Demand': '#ddd' }
        const clusterText = { 'High Demand': '#fff', 'Medium Demand': '#fff', 'Low Demand': '#999' }
        return (
          <Box>
            <Typography sx={{ fontSize: 12, fontWeight: 700, color: '#111', mb: 2 }}>Fleet Demand Clustering</Typography>
            <Box sx={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: '#fafafa', borderBottom: '1px solid #f0f0f0' }}>
                    {['Car', 'Category', 'Rentals', 'Revenue', 'Cluster'].map((h) => (
                      <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 9, color: '#bbb', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {data.fleet_analysis.map((car) => (
                    <tr key={car.car_id} style={{ borderBottom: '0.5px solid #f7f7f7' }}>
                      <td style={{ padding: '10px 16px', fontSize: 12, color: '#111', fontWeight: 600 }}>{car.brand} {car.model}</td>
                      <td style={{ padding: '10px 16px', fontSize: 12, color: '#333' }}>{car.category}</td>
                      <td style={{ padding: '10px 16px', fontSize: 12, color: '#333' }}>{car.rental_count}</td>
                      <td style={{ padding: '10px 16px', fontSize: 12, color: '#111', fontWeight: 700 }}>${Number(car.total_revenue).toFixed(0)}</td>
                      <td style={{ padding: '10px 16px' }}>
                        <Box component="span" sx={{
                          fontSize: 9, fontWeight: 700, px: 1.2, py: 0.5,
                          textTransform: 'uppercase', letterSpacing: '0.4px', borderRadius: '2px',
                          bgcolor: clusterColors[car.cluster_label] ?? '#f0f0f0',
                          color: clusterText[car.cluster_label] ?? '#999',
                        }}>
                          {car.cluster_label}
                        </Box>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Box>
          </Box>
        )
      }
    } catch {
      return <Typography sx={{ color: '#bbb', fontSize: 12 }}>Could not parse report data.</Typography>
    }
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 4 }}>
        <Box>
          <Typography sx={{ fontSize: 11, fontWeight: 700, color: '#bbb', textTransform: 'uppercase', letterSpacing: '0.8px', mb: 0.5 }}>AI</Typography>
          <Typography sx={{ fontSize: 26, fontWeight: 900, color: '#111', letterSpacing: '-0.5px' }}>AI Reports</Typography>
        </Box>
        <Box display="flex" gap={1} mt={0.5}>
          {[
            { label: 'Demand Forecast', type: 'DEMAND_FORECAST', color: '#FF6600' },
            { label: 'Profit Analysis', type: 'PROFIT_ANALYSIS', color: '#111' },
            { label: 'Fleet Suggestion', type: 'FLEET_SUGGESTION', color: '#666' },
          ].map((btn) => (
            <Button key={btn.type} variant="contained"
              startIcon={loading ? <CircularProgress size={12} sx={{ color: '#fff' }} /> : <AutoAwesome />}
              onClick={() => handleGenerate(btn.type)} disabled={loading}
              sx={{ borderRadius: '2px', fontSize: 11, bgcolor: btn.color, '&:hover': { bgcolor: btn.color, opacity: 0.9 } }}>
              {btn.label}
            </Button>
          ))}
        </Box>
      </Box>

      {error && <Alert severity="error" sx={{ mb: 3, borderRadius: '2px' }}>{error}</Alert>}

      <Paper elevation={0} sx={{ border: '1px solid #e8e8e8', borderRadius: '2px', overflow: 'hidden' }}>
        <Box sx={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#111' }}>
                {['#', 'Type', 'Generated At', 'Preview', 'Actions'].map((h) => (
                  <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: 9, color: '#fff', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.7px' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {reports.map((r, i) => (
                <tr key={r.id} style={{ borderBottom: '0.5px solid #f0f0f0', background: i % 2 === 0 ? '#fff' : '#fafafa' }}>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#999' }}>#{r.id}</td>
                  <td style={{ padding: '14px 20px' }}>
                    <Box component="span" sx={{ fontSize: 9, fontWeight: 700, px: 1.2, py: 0.5, textTransform: 'uppercase', letterSpacing: '0.4px', borderRadius: '2px', ...typeStyle[r.reportType] }}>{r.reportType?.replace('_', ' ')}</Box>
                  </td>
                  <td style={{ padding: '14px 20px', fontSize: 12.5, color: '#333' }}>{dayjs(r.generatedAt).format('DD MMM YYYY HH:mm')}</td>
                  <td style={{ padding: '14px 20px', fontSize: 11, color: '#999', maxWidth: 250, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {r.resultJson?.substring(0, 80)}...
                  </td>
                  <td style={{ padding: '14px 20px' }}>
                    <Tooltip title="View Report">
                      <IconButton size="small" onClick={() => handleView(r)} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}>
                        <Visibility sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete">
                      <IconButton size="small" onClick={async () => { if (window.confirm('Delete?')) { await deleteReport(r.id); fetchReports() } }} sx={{ color: '#999', '&:hover': { color: '#FF6600' } }}>
                        <Delete sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </td>
                </tr>
              ))}
              {reports.length === 0 && (
                <tr><td colSpan={5} style={{ padding: '48px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>No reports yet. Generate one above.</td></tr>
              )}
            </tbody>
          </table>
        </Box>
      </Paper>

      {/* VIEW REPORT DIALOG */}
      <Dialog open={!!viewReport} onClose={() => setViewReport(null)} maxWidth="md" fullWidth PaperProps={{ sx: { borderRadius: '2px' } }}>
        <DialogTitle sx={{ fontSize: 14, fontWeight: 900, textTransform: 'uppercase', letterSpacing: '0.5px', borderBottom: '1px solid #f0f0f0', pb: 2 }}>
          {viewReport?.reportType?.replace(/_/g, ' ')} — {dayjs(viewReport?.generatedAt).format('DD MMM YYYY HH:mm')}
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          {renderReportContent(viewReport)}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2, borderTop: '1px solid #f0f0f0' }}>
          <Button onClick={() => setViewReport(null)} sx={{ color: '#999', fontSize: 12 }}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  )
}