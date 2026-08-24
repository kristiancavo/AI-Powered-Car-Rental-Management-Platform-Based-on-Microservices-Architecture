import api from './axios'

export const getAllDamageReports = () => api.get('/damage-reports')
export const getDamageReportById = (id) => api.get(`/damage-reports/${id}`)
export const getDamageReportsByRental = (rentalId) => api.get(`/damage-reports/rental/${rentalId}`)
export const getDamageReportsByCar = (carId) => api.get(`/damage-reports/car/${carId}`)
export const getDamageReportsByStatus = (status) => api.get(`/damage-reports/status/${status}`)
export const createDamageReport = (rentalId, carId, data) => api.post(`/damage-reports/rental/${rentalId}/car/${carId}`, data)
export const updateDamageReportStatus = (id, status) => api.patch(`/damage-reports/${id}/status`, null, { params: { status } })
export const deleteDamageReport = (id) => api.delete(`/damage-reports/${id}`)
