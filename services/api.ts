import { AppState } from '../types';

export class ApiService {
  private baseUrl: string = '';

  setBaseUrl(url: string) {
    // Remove trailing slash if exists
    this.baseUrl = url.replace(/\/$/, "");
  }

  get isConfigured(): boolean {
    return this.baseUrl.length > 0;
  }

  async request(endpoint: string, data: any) {
    if (!this.isConfigured) return null;
    try {
      const response = await fetch(`${this.baseUrl}/${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      return await response.json();
    } catch (error) {
      console.error('API Error:', error);
      return { success: false, error: 'CONNECTION_FAILED' };
    }
  }

  async syncFullState(state: AppState) {
    return this.request('api.php?action=sync', { 
      email: state.user.email,
      state: state 
    });
  }

  async fetchUserData(email: string) {
    return this.request('api.php?action=fetch', { email });
  }

  async login(email: string, password?: string) {
    return this.request('api.php?action=login', { email, password });
  }

  async register(email: string, password?: string, username?: string, initialState?: AppState) {
    return this.request('api.php?action=register', { 
      email, 
      password, 
      username, 
      state: initialState 
    });
  }
}

export const apiService = new ApiService();