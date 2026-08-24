import api from './axios'

export const getAllPayments = () => api.get('/payments')
export const getPaymentById = (id) => api.get(`/payments/${id}`)
export const getPaymentsByRental = (rentalId) => api.get(`/payments/rental/${rentalId}`)
export const createPayment = (rentalId, data) => api.post(`/payments/rental/${rentalId}`, data)
export const completePayment = (id) => api.patch(`/payments/${id}/complete`)
export const failPayment = (id) => api.patch(`/payments/${id}/fail`)
export const refundPayment = (id) => api.patch(`/payments/${id}/refund`)
