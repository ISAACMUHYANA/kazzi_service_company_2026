import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_URL_BASE;

export interface CreateUserData {
  email: string;
  name: string;
  password: string;
  role: string;
}

export interface UpdateUserData {
  email?: string;
  name?: string;
  password?: string;
  role?: string;
}

export interface UserResponse {
  id: string;
  name: string;
  email: string;
  password: string;
  role: string;
  createdAt: string;
  updatedAt: string;
  cooperatives: any[];
}

export class UserController {
  static async createUser(userData: CreateUserData): Promise<{ success: boolean; message?: string; user?: UserResponse }> {
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await axios.post(`${API_BASE_URL}/users`, userData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      return {
        success: true,
        message: response.data.message || 'Utilisateur créé avec succès',
        user: response.data.data,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create user',
      };
    }
  }

  static async getUsers(): Promise<{ success: boolean; users?: UserResponse[]; message?: string }> {
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await axios.get(`${API_BASE_URL}/users`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      // Check if response is an array directly or nested in data
      const users = Array.isArray(response.data) ? response.data : response.data.data;

      return {
        success: true,
        users: users,
      };
    } catch (error: any) {
      console.error('Error fetching users:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch users',
      };
    }
  }

  static async updateUser(userId: string, userData: UpdateUserData): Promise<{ success: boolean; message?: string; user?: UserResponse }> {
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await axios.put(`${API_BASE_URL}/users/${userId}`, userData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      return {
        success: true,
        message: response.data.message || 'Utilisateur mis à jour avec succès',
        user: response.data.data || response.data,
      };
    } catch (error: any) {
      console.error('Error updating user:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update user',
      };
    }
  }

  static async deleteUser(userId: string): Promise<{ success: boolean; message?: string }> {
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await axios.delete(`${API_BASE_URL}/users/${userId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      return {
        success: true,
        message: response.data.message || 'Utilisateur supprimé avec succès',
      };
    } catch (error: any) {
      console.error('Error deleting user:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete user',
      };
    }
  }
}
