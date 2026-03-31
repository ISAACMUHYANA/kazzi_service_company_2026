import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_URL_BASE;

export interface CreateSiteData {
  name: string;
  domain: string;
  description?: string;
  logo?: string;
  favicon?: string;
  status?: string;
  settings?: object;
}

export interface UpdateSiteData {
  name?: string;
  domain?: string;
  description?: string;
  logo?: string;
  favicon?: string;
  status?: string;
  settings?: object;
}

export interface SiteResponse {
  id: string;
  name: string;
  domain: string;
  description: string;
  logo: string;
  favicon: string;
  status: string;
  settings: object;
  createdAt: string;
  updatedAt: string;
}

export class SiteController {
  // Helper function to convert relative paths to absolute URLs
  private static processImageUrls(site: SiteResponse): SiteResponse {
    const processedSite = {
      ...site,
      logo: site.logo && !site.logo.startsWith('http') ? `${API_BASE_URL}${site.logo}` : site.logo,
      favicon: site.favicon && !site.favicon.startsWith('http') ? `${API_BASE_URL}${site.favicon}` : site.favicon,
    };
    console.log('Processed site:', { original: site.logo, processed: processedSite.logo });
    return processedSite;
  }
  static async createSite(siteData: CreateSiteData, logoFile?: File | null, faviconFile?: File | null): Promise<{ success: boolean; message?: string; site?: SiteResponse }> {
    try {
      const token = localStorage.getItem('authToken');
      
      // Créer FormData pour envoyer les fichiers
      const formData = new FormData();
      formData.append('name', siteData.name);
      formData.append('domain', siteData.domain);
      if (siteData.description) formData.append('description', siteData.description);
      if (siteData.status) formData.append('status', siteData.status);
      if (siteData.settings) formData.append('settings', JSON.stringify(siteData.settings));
      
      // Ajouter les fichiers si présents
      if (logoFile) {
        formData.append('logo', logoFile);
      }
      if (faviconFile) {
        formData.append('favicon', faviconFile);
      }

      const response = await axios.post(`${API_BASE_URL}/sites`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      return {
        success: true,
        message: response.data.message || 'Site créé avec succès',
        site: response.data.data ? this.processImageUrls(response.data.data) : undefined,
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to create site',
      };
    }
  }

  static async getSites(): Promise<{ success: boolean; sites?: SiteResponse[]; message?: string }> {
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await axios.get(`${API_BASE_URL}/sites`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      // Check if response is an array directly or nested in data
      const sites = Array.isArray(response.data) ? response.data : response.data.data;

      // Process image URLs for all sites
      const processedSites = sites ? sites.map((site: SiteResponse) => this.processImageUrls(site)) : [];

      return {
        success: true,
        sites: processedSites,
      };
    } catch (error: any) {
      console.error('Error fetching sites:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to fetch sites',
      };
    }
  }

  static async updateSite(siteId: string, siteData: UpdateSiteData, logoFile?: File | null, faviconFile?: File | null): Promise<{ success: boolean; message?: string; site?: SiteResponse }> {
    try {
      const token = localStorage.getItem('authToken');
      
      // Créer FormData pour envoyer les fichiers
      const formData = new FormData();
      if (siteData.name) formData.append('name', siteData.name);
      if (siteData.domain) formData.append('domain', siteData.domain);
      if (siteData.description) formData.append('description', siteData.description);
      if (siteData.status) formData.append('status', siteData.status);
      if (siteData.settings) formData.append('settings', JSON.stringify(siteData.settings));
      
      // Ajouter les fichiers si présents
      if (logoFile) {
        formData.append('logo', logoFile);
      }
      if (faviconFile) {
        formData.append('favicon', faviconFile);
      }

      const response = await axios.put(`${API_BASE_URL}/sites/${siteId}`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      const responseSiteData = response.data.data || response.data;
      return {
        success: true,
        message: response.data.message || 'Site mis à jour avec succès',
        site: responseSiteData ? this.processImageUrls(responseSiteData) : undefined,
      };
    } catch (error: any) {
      console.error('Error updating site:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to update site',
      };
    }
  }

  static async deleteSite(siteId: string): Promise<{ success: boolean; message?: string }> {
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await axios.delete(`${API_BASE_URL}/sites/${siteId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      return {
        success: true,
        message: response.data.message || 'Site supprimé avec succès',
      };
    } catch (error: any) {
      console.error('Error deleting site:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Failed to delete site',
      };
    }
  }
}
