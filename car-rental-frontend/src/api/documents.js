import api from './axios'

export const getAllDocuments = () => api.get('/documents')
export const getDocumentById = (id) => api.get(`/documents/${id}`)
export const getDocumentsByCustomer = (customerId) => api.get(`/documents/customer/${customerId}`)
export const getDocumentsByRental = (rentalId) => api.get(`/documents/rental/${rentalId}`)
export const uploadDocument = (customerId, rentalId, documentType, file) => {
  const formData = new FormData()
  formData.append('file', file)
  if (rentalId) formData.append('rentalId', rentalId)
  formData.append('documentType', documentType)
  return api.post(`/documents/upload/customer/${customerId}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  })
}
export const deleteDocument = (id) => api.delete(`/documents/${id}`)
