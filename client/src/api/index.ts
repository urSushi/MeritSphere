import { handleStaticFallback } from '../data/staticFallback.js';

const API_BASE = (import.meta as any).env?.VITE_API_URL
  ? `${(import.meta as any).env.VITE_API_URL.replace(/\/$/, '')}/api`
  : '/api';

export function getToken(): string | null {
  return localStorage.getItem('meritsphere_token');
}

export function setToken(token: string) {
  localStorage.setItem('meritsphere_token', token);
}

export function removeToken() {
  localStorage.removeItem('meritsphere_token');
}

const clientCache = new Map<string, { data: any; timestamp: number }>();
const CLIENT_CACHE_TTL = 30000;

export function clearClientCache(prefix?: string) {
  if (!prefix) {
    clientCache.clear();
  } else {
    for (const key of clientCache.keys()) {
      if (key.includes(prefix)) {
        clientCache.delete(key);
      }
    }
  }
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getToken();
  const isGet = !options.method || options.method.toUpperCase() === 'GET';
  const cacheKey = `${endpoint}_${token || 'anon'}`;

  if (isGet && clientCache.has(cacheKey)) {
    const cached = clientCache.get(cacheKey)!;
    if (Date.now() - cached.timestamp < CLIENT_CACHE_TTL) {
      return cached.data;
    }
  }

  const headers: Record<string, string> = {
    ...(options.headers as Record<string, string> || {})
  };

  // Only default to application/json when not uploading FormData
  if (!(options.body instanceof FormData) && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      ...options,
      headers
    });

    const contentType = response.headers.get('content-type') || '';

    // When deployed as a static site (e.g., Vercel without backend), /api/* rewrites to index.html or 404
    if (!contentType.includes('application/json')) {
      const fallback = handleStaticFallback(endpoint, options);
      if (fallback !== null) {
        if (isGet) {
          clientCache.set(cacheKey, { data: fallback, timestamp: Date.now() });
        }
        return fallback as T;
      }
    }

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

    const result = await response.json();
    if (isGet) {
      clientCache.set(cacheKey, { data: result, timestamp: Date.now() });
    } else {
      clientCache.clear();
    }

    return result;
  } catch (err) {
    const fallback = handleStaticFallback(endpoint, options);
    if (fallback !== null) {
      if (isGet) {
        clientCache.set(cacheKey, { data: fallback, timestamp: Date.now() });
      }
      return fallback as T;
    }
    throw err;
  }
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
    getUniversityOffers: (country?: string) => {
      const q = country && country !== 'all' ? `?country=${encodeURIComponent(country)}` : '';
      return request<{ total: number; offers: any[] }>(`/scholarships/university-offers${q}`);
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
    getDashboard: () => request<any>('/student/dashboard'),
    simulateMatch: (data: any) => request<any>('/student/simulate-match', { method: 'POST', body: JSON.stringify(data) }),
    saveGoals: (data: any) => request<any>('/student/save-goals', { method: 'POST', body: JSON.stringify(data) }),
    getWorkloadPlan: () => request<any>('/student/workload-plan'),
    createPlannerTask: (data: any) => request<any>('/student/planner-tasks', { method: 'POST', body: JSON.stringify(data) }),
    togglePlannerTask: (id: string) => request<any>(`/student/planner-tasks/${id}/toggle`, { method: 'PATCH' }),
    deletePlannerTask: (id: string) => request<any>(`/student/planner-tasks/${id}`, { method: 'DELETE' })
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
    upload: (data: FormData | any) => {
      const isFormData = data instanceof FormData;
      return request<any>('/documents/upload', {
        method: 'POST',
        body: isFormData ? data : JSON.stringify(data)
      });
    },
    delete: (id: string) => request<any>(`/documents/${id}`, { method: 'DELETE' })
  },

  // Provider
  provider: {
    getDashboard: () => request<any>('/provider/dashboard'),
    getScholarships: () => request<any[]>('/provider/scholarships'),
    createScholarship: (data: any) => request<any>('/provider/scholarships', { method: 'POST', body: JSON.stringify(data) }),
    updateScholarship: (id: string, data: any) => request<any>(`/provider/scholarships/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
    deleteScholarship: (id: string) => request<any>(`/provider/scholarships/${id}`, { method: 'DELETE' }),
    getApplicants: () => request<any[]>('/provider/applicants'),
    getMonthlyReport: (month?: number, year?: number) => {
      const q = new URLSearchParams();
      if (month) q.set('month', month.toString());
      if (year) q.set('year', year.toString());
      return request<any>(`/provider/monthly-report?${q.toString()}`);
    }
  },

  // Admin
  admin: {
    getAnalytics: () => request<any>('/admin/analytics'),
    getMonthlyReport: (month?: number, year?: number) => {
      const q = new URLSearchParams();
      if (month) q.set('month', month.toString());
      if (year) q.set('year', year.toString());
      return request<any>(`/admin/monthly-report?${q.toString()}`);
    },
    getUsers: (role?: string) => request<any[]>(`/admin/users${role ? `?role=${role}` : ''}`),
    verifyProvider: (id: string, isVerified: boolean) => request<any>(`/admin/verify-provider/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isVerified })
    }),
    verifyScholarship: (id: string, isVerified: boolean) => request<any>(`/admin/verify-scholarship/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ isVerified })
    }),
    getScholarships: (params?: Record<string, string>) => {
      const searchParams = new URLSearchParams(params);
      return request<any[]>(`/admin/scholarships?${searchParams.toString()}`);
    },
    approveScholarship: (id: string) => request<any>(`/admin/scholarships/${id}/approve`, {
      method: 'PATCH'
    }),
    declineScholarship: (id: string, reason?: string) => request<any>(`/admin/scholarships/${id}/decline`, {
      method: 'PATCH',
      body: JSON.stringify({ reason })
    }),
    deleteScholarship: (id: string) => request<any>(`/admin/scholarships/${id}`, {
      method: 'DELETE'
    }),
    getApplications: (params?: Record<string, string>) => {
      const searchParams = new URLSearchParams(params);
      return request<any[]>(`/admin/applications?${searchParams.toString()}`);
    },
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
