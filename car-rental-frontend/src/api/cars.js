import api from './axios'

export const getAllCars = () => api.get('/cars')
export const getCarById = (id) => api.get(`/cars/${id}`)
export const getAvailableCars = () => api.get('/cars/available')
export const getCarsByCategory = (category) => api.get(`/cars/category/${category}`)
export const createCar = (data) => api.post('/cars', data)
export const updateCar = (id, data) => api.put(`/cars/${id}`, data)
export const updateCarStatus = (id, status) => api.patch(`/cars/${id}/status`, null, { params: { status } })
export const deleteCar = (id) => api.delete(`/cars/${id}`)
