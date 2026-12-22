const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

const ACCESS_TOKEN_KEY = 'scravix_access_token';

export const tokenStorage = {
  getAccessToken: () => localStorage.getItem(ACCESS_TOKEN_KEY),
  setAccessToken: (token: string) => localStorage.setItem(ACCESS_TOKEN_KEY, token),
  clear: () => localStorage.removeItem(ACCESS_TOKEN_KEY),
};

export interface ApiEnvelope<T = unknown> {
  success: boolean;
  message: string;
  data: T;
  errors?: { field: string; message: string }[];
}

async function refreshSession(): Promise<string | null> {
  try {
    const res = await fetch(`${API_BASE_URL}/auth/refresh`, {
      method: 'POST',
      credentials: 'include',
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiEnvelope<{ accessToken: string }>;
    if (json.data?.accessToken) {
      tokenStorage.setAccessToken(json.data.accessToken);
      return json.data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiRequest<T = unknown>(
  endpoint: string,
  options: RequestInit = {},
  retry = true
): Promise<ApiEnvelope<T>> {
  const token = tokenStorage.getAccessToken();
  const isFormData = options.body instanceof FormData;

  const headers: Record<string, string> = {
    ...(isFormData ? {} : { 'Content-Type': 'application/json' }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...((options.headers as Record<string, string>) || {}),
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
    credentials: 'include',
  });

  if (response.status === 401 && retry && !endpoint.startsWith('/auth/')) {
    const newToken = await refreshSession();
    if (newToken) {
      return apiRequest<T>(endpoint, options, false);
    }
    tokenStorage.clear();
  }

  const json = (await response.json().catch(() => ({
    success: false,
    message: 'Invalid server response',
    data: {},
  }))) as ApiEnvelope<T>;

  if (!response.ok) {
    throw new Error(json.message || `Request failed (${response.status})`);
  }

  return json;
}

export const scravixApi = {
  auth: {
    registerCustomer: (body: Record<string, unknown>) =>
      apiRequest('/auth/register/customer', { method: 'POST', body: JSON.stringify(body) }),
    registerDealer: (body: Record<string, unknown>) =>
      apiRequest('/auth/register/dealer', { method: 'POST', body: JSON.stringify(body) }),
    login: (body: { email: string; password: string }) =>
      apiRequest('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
    logout: () => apiRequest('/auth/logout', { method: 'POST' }),
    verifyOtp: (body: { email: string; otp: string }) =>
      apiRequest('/auth/verify-otp', { method: 'POST', body: JSON.stringify(body) }),
    forgotPassword: (email: string) =>
      apiRequest('/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) }),
    resetPassword: (body: { email: string; otp: string; newPassword: string }) =>
      apiRequest('/auth/reset-password', { method: 'POST', body: JSON.stringify(body) }),
  },
  dealers: {
    discover: (params: URLSearchParams) => apiRequest(`/dealers?${params.toString()}`),
    getProfile: (id: string) => apiRequest(`/dealers/${id}`),
    getDashboard: () => apiRequest('/dealers/me/dashboard'),
  },
  requests: {
    create: (body: Record<string, unknown>) =>
      apiRequest('/scrap-requests', { method: 'POST', body: JSON.stringify(body) }),
    uploadPhotos: (formData: FormData) =>
      apiRequest<{ urls: string[] }>('/scrap-requests/upload-photos', {
        method: 'POST',
        body: formData,
      }),
    getMine: () => apiRequest('/scrap-requests/my'),
    getIncoming: () => apiRequest('/scrap-requests/dealer/incoming'),
  },
  offers: {
    submit: (body: Record<string, unknown>) =>
      apiRequest('/offers', { method: 'POST', body: JSON.stringify(body) }),
    getForRequest: (requestId: string, sort = 'net') =>
      apiRequest(`/offers/request/${requestId}?sort=${sort}`),
    accept: (offerId: string) => apiRequest(`/offers/${offerId}/accept`, { method: 'POST' }),
  },
  orders: {
    getMine: () => apiRequest('/orders/my'),
    getById: (id: string) => apiRequest(`/orders/${id}`),
    submitWeighing: (id: string, body: Record<string, unknown>) =>
      apiRequest(`/orders/${id}/weighing`, { method: 'POST', body: JSON.stringify(body) }),
    confirmWeight: (id: string) => apiRequest(`/orders/${id}/confirm-weight`, { method: 'POST' }),
  },
  public: {
    getCategories: () => apiRequest('/categories'),
    getMaterials: () => apiRequest('/materials'),
    getRates: (params = '') => apiRequest(`/rates${params ? `?${params}` : ''}`),
    estimateCalculator: (body: Record<string, unknown>) =>
      apiRequest('/calculator/estimate', { method: 'POST', body: JSON.stringify(body) }),
    submitContact: (body: Record<string, unknown>) =>
      apiRequest('/contact', { method: 'POST', body: JSON.stringify(body) }),
  },
};
