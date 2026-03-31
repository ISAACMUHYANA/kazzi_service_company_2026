import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_URL_BASE;

export interface CreatePageData {
  title: string;
  slug: string;
  content?: string;
  siteId: string;
  status?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  featuredImage?: string;
  isHomePage?: boolean;
  order?: number;
  parentId?: string;
}

export interface UpdatePageData {
  title?: string;
  slug?: string;
  content?: string;
  siteId?: string;
  status?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  featuredImage?: string;
  isHomePage?: boolean;
  order?: number;
  parentId?: string;
}

export interface PageResponse {
  id: string;
  title: string;
  slug: string;
  content: string;
  siteId: string;
  status: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  featuredImage?: string;
  isHomePage?: boolean;
  order?: number;
  parentId?: string;
  createdAt: string;
  updatedAt: string;
  site?: {
    id: string;
    name: string;
    domain: string;
  };
}

export class PageController {
  // Helper function to convert relative paths to absolute URLs
  private static processFeaturedImageUrl(page: PageResponse): PageResponse {
    return {
      ...page,
      featuredImage: page.featuredImage && !page.featuredImage.startsWith('http') 
        ? `${API_BASE_URL}${page.featuredImage}` 
        : page.featuredImage,
    };
  }

  static async createPage(pageData: CreatePageData, featuredImageFile?: File | null): Promise<{ success: boolean; message?: string; page?: PageResponse }> {
    try {
      const token = localStorage.getItem('authToken');
      
      // Create FormData to send files
      const formData = new FormData();
      formData.append('title', pageData.title);
      formData.append('slug', pageData.slug);
      formData.append('siteId', pageData.siteId);
      if (pageData.content) formData.append('content', pageData.content);
      if (pageData.status) formData.append('status', pageData.status);
      if (pageData.metaTitle) formData.append('metaTitle', pageData.metaTitle);
      if (pageData.metaDescription) formData.append('metaDescription', pageData.metaDescription);
      if (pageData.metaKeywords) formData.append('metaKeywords', pageData.metaKeywords);
      if (pageData.isHomePage !== undefined) formData.append('isHomePage', String(pageData.isHomePage));
      if (pageData.order !== undefined) formData.append('order', String(pageData.order));
      if (pageData.parentId) formData.append('parentId', pageData.parentId);
      
      // Add featured image file if present
      if (featuredImageFile) {
        formData.append('featuredImage', featuredImageFile);
      }

      const response = await axios.post(`${API_BASE_URL}/pages`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      const pageDataResponse = response.data.data || response.data;
      return {
        success: true,
        message: response.data.message || 'Page créée avec succès',
        page: pageDataResponse ? this.processFeaturedImageUrl(pageDataResponse) : undefined,
      };
    } catch (error: any) {
      console.error('Error creating page:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Échec de la création de la page',
      };
    }
  }

  static async getPages(): Promise<{ success: boolean; pages?: PageResponse[]; message?: string }> {
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await axios.get(`${API_BASE_URL}/pages`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const pages = Array.isArray(response.data) ? response.data : response.data.data;

      // Process featured image URLs for all pages
      const processedPages = pages ? pages.map((page: PageResponse) => this.processFeaturedImageUrl(page)) : [];

      return {
        success: true,
        pages: processedPages,
      };
    } catch (error: any) {
      console.error('Error fetching pages:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Échec de la récupération des pages',
      };
    }
  }

  static async getPageById(pageId: string): Promise<{ success: boolean; page?: PageResponse; message?: string }> {
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await axios.get(`${API_BASE_URL}/pages/${pageId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      return {
        success: true,
        page: response.data.data ? this.processFeaturedImageUrl(response.data.data) : this.processFeaturedImageUrl(response.data),
      };
    } catch (error: any) {
      console.error('Error fetching page:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Échec de la récupération de la page',
      };
    }
  }

  static async updatePage(pageId: string, pageData: UpdatePageData, featuredImageFile?: File | null): Promise<{ success: boolean; message?: string; page?: PageResponse }> {
    try {
      const token = localStorage.getItem('authToken');
      
      // Create FormData to send files
      const formData = new FormData();
      if (pageData.title) formData.append('title', pageData.title);
      if (pageData.slug) formData.append('slug', pageData.slug);
      if (pageData.content) formData.append('content', pageData.content);
      if (pageData.siteId) formData.append('siteId', pageData.siteId);
      if (pageData.status) formData.append('status', pageData.status);
      if (pageData.metaTitle) formData.append('metaTitle', pageData.metaTitle);
      if (pageData.metaDescription) formData.append('metaDescription', pageData.metaDescription);
      if (pageData.metaKeywords) formData.append('metaKeywords', pageData.metaKeywords);
      if (pageData.isHomePage !== undefined) formData.append('isHomePage', String(pageData.isHomePage));
      if (pageData.order !== undefined) formData.append('order', String(pageData.order));
      if (pageData.parentId) formData.append('parentId', pageData.parentId);
      
      // Add featured image file if present
      if (featuredImageFile) {
        formData.append('featuredImage', featuredImageFile);
      }

      const response = await axios.put(`${API_BASE_URL}/pages/${pageId}`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      const responsePageData = response.data.data || response.data;
      return {
        success: true,
        message: response.data.message || 'Page mise à jour avec succès',
        page: responsePageData ? this.processFeaturedImageUrl(responsePageData) : undefined,
      };
    } catch (error: any) {
      console.error('Error updating page:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Échec de la mise à jour de la page',
      };
    }
  }

  static async deletePage(pageId: string): Promise<{ success: boolean; message?: string }> {
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await axios.delete(`${API_BASE_URL}/pages/${pageId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      return {
        success: true,
        message: response.data.message || 'Page supprimée avec succès',
      };
    } catch (error: any) {
      console.error('Error deleting page:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Échec de la suppression de la page',
      };
    }
  }
}