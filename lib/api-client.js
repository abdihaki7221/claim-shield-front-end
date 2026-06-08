/**
 * ClaimShield API Client
 * Connects the Next.js frontend to the FastAPI backend.
 */

const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

class ApiClient {
  constructor() {
    this.token = null;
    this.user = null;
    // Load from localStorage on init
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('cs_token');
      const userData = localStorage.getItem('cs_user');
      if (userData) {
        try { this.user = JSON.parse(userData); } catch {}
      }
    }
  }

  _headers() {
    const h = { 'Content-Type': 'application/json' };
    if (this.token) h['Authorization'] = `Bearer ${this.token}`;
    return h;
  }

  _setAuth(data) {
    this.token = data.access_token;
    this.user = data.user;
    if (typeof window !== 'undefined') {
      localStorage.setItem('cs_token', data.access_token);
      localStorage.setItem('cs_user', JSON.stringify(data.user));
    }
  }

  clearAuth() {
    this.token = null;
    this.user = null;
    if (typeof window !== 'undefined') {
      localStorage.removeItem('cs_token');
      localStorage.removeItem('cs_user');
    }
  }

  isAuthenticated() {
    return !!this.token;
  }

  getUser() {
    return this.user;
  }

  async _fetch(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { ...this._headers(), ...options.headers },
    });
    if (res.status === 401) {
      this.clearAuth();
      if (typeof window !== 'undefined') window.location.href = '/signin';
      throw new Error('Session expired');
    }
    const data = await res.json();
    if (!res.ok) throw new Error(data.detail || data.error || 'Request failed');
    return data;
  }

  // ─── Auth ───

  async register(email, password, name) {
    const data = await this._fetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    this._setAuth(data);
    return data;
  }

  async login(email, password) {
    const data = await this._fetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    this._setAuth(data);
    return data;
  }

  async googleAuth(idToken) {
    const data = await this._fetch('/api/auth/google', {
      method: 'POST',
      body: JSON.stringify({ token: idToken }),
    });
    this._setAuth(data);
    return data;
  }

  async getProfile() {
    return this._fetch('/api/auth/me');
  }

  async verifyEmail(code) {
    return this._fetch('/api/auth/verify-otp', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
  }

  async resendVerification() {
    return this._fetch('/api/auth/resend-otp', { method: 'POST' });
  }

  async updateProfile(updates) {
    return this._fetch('/api/auth/me', {
      method: 'PATCH',
      body: JSON.stringify(updates),
    });
  }

  // ─── Scan ───

  async runDemoScan() {
    const formData = new FormData();
    formData.append('use_demo', 'true');
    const res = await fetch(`${API_BASE}/api/scan`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${this.token}` },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Scan failed');
    }
    return res.json();
  }

  async uploadAndScan(file) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/api/scan`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${this.token}` },
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json();
      throw new Error(err.detail || 'Scan failed');
    }
    return res.json();
  }

  async listScans() {
    return this._fetch('/api/scan');
  }

  async trainModel(count = 5000) {
    return this._fetch(`/api/scan/train?count=${count}`, { method: 'POST' });
  }

  // ─── Claims ───

  async listClaims(params = {}) {
    const qs = new URLSearchParams(params).toString();
    return this._fetch(`/api/claims${qs ? '?' + qs : ''}`);
  }

  async getClaim(id) {
    return this._fetch(`/api/claims/${id}`);
  }

  async updateClaimStatus(id, status) {
    return this._fetch(`/api/claims/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
  }

  // ─── Dashboard ───

  async getDashboard() {
    return this._fetch('/api/dashboard');
  }

  // ─── Billing ───

  async getBilling() {
    return this._fetch('/api/billing');
  }

  async pay(plan, method, phone = null, cardLast4 = null) {
    return this._fetch('/api/billing/pay', {
      method: 'POST',
      body: JSON.stringify({ plan, method, phone, card_last4: cardLast4 }),
    });
  }

  // ─── Health ───

  async health() {
    return this._fetch('/health');
  }

  // ─── Integration ───

  async getIntegrationConfig() {
    return this._fetch('/api/integration/config');
  }

  async saveIntegrationConfig(config) {
    return this._fetch('/api/integration/config', {
      method: 'POST',
      body: JSON.stringify(config),
    });
  }

  async regenerateCredentials() {
    return this._fetch('/api/integration/config/regenerate-credentials', { method: 'POST' });
  }

  async dispatchClaimUpdate(data) {
    return this._fetch('/api/integration/dispatch', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async getWebhookLogs() {
    return this._fetch('/api/integration/logs');
  }


  // ─── Password Reset ───
  async forgotPassword(email) {
    return this._fetch('/api/auth/forgot-password', { method: 'POST', body: JSON.stringify({ email }) });
  }

  async resetPassword(email, code, newPassword) {
    return this._fetch('/api/auth/reset-password', { method: 'POST', body: JSON.stringify({ email, code, new_password: newPassword }) });
  }

  async bulkDispatch(data) {
    return this._fetch('/api/integration/bulk-dispatch', { method: 'POST', body: JSON.stringify(data) });
  }

  getExportUrl(scanId = null) {
    const base = `${API_BASE}/api/integration/export/claims`;
    const params = new URLSearchParams();
    if (scanId) params.set('scan_id', scanId);
    return `${base}${params.toString() ? '?' + params : ''}`;
  }
}

// Singleton
const api = new ApiClient();
export default api;
export { API_BASE };
