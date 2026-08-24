import api from './axios'

export const getAllReports = () => api.get('/ai-reports')
export const getReportsByType = (reportType) => api.get(`/ai-reports/type/${reportType}`)
export const getLatestReportByType = (reportType) => api.get(`/ai-reports/type/${reportType}/latest`)
export const generateDemandForecast = () => api.post('/ai-reports/generate/demand-forecast')
export const generateProfitAnalysis = () => api.post('/ai-reports/generate/profit-analysis')
export const generateFleetSuggestion = () => api.post('/ai-reports/generate/fleet-suggestion')
export const deleteReport = (id) => api.delete(`/ai-reports/${id}`)
