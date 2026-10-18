const API_BASE = '/api';

export function getToken(): string | null {
  return localStorage.getItem('meritsphere_token');
}

export function setToken(token: string) {
  localStorage.setItem('meritsphere_token', token);
}

export function removeToken() {
  localStorage.removeItem('meritsphere_token');
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string> || {})
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_BASE}${endpoint}`, {
    ...options,
    headers
  });

  if (!response.ok) {
    let errorMsg = 'An error occurred';
    try {
      const data = await response.json();
      errorMsg = data.error || errorMsg;
    } catch {
      // fallback
    }
    throw new Error(errorMsg);
  }

  return response.json();
}

export const api = {
  // Auth
  auth: {
    register: (data: any) => request<any>('/auth/register', { method: 'POST', body: JSON.stringify(data) }),
    login: (data: any) => request<any>('/auth/login', { method: 'POST', body: JSON.stringify(data) }),
    getMe: () => request<any>('/auth/me'),
    demoLogin: (role: string) => request<any>('/auth/demo', { method: 'POST', body: JSON.stringify({ role }) })
  },

  // Scholarships
  scholarships: {
    getAll: (params?: Record<string, string>) => {
      const searchParams = new URLSearchParams(params);
      return request<{ total: number; scholarships: any[] }>(`/scholarships?${searchParams.toString()}`);
    },
    getById: (id: string) => request<any>(`/scholarships/${id}`),
    compare: (ids: string[]) => request<{ items: any[] }>('/scholarships/compare', {
      method: 'POST',
      body: JSON.stringify({ ids })
    }),
    report: (id: string, reason: string, details: string) => request<any>(`/scholarships/${id}/report`, {
      method: 'POST',
      body: JSON.stringify({ reason, details })
    })
  },

  // Student
  student: {
    getProfile: () => request<any>('/student/profile'),
    updateProfile: (data: any) => request<any>('/student/profile', { method: 'PUT', body: JSON.stringify(data) }),
    getMatches: () => request<{ matches: any[] }>('/student/matches'),
    getRoadmap: () => request<any>('/student/roadmap'),
    getSaved: () => request<any[]>('/student/saved'),
    toggleSave: (scholarshipId: string, category?: string) => request<any>(`/student/saved/${scholarshipId}`, {
      method: 'POST',
      body: JSON.stringify({ category })
    }),
    getAchievements: () => request<any>('/student/achievements'),
    getDashboard: () => request<any>('/student/dashboard')
  },

  // Applications
  applications: {
    getMyApplications: () => request<any[]>('/applications'),
    submitOrSave: (data: any) => request<any>('/applications', { method: 'POST', body: JSON.stringify(data) }),
    updateStatus: (id: string, status: string, remarks?: string) => request<any>(`/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status, remarks })
    })
  },

  // Documents
  documents: {
    getAll: () => request<any[]>('/documents'),
    upload: (data: any) => request<any>('/documents/upload', { method: 'POST', body: JSON.stringify(data) }),
    delete: (id: string) => request<any>(`/documents/${id}`, { method: 'DELETE' })
  },

  // Provider
  provider: {
    getDashboard: () => request<any>('/provider/dashboard'),
    getScholarships: () => request<any[]>('/provider/scholarships'),
    createScholarship: (data: any) => request<any>('/provider/scholarships', { method: 'POST', body: JSON.stringify(data) }),
    updateScholarship: (id: string, data: any) => request<any>(`/provider/scholarships/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteScholarship: (id: string) => request<any>(`/provider/scholarships/${id}`, { method: 'DELETE' }),
    getApplicants: () => request<any[]>('/provider/applicants')
  },

  // Admin
  admin: {
    getAnalytics: () => request<any>('/admin/analytics'),
    getUsers: (role?: string) => request<any[]>(`/admin/users${role ? `?role=${role}` : ''}`),
    verifyProvider: (id: string, isVerified: boolean) => request<any>(`/admin/verify-provider/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isVerified })
    }),
    verifyScholarship: (id: string, isVerified: boolean) => request<any>(`/admin/verify-scholarship/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isVerified })
    }),
    getAuditLogs: () => request<any[]>('/admin/audit-logs')
  },

  // Metadata & Notifications
  meta: {
    getCountries: () => request<any[]>('/meta/countries'),
    getUniversities: () => request<any[]>('/meta/universities'),
    getDocumentTypes: () => request<any[]>('/meta/document-types'),
    getStories: () => request<any[]>('/meta/stories'),
    getReviews: () => request<any[]>('/meta/reviews'),
    createReview: (data: any) => request<any>('/meta/reviews', { method: 'POST', body: JSON.stringify(data) }),
    getNotifications: () => request<any[]>('/meta/notifications'),
    markRead: (id: string) => request<any>(`/meta/notifications/${id}/read`, { method: 'PATCH' }),
    markAllRead: () => request<any>('/meta/notifications/read-all', { method: 'PATCH' })
  }
};
