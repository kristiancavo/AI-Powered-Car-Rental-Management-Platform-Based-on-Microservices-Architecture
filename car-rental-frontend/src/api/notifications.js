import api from './axios'

export const getAllNotifications = () => api.get('/notifications')
export const getNotificationsByUser = (userId) => api.get(`/notifications/user/${userId}`)
export const getUnreadNotificationsByUser = (userId) => api.get(`/notifications/user/${userId}/unread`)
export const createNotification = (userId, data) => api.post(`/notifications/user/${userId}`, data)
export const markAsRead = (id) => api.patch(`/notifications/${id}/read`)
export const markAllAsRead = (userId) => api.patch(`/notifications/user/${userId}/read-all`)
export const deleteNotification = (id) => api.delete(`/notifications/${id}`)
