import axios from 'axios'
import { Form, Lead } from '@/lib/types'
// Use Next.js API routes instead of external backend
const API_URL = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000'

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: {
    'Content-Type': 'application/json',
  },
})
 
// API Functions
export const formsApi = {
  getAll: () => api.get<Form[]>('/forms'),
  getById: (id: string) => api.get<Form>(`/forms/${id}`),
  // create: (data: Partial<Form>) => api.post<Form>('/forms', data),
  // update: (id: string, data: Partial<Form>) => api.put<Form>(`/forms/${id}`, data),
  // delete: (id: string) => api.delete(`/forms/${id}`),
  // duplicate: (id: string) => api.post<Form>(`/forms/${id}/duplicate`),
  generate: (prompt : string) => 
    api.post<Form>('/forms/generate', { prompt }),
  updateSteps: (id: string, data: { prompt: string, currentSteps: any[] }) =>
    api.post<{ success: boolean, form: Form, steps: any[] }>(`/forms/${id}/update-steps`, data),
  validateAnswer: (data: { question: string, purpose?: string, branchingLogic?: string, userAnswer: string }) =>
    api.post<{ valid: boolean, reason: string }>('/forms/validate-answer', data),
  evaluateLead: (data: { formId: string, conversationHistory: any[], contactInfo: { name: string, email: string }, formData: any }) =>
    api.post<{ success: boolean, lead: any, qualification: any }>('/forms/evaluate-lead', data),
}

export const leadsApi = {
  getAll: (formId?: string) => 
    api.get<Lead[]>('/leads', { params: { form_id: formId } }),
  getById: (id: string) => api.get<Lead>(`/leads/${id}`),
  exportCsv: (formId: string) => 
    api.get(`/leads/export/${formId}`, { responseType: 'blob' }),
}
