import api from './axios'

export const getAllCarLocations = () => api.get('/car-locations')
export const getCarLocationByCarId = (carId) => api.get(`/car-locations/car/${carId}`)
export const setCarLocation = (carId, data) => api.put(`/car-locations/car/${carId}`, data)
export const deleteCarLocation = (carId) => api.delete(`/car-locations/car/${carId}`)
