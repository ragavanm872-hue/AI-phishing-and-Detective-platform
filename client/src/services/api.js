import axios from 'axios';

// Base API setup (proxied through Vite to port 5000 in dev)
const API = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request interceptor to attach JWT headers automatically
API.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle session timeouts
API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 403) {
      console.warn('Session expired or unauthorized. Logging out.');
      localStorage.removeItem('token');
      window.dispatchEvent(new Event('auth-logout'));
    }
    return Promise.reject(error);
  }
);

export const auth = {
  async quickAccess() {
    const res = await API.post('/api/auth/quick-access');
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
    }
    return res.data;
  },
  async login(email, password, otp) {
    const res = await API.post('/api/auth/login', { email, password, otp });
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
    }
    return res.data;
  },
  async sendOtp(email, purpose = 'login') {
    const res = await API.post('/api/auth/send-otp', { email, purpose });
    return res.data;
  },
  async verifyOtp(email, otp) {
    const res = await API.post('/api/auth/verify-otp', { email, otp });
    return res.data;
  },
  async verifyLoginOtp(email, password, otp) {
    const res = await API.post('/api/auth/verify-login-otp', { email, password, otp });
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
    }
    return res.data;
  },
  async register(email, password) {
    const res = await API.post('/api/auth/register', { email, password });
    if (res.data.token) {
      localStorage.setItem('token', res.data.token);
    }
    return res.data;
  },
  async me() {
    const res = await API.get('/api/auth/me');
    return res.data;
  },
  logout() {
    localStorage.removeItem('token');
    window.dispatchEvent(new Event('auth-logout'));
  }
};

export const analyze = {
  async scanUrl(url) {
    const res = await API.post('/api/scan', { url });
    return res.data;
  },
  async scan(input, type, telemetry = {}) {
    const res = await API.post('/api/analyze', { input, type, telemetry });
    return res.data;
  },
  async verifyPhoneUsage(phoneNumber) {
    const res = await API.post('/api/analyze/verifyPhoneUsage', { phoneNumber });
    return res.data;
  },
  async reportCommunityPhone(phoneNumber, reason = '') {
    const res = await API.post('/api/analyze/reportCommunityPhone', { phoneNumber, reason });
    return res.data;
  },
  async verifyEmailUsage(email) {
    const res = await API.post('/api/analyze/verifyEmailUsage', { email });
    return res.data;
  },
  async reportCommunityEmail(email, reason = '') {
    const res = await API.post('/api/analyze/reportCommunityEmail', { email, reason });
    return res.data;
  }
};

// ─── ENTERPRISE V1 DYNAMIC SERVICES ───
export const identity = {
  async scan(query) {
    const res = await API.post('/api/v1/identity/scan', { query });
    return res.data;
  },
  async revokeApp(appId, query = '') {
    const res = await API.post('/api/v1/apps/revoke', { appId, query });
    return res.data;
  },
  async freezeSession(query = '') {
    const res = await API.post('/api/v1/apps/freeze', { query });
    return res.data;
  },
  async reportApp(appId, appName, domain, reason = '') {
    const res = await API.post('/api/v1/apps/report', { appId, appName, domain, reason });
    return res.data;
  }
};

export const telecom = {
  async scanCall(callerId, transcript) {
    const res = await API.post('/api/scan-call', { callerId, transcript });
    return res.data;
  },
  async getIntercepts() {
    const res = await API.get('/api/v1/telecom/intercept');
    return res.data;
  },
  async analyzeSMS(message, sender = '') {
    const res = await API.post('/api/v1/telecom/sms-analyze', { message, sender });
    return res.data;
  },
  async logCall(callData) {
    const res = await API.post('/api/v1/telecom/log-call', callData);
    return res.data;
  }
};

export const chatbot = {
  async query(prompt, context = {}) {
    const res = await API.post('/api/v1/chatbot/query', { prompt, context });
    return res.data;
  }
};

export const reports = {
  async getHistory() {
    const res = await API.get('/api/reports');
    return res.data;
  },
  async getDetails(id) {
    const res = await API.get(`/api/reports/${id}`);
    return res.data;
  },
  async scanPlatforms() {
    const res = await API.get('/api/reports/platforms/scan');
    return res.data;
  },
  async listPlatforms() {
    const res = await API.get('/api/reports/platforms/list');
    return res.data;
  }
};

export const feedback = {
  async submit(reportId, userFeedback, comments) {
    const res = await API.post('/api/feedback', { reportId, userFeedback, comments });
    return res.data;
  }
};

export default {
  auth,
  analyze,
  identity,
  telecom,
  chatbot,
  reports,
  feedback
};
