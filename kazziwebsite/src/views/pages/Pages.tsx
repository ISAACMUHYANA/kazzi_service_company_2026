import { useState, useEffect } from 'react';
import Header from '../../components/Header';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import { PageController, type CreatePageData, type UpdatePageData, type PageResponse } from '../../controllers/PageController';
import { SiteController } from '../../controllers/SiteController';
import ImageUpload from '../../components/ImageUpload';

interface Site {
  id: string;
  name: string;
  domain: string;
}

const Pages = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [pages, setPages] = useState<PageResponse[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedPage, setSelectedPage] = useState<PageResponse | null>(null);
  const [formData, setFormData] = useState<CreatePageData>({
    title: '',
    slug: '',
    content: '',
    siteId: '',
    status: 'DRAFT',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    featuredImage: '',
    isHomePage: false,
    order: 0,
  });
  const [editFormData, setEditFormData] = useState<UpdatePageData>({
    title: '',
    slug: '',
    content: '',
    siteId: '',
    status: '',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    featuredImage: '',
    isHomePage: false,
    order: 0,
  });
  const [featuredImageFile, setFeaturedImageFile] = useState<File | null>(null);
  const [editFeaturedImageFile, setEditFeaturedImageFile] = useState<File | null>(null);
  const [formErrors, setFormErrors] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  // Fetch pages and sites
  const fetchPages = async () => {
    setLoading(true);
    const result = await PageController.getPages();
    if (result.success && result.pages) {
      setPages(result.pages);
    }
    setLoading(false);
  };

  const fetchSites = async () => {
    const result = await SiteController.getSites();
    if (result.success && result.sites) {
      setSites(result.sites);
    }
  };

  useEffect(() => {
    fetchPages();
    fetchSites();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    // Auto-generate slug from title
    if (name === 'title') {
      const slug = value.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setFormData((prev) => ({ ...prev, title: value, slug }));
    } else if (type === 'checkbox') {
      setFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
    setFormErrors('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title || !formData.slug || !formData.siteId) {
      setFormErrors('Le titre, le slug et le site sont requis');
      return;
    }

    setIsSubmitting(true);
    const result = await PageController.createPage(formData, featuredImageFile);
    setIsSubmitting(false);

    if (result.success) {
      setAlert({ type: 'success', message: result.message || 'Page créée avec succès' });
      setFormData({ 
        title: '', 
        slug: '', 
        content: '', 
        siteId: '', 
        status: 'DRAFT', 
        metaTitle: '', 
        metaDescription: '', 
        metaKeywords: '',
        featuredImage: '',
        isHomePage: false,
        order: 0,
      });
      setFeaturedImageFile(null);
      setShowModal(false);
      setFormErrors('');
      fetchPages();
    } else {
      setAlert({ type: 'error', message: result.message || 'Erreur lors de la création de la page' });
      setFormErrors(result.message || 'Erreur lors de la création de la page');
    }
  };

  const openModal = () => {
    setShowModal(true);
    setFormErrors('');
    setFormData({ 
      title: '', 
      slug: '', 
      content: '', 
      siteId: '', 
      status: 'DRAFT', 
      metaTitle: '', 
      metaDescription: '', 
      metaKeywords: '',
      featuredImage: '',
      isHomePage: false,
      order: 0,
    });
    setFeaturedImageFile(null);
  };

  const closeModal = () => {
    setShowModal(false);
    setFormErrors('');
    setFormData({ 
      title: '', 
      slug: '', 
      content: '', 
      siteId: '', 
      status: 'DRAFT', 
      metaTitle: '', 
      metaDescription: '', 
      metaKeywords: '',
      featuredImage: '',
      isHomePage: false,
      order: 0,
    });
    setFeaturedImageFile(null);
  };

  // Edit Page functions
  const openEditModal = (page: PageResponse) => {
    setSelectedPage(page);
    setEditFormData({
      title: page.title,
      slug: page.slug,
      content: page.content,
      siteId: page.siteId,
      status: page.status,
      metaTitle: page.metaTitle || '',
      metaDescription: page.metaDescription || '',
      metaKeywords: page.metaKeywords || '',
      featuredImage: page.featuredImage || '',
      isHomePage: page.isHomePage || false,
      order: page.order || 0,
    });
    setEditFeaturedImageFile(null);
    setShowEditModal(true);
    setFormErrors('');
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setSelectedPage(null);
    setFormErrors('');
    setEditFormData({ 
      title: '', 
      slug: '', 
      content: '', 
      siteId: '', 
      status: '', 
      metaTitle: '', 
      metaDescription: '', 
      metaKeywords: '',
      featuredImage: '',
      isHomePage: false,
      order: 0,
    });
    setEditFeaturedImageFile(null);
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    
    // Auto-generate slug from title
    if (name === 'title') {
      const slug = value.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
      setEditFormData((prev) => ({ ...prev, title: value, slug }));
    } else if (type === 'checkbox') {
      setEditFormData((prev) => ({ ...prev, [name]: checked }));
    } else {
      setEditFormData((prev) => ({ ...prev, [name]: value }));
    }
    setFormErrors('');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedPage) return;

    if (!editFormData.title || !editFormData.slug || !editFormData.siteId) {
      setFormErrors('Le titre, le slug et le site sont requis');
      return;
    }

    setIsSubmitting(true);
    const result = await PageController.updatePage(selectedPage.id, editFormData, editFeaturedImageFile);
    setIsSubmitting(false);

    if (result.success) {
      setAlert({ type: 'success', message: result.message || 'Page mise à jour avec succès' });
      closeEditModal();
      fetchPages();
    } else {
      setAlert({ type: 'error', message: result.message || 'Erreur lors de la mise à jour de la page' });
      setFormErrors(result.message || 'Erreur lors de la mise à jour de la page');
    }
  };

  // Delete Page functions
  const openDeleteModal = (page: PageResponse) => {
    setSelectedPage(page);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedPage(null);
  };

  const handleDelete = async () => {
    if (!selectedPage) return;

    setIsSubmitting(true);
    const result = await PageController.deletePage(selectedPage.id);
    setIsSubmitting(false);

    if (result.success) {
      setAlert({ type: 'success', message: result.message || 'Page supprimée avec succès' });
      closeDeleteModal();
      fetchPages();
    } else {
      setAlert({ type: 'error', message: result.message || 'Erreur lors de la suppression de la page' });
      setFormErrors(result.message || 'Erreur lors de la suppression de la page');
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status.toUpperCase()) {
      case 'PUBLISHED':
        return 'bg-green-100 text-green-800';
      case 'DRAFT':
        return 'bg-gray-100 text-gray-800';
      case 'ARCHIVED':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header toggleSidebar={toggleSidebar} />
      <Sidebar isOpen={isSidebarOpen} closeSidebar={closeSidebar} />

      {/* Alert Notification */}
      {alert && (
        <Alert
          type={alert.type}
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {/* Main Content */}
      <main className="lg:ml-64 mt-16 p-4 sm:p-6">
        {/* Page Header */}
        <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">Pages</h1>
            <p className="text-gray-600 mt-1">Gérez les pages de vos sites web</p>
          </div>
          <button 
            onClick={openModal}
            className="inline-flex items-center px-4 py-2 bg-[#07406F] text-white rounded-lg hover:bg-[#07406F]/90 transition-colors shadow-md hover:shadow-lg"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Nouvelle Page
          </button>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher une page..."
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
                />
                <svg
                  className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>
            <div className="flex gap-2">
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent">
                <option value="">Tous les statuts</option>
                <option value="PUBLISHED">Publié</option>
                <option value="DRAFT">Brouillon</option>
                <option value="ARCHIVED">Archivé</option>
              </select>
              <select className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent">
                <option value="">Tous les sites</option>
                {sites.map((site) => (
                  <option key={site.id} value={site.id}>{site.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Pages Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#07406F]"></div>
            </div>
          ) : pages.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Aucune page</h3>
              <p className="mt-1 text-sm text-gray-500">Commencez par créer une nouvelle page.</p>
              <div className="mt-6">
                <button
                  onClick={openModal}
                  className="inline-flex items-center px-4 py-2 bg-[#07406F] text-white rounded-lg hover:bg-[#07406F]/90 transition-colors"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Créer une page
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Titre
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Slug
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Site
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Statut
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Accueil
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Date de création
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {pages.map((page) => (
                      <tr key={page.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10 bg-[#ACDDF8] rounded-lg flex items-center justify-center">
                              <svg className="w-6 h-6 text-[#07406F]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                              </svg>
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{page.title}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-600 font-mono">/{page.slug}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className="text-sm text-gray-900">{page.site?.name || 'N/A'}</span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(page.status)}`}>
                            {page.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {page.isHomePage ? 'Oui' : 'Non'}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(page.createdAt).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => openEditModal(page)}
                              className="text-blue-600 hover:text-blue-800"
                              title="Modifier"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button 
                              onClick={() => openDeleteModal(page)}
                              className="text-red-600 hover:text-red-800"
                              title="Supprimer"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Cards */}
              <div className="md:hidden divide-y divide-gray-200">
                {pages.map((page) => (
                  <div key={page.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <div className="h-10 w-10 bg-[#ACDDF8] rounded-lg flex items-center justify-center">
                          <svg className="w-6 h-6 text-[#07406F]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{page.title}</div>
                          <span className="text-xs text-gray-600 font-mono">/{page.slug}</span>
                        </div>
                      </div>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(page.status)}`}>
                        {page.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-500">
                        {page.site?.name || 'N/A'} • {new Date(page.createdAt).toLocaleDateString('fr-FR')}
                      </div>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => openEditModal(page)}
                          className="text-blue-600 hover:text-blue-800 p-2"
                          title="Modifier"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button 
                          onClick={() => openDeleteModal(page)}
                          className="text-red-600 hover:text-red-800 p-2"
                          title="Supprimer"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </main>

      {/* Create Page Modal */}
      <Modal isOpen={showModal} onClose={closeModal} title="Nouvelle page" maxWidth="2xl">
        <form onSubmit={handleSubmit}>
          {formErrors && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {formErrors}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Titre <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
                placeholder="Ma Page"
                required
              />
            </div>

            <div>
              <label htmlFor="slug" className="block text-sm font-medium text-gray-700 mb-2">
                Slug <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="slug"
                name="slug"
                value={formData.slug}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent font-mono"
                placeholder="ma-page"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="siteId" className="block text-sm font-medium text-gray-700 mb-2">
                Site <span className="text-red-500">*</span>
              </label>
              <select
                id="siteId"
                name="siteId"
                value={formData.siteId}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
                required
              >
                <option value="">Sélectionner un site</option>
                {sites.map((site) => (
                  <option key={site.id} value={site.id}>{site.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-2">
                Statut <span className="text-red-500">*</span>
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
                required
              >
                <option value="DRAFT">Brouillon</option>
                <option value="PUBLISHED">Publié</option>
                <option value="ARCHIVED">Archivé</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="order" className="block text-sm font-medium text-gray-700 mb-2">
                Ordre
              </label>
              <input
                type="number"
                id="order"
                name="order"
                value={formData.order}
                onChange={handleInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
                placeholder="0"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isHomePage"
                name="isHomePage"
                checked={formData.isHomePage}
                onChange={handleInputChange}
                className="h-4 w-4 text-[#07406F] border-gray-300 rounded focus:ring-[#07406F]"
              />
              <label htmlFor="isHomePage" className="ml-2 block text-sm text-gray-700">
                Page d'accueil
              </label>
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="content" className="block text-sm font-medium text-gray-700 mb-2">
              Contenu
            </label>
            <textarea
              id="content"
              name="content"
              value={formData.content}
              onChange={handleInputChange}
              rows={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
              placeholder="Contenu de la page..."
            />
          </div>

          {/* Featured Image Upload */}
          <ImageUpload
            label="Image mise en avant"
            currentImage={formData.featuredImage}
            onImageSelect={(file, preview) => {
              setFeaturedImageFile(file);
              setFormData((prev) => ({ ...prev, featuredImage: preview }));
            }}
          />

          <div className="mb-4">
            <label htmlFor="metaTitle" className="block text-sm font-medium text-gray-700 mb-2">
              Meta Titre (SEO)
            </label>
            <input
              type="text"
              id="metaTitle"
              name="metaTitle"
              value={formData.metaTitle}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
              placeholder="Titre pour les moteurs de recherche"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="metaDescription" className="block text-sm font-medium text-gray-700 mb-2">
              Meta Description (SEO)
            </label>
            <textarea
              id="metaDescription"
              name="metaDescription"
              value={formData.metaDescription}
              onChange={handleInputChange}
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
              placeholder="Description pour les moteurs de recherche"
            />
          </div>

          <div className="mb-6">
            <label htmlFor="metaKeywords" className="block text-sm font-medium text-gray-700 mb-2">
              Mots-clés (SEO)
            </label>
            <input
              type="text"
              id="metaKeywords"
              name="metaKeywords"
              value={formData.metaKeywords}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
              placeholder="mot1, mot2, mot3"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={closeModal}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={isSubmitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-[#07406F] text-white rounded-lg hover:bg-[#07406F]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Création...
                </span>
              ) : (
                'Créer'
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Edit Page Modal */}
      <Modal isOpen={showEditModal} onClose={closeEditModal} title="Modifier la page" maxWidth="2xl">
        <form onSubmit={handleEditSubmit}>
          {formErrors && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {formErrors}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="edit-title" className="block text-sm font-medium text-gray-700 mb-2">
                Titre <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="edit-title"
                name="title"
                value={editFormData.title}
                onChange={handleEditInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
                required
              />
            </div>

            <div>
              <label htmlFor="edit-slug" className="block text-sm font-medium text-gray-700 mb-2">
                Slug <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                id="edit-slug"
                name="slug"
                value={editFormData.slug}
                onChange={handleEditInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent font-mono"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="edit-siteId" className="block text-sm font-medium text-gray-700 mb-2">
                Site <span className="text-red-500">*</span>
              </label>
              <select
                id="edit-siteId"
                name="siteId"
                value={editFormData.siteId}
                onChange={handleEditInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
                required
              >
                <option value="">Sélectionner un site</option>
                {sites.map((site) => (
                  <option key={site.id} value={site.id}>{site.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="edit-status" className="block text-sm font-medium text-gray-700 mb-2">
                Statut <span className="text-red-500">*</span>
              </label>
              <select
                id="edit-status"
                name="status"
                value={editFormData.status}
                onChange={handleEditInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
                required
              >
                <option value="DRAFT">Brouillon</option>
                <option value="PUBLISHED">Publié</option>
                <option value="ARCHIVED">Archivé</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label htmlFor="edit-order" className="block text-sm font-medium text-gray-700 mb-2">
                Ordre
              </label>
              <input
                type="number"
                id="edit-order"
                name="order"
                value={editFormData.order}
                onChange={handleEditInputChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
                placeholder="0"
              />
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="edit-isHomePage"
                name="isHomePage"
                checked={editFormData.isHomePage}
                onChange={handleEditInputChange}
                className="h-4 w-4 text-[#07406F] border-gray-300 rounded focus:ring-[#07406F]"
              />
              <label htmlFor="edit-isHomePage" className="ml-2 block text-sm text-gray-700">
                Page d'accueil
              </label>
            </div>
          </div>

          <div className="mb-4">
            <label htmlFor="edit-content" className="block text-sm font-medium text-gray-700 mb-2">
              Contenu
            </label>
            <textarea
              id="edit-content"
              name="content"
              value={editFormData.content}
              onChange={handleEditInputChange}
              rows={6}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
            />
          </div>

          {/* Featured Image Upload */}
          <ImageUpload
            label="Image mise en avant"
            currentImage={editFormData.featuredImage}
            onImageSelect={(file, preview) => {
              setEditFeaturedImageFile(file);
              setEditFormData((prev) => ({ ...prev, featuredImage: preview }));
            }}
          />

          <div className="mb-4">
            <label htmlFor="edit-metaTitle" className="block text-sm font-medium text-gray-700 mb-2">
              Meta Titre (SEO)
            </label>
            <input
              type="text"
              id="edit-metaTitle"
              name="metaTitle"
              value={editFormData.metaTitle}
              onChange={handleEditInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
            />
          </div>

          <div className="mb-4">
            <label htmlFor="edit-metaDescription" className="block text-sm font-medium text-gray-700 mb-2">
              Meta Description (SEO)
            </label>
            <textarea
              id="edit-metaDescription"
              name="metaDescription"
              value={editFormData.metaDescription}
              onChange={handleEditInputChange}
              rows={2}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
            />
          </div>

          <div className="mb-6">
            <label htmlFor="edit-metaKeywords" className="block text-sm font-medium text-gray-700 mb-2">
              Mots-clés (SEO)
            </label>
            <input
              type="text"
              id="edit-metaKeywords"
              name="metaKeywords"
              value={editFormData.metaKeywords}
              onChange={handleEditInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
            />
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={closeEditModal}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={isSubmitting}
            >
              Annuler
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-[#07406F] text-white rounded-lg hover:bg-[#07406F]/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Mise à jour...
                </span>
              ) : (
                'Mettre à jour'
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal isOpen={showDeleteModal} onClose={closeDeleteModal} title="Confirmer la suppression" maxWidth="sm">
        <div>
          {formErrors && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {formErrors}
            </div>
          )}
          
          <div className="mb-6">
            <div className="flex items-center justify-center mb-4">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
            </div>
            <p className="text-center text-gray-700 mb-2">
              Êtes-vous sûr de vouloir supprimer la page
            </p>
            <p className="text-center font-semibold text-gray-900 mb-2">
              {selectedPage?.title}
            </p>
            <p className="text-center text-sm text-gray-500">
              Cette action est irréversible.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={closeDeleteModal}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={isSubmitting}
            >
              Annuler
            </button>
            <button
              onClick={handleDelete}
              className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <span className="flex items-center justify-center">
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Suppression...
                </span>
              ) : (
                'Supprimer'
              )}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Pages;