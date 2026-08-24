import api from './axios'

export const getAllRentals = () => api.get('/rentals')
export const getRentalById = (id) => api.get(`/rentals/${id}`)
export const getRentalsByCustomer = (customerId) => api.get(`/rentals/customer/${customerId}`)
export const getRentalsByStatus = (status) => api.get(`/rentals/status/${status}`)
export const createRental = (customerId, carId, data) => api.post(`/rentals/customer/${customerId}/car/${carId}`, data)
export const activateRental = (id) => api.patch(`/rentals/${id}/activate`)
export const completeRental = (id) => api.patch(`/rentals/${id}/complete`)
export const cancelRental = (id) => api.patch(`/rentals/${id}/cancel`)
