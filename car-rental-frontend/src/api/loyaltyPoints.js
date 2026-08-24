import api from './axios'

export const getAllLoyaltyPoints = () => api.get('/loyalty-points')
export const getLoyaltyPointsByCustomer = (customerId) => api.get(`/loyalty-points/customer/${customerId}`)
export const createLoyaltyPoints = (customerId) => api.post(`/loyalty-points/customer/${customerId}`)
export const addPoints = (customerId, points) => api.patch(`/loyalty-points/customer/${customerId}/add`, null, { params: { points } })
export const redeemPoints = (customerId, points) => api.patch(`/loyalty-points/customer/${customerId}/redeem`, null, { params: { points } })
