import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_URL_BASE;

export interface CreatePostData {
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  status?: string;
  featuredImage?: string;
  tags?: string[];
  categoryId?: string;
  authorId?: string;
  publishedAt?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
}

export interface UpdatePostData {
  title?: string;
  slug?: string;
  content?: string;
  excerpt?: string;
  status?: string;
  featuredImage?: string;
  tags?: string[];
  categoryId?: string;
  authorId?: string;
  publishedAt?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
}

export interface BlogPostResponse {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  status: string;
  featuredImage?: string;
  tags?: string[];
  categoryId?: string;
  authorId?: string;
  publishedAt?: string;
  metaTitle?: string;
  metaDescription?: string;
  metaKeywords?: string;
  createdAt: string;
  updatedAt: string;
  category?: {
    id: string;
    name: string;
  };
  author?: {
    id: string;
    name: string;
    email: string;
  };
}

export class BlogController {
  // Helper function to convert relative paths to absolute URLs
  private static processFeaturedImageUrl(post: BlogPostResponse): BlogPostResponse {
    return {
      ...post,
      featuredImage: post.featuredImage && !post.featuredImage.startsWith('http') 
        ? `${API_BASE_URL}${post.featuredImage}` 
        : post.featuredImage,
    };
  }

  static async createPost(postData: CreatePostData, featuredImageFile?: File | null): Promise<{ success: boolean; message?: string; post?: BlogPostResponse }> {
    try {
      const token = localStorage.getItem('authToken');
      
      // Create FormData to send files
      const formData = new FormData();
      formData.append('title', postData.title);
      formData.append('slug', postData.slug);
      formData.append('content', postData.content);
      if (postData.excerpt) formData.append('excerpt', postData.excerpt);
      if (postData.status) formData.append('status', postData.status);
      if (postData.categoryId) formData.append('categoryId', postData.categoryId);
      if (postData.authorId) formData.append('authorId', postData.authorId);
      if (postData.publishedAt) formData.append('publishedAt', postData.publishedAt);
      if (postData.metaTitle) formData.append('metaTitle', postData.metaTitle);
      if (postData.metaDescription) formData.append('metaDescription', postData.metaDescription);
      if (postData.metaKeywords) formData.append('metaKeywords', postData.metaKeywords);
      
      // Add tags as JSON string if present
      if (postData.tags && postData.tags.length > 0) {
        formData.append('tags', JSON.stringify(postData.tags));
      }
      
      // Add featured image file if present
      if (featuredImageFile) {
        formData.append('featuredImage', featuredImageFile);
      }

      const response = await axios.post(`${API_BASE_URL}/blog/posts`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      const postDataResponse = response.data.data || response.data;
      return {
        success: true,
        message: response.data.message || 'Article créé avec succès',
        post: postDataResponse ? this.processFeaturedImageUrl(postDataResponse) : undefined,
      };
    } catch (error: any) {
      console.error('Error creating post:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Échec de la création de l\'article',
      };
    }
  }

  static async getPosts(): Promise<{ success: boolean; posts?: BlogPostResponse[]; message?: string }> {
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await axios.get(`${API_BASE_URL}/blog/posts`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const posts = Array.isArray(response.data) ? response.data : response.data.data;

      // Process featured image URLs for all posts
      const processedPosts = posts ? posts.map((post: BlogPostResponse) => this.processFeaturedImageUrl(post)) : [];

      return {
        success: true,
        posts: processedPosts,
      };
    } catch (error: any) {
      console.error('Error fetching posts:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Échec de la récupération des articles',
      };
    }
  }

  static async getPostById(postId: string): Promise<{ success: boolean; post?: BlogPostResponse; message?: string }> {
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await axios.get(`${API_BASE_URL}/blog/posts/${postId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      return {
        success: true,
        post: response.data.data ? this.processFeaturedImageUrl(response.data.data) : this.processFeaturedImageUrl(response.data),
      };
    } catch (error: any) {
      console.error('Error fetching post:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Échec de la récupération de l\'article',
      };
    }
  }

  static async updatePost(postId: string, postData: UpdatePostData, featuredImageFile?: File | null): Promise<{ success: boolean; message?: string; post?: BlogPostResponse }> {
    try {
      const token = localStorage.getItem('authToken');
      
      // Create FormData to send files
      const formData = new FormData();
      if (postData.title) formData.append('title', postData.title);
      if (postData.slug) formData.append('slug', postData.slug);
      if (postData.content) formData.append('content', postData.content);
      if (postData.excerpt) formData.append('excerpt', postData.excerpt);
      if (postData.status) formData.append('status', postData.status);
      if (postData.categoryId) formData.append('categoryId', postData.categoryId);
      if (postData.authorId) formData.append('authorId', postData.authorId);
      if (postData.publishedAt) formData.append('publishedAt', postData.publishedAt);
      if (postData.metaTitle) formData.append('metaTitle', postData.metaTitle);
      if (postData.metaDescription) formData.append('metaDescription', postData.metaDescription);
      if (postData.metaKeywords) formData.append('metaKeywords', postData.metaKeywords);
      
      // Add tags as JSON string if present
      if (postData.tags && postData.tags.length > 0) {
        formData.append('tags', JSON.stringify(postData.tags));
      }
      
      // Add featured image file if present
      if (featuredImageFile) {
        formData.append('featuredImage', featuredImageFile);
      }

      const response = await axios.put(`${API_BASE_URL}/blog/posts/${postId}`, formData, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'multipart/form-data',
        },
      });

      const responsePostData = response.data.data || response.data;
      return {
        success: true,
        message: response.data.message || 'Article mis à jour avec succès',
        post: responsePostData ? this.processFeaturedImageUrl(responsePostData) : undefined,
      };
    } catch (error: any) {
      console.error('Error updating post:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Échec de la mise à jour de l\'article',
      };
    }
  }

  static async deletePost(postId: string): Promise<{ success: boolean; message?: string }> {
    try {
      const token = localStorage.getItem('authToken');
      
      const response = await axios.delete(`${API_BASE_URL}/blog/posts/${postId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      return {
        success: true,
        message: response.data.message || 'Article supprimé avec succès',
      };
    } catch (error: any) {
      console.error('Error deleting post:', error);
      return {
        success: false,
        message: error.response?.data?.message || 'Échec de la suppression de l\'article',
      };
    }
  }
}
