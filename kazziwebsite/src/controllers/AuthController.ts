// AuthController.ts
import axios from 'axios';

// Get base URL from environment variables
const API_BASE_URL = import.meta.env.VITE_URL_BASE;

export class AuthController {
  static async login(email: string, password: string, rememberMe: boolean): Promise<{success: boolean, message?: string, token?: string}> {
    try {
      const response = await axios.post(`${API_BASE_URL}/auth/login`, {
        email,
        password
      });

      const { token, user } = response.data.data;
      
      // Store token and user data in localStorage if "Remember Me" is checked
      if (rememberMe) {
        localStorage.setItem('rememberMe', 'true');
        localStorage.setItem('userEmail', email);
        localStorage.setItem('authToken', token);
        localStorage.setItem('userData', JSON.stringify(user));
      } else {
        localStorage.removeItem('rememberMe');
        localStorage.removeItem('userEmail');
        localStorage.setItem('authToken', token);
        localStorage.setItem('userData', JSON.stringify(user));
      }
      
      // Set default authorization header for future requests
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
      
      return { success: true, token };
    } catch (error: any) {
      console.error('Login error:', error);
      
      if (error.response) {
        // Server responded with error status
        return { 
          success: false, 
          message: error.response.data.message || error.response.data.data?.message || 'Invalid email or password' 
        };
      } else if (error.request) {
        // Request was made but no response received
        return { 
          success: false, 
          message: 'Network error. Please check your connection.' 
        };
      } else {
        // Something else happened
        return { 
          success: false, 
          message: 'An error occurred during login' 
        };
      }
    }
  }

  static logout(): void {
    // Clear user data from storage
    localStorage.removeItem('rememberMe');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('authToken');
    localStorage.removeItem('userData');
    
    // Remove default authorization header
    delete axios.defaults.headers.common['Authorization'];
  }

  static isAuthenticated(): boolean {
    // Check if user is authenticated by verifying token
    return this.isTokenValid();
  }

  static getStoredEmail(): string | null {
    return localStorage.getItem('userEmail');
  }

  static getAuthToken(): string | null {
    return localStorage.getItem('authToken');
  }

  static getUserData(): any {
    const userData = localStorage.getItem('userData');
    return userData ? JSON.parse(userData) : null;
  }

  static isTokenValid(): boolean {
    const token = this.getAuthToken();
    
    // Check if token exists and is not null/undefined/empty
    if (!token || token === 'null' || token === 'undefined' || token.trim() === '') {
      return false;
    }
    
    try {
      // Decode the JWT token to check expiration
      const base64Url = token.split('.')[1];
      if (!base64Url) return false;
      
      const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
      const payload = JSON.parse(atob(base64));
      const currentTime = Math.floor(Date.now() / 1000);
      
      // Check if token is expired
      return payload.exp > currentTime;
    } catch (error) {
      console.error('Error decoding token:', error);
      // If we can't decode the token, but it exists, we'll assume it's valid
      // This is a fallback for cases where the token format is different
      return token.trim() !== '';
    }
  }
}