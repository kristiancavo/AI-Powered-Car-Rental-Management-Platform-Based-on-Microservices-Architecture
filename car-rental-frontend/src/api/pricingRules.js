import api from './axios'

export const getAllPricingRules = () => api.get('/pricing-rules')
export const getActivePricingRules = () => api.get('/pricing-rules/active')
export const getPricingRulesByType = (ruleType) => api.get(`/pricing-rules/type/${ruleType}`)
export const getPricingRuleById = (id) => api.get(`/pricing-rules/${id}`)
export const createPricingRule = (data) => api.post('/pricing-rules', data)
export const updatePricingRule = (id, data) => api.put(`/pricing-rules/${id}`, data)
export const togglePricingRule = (id) => api.patch(`/pricing-rules/${id}/toggle`)
export const deletePricingRule = (id) => api.delete(`/pricing-rules/${id}`)
