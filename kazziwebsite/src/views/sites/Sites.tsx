import { useState, useEffect } from 'react';
import Header from '../../components/Header';
import Sidebar from '../../components/Sidebar';
import Modal from '../../components/Modal';
import Alert from '../../components/Alert';
import ImageUpload from '../../components/ImageUpload';
import { SiteController, type CreateSiteData, type UpdateSiteData } from '../../controllers/SiteController';

interface Site {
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

const Sites = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [sites, setSites] = useState<Site[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  const [formData, setFormData] = useState<CreateSiteData>({
    name: '',
    domain: '',
    description: '',
    logo: '',
    favicon: '',
    status: 'active',
    settings: {},
  });
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [faviconFile, setFaviconFile] = useState<File | null>(null);
  const [editFormData, setEditFormData] = useState<UpdateSiteData>({
    name: '',
    domain: '',
    description: '',
    logo: '',
    favicon: '',
    status: '',
    settings: {},
  });
  const [editLogoFile, setEditLogoFile] = useState<File | null>(null);
  const [editFaviconFile, setEditFaviconFile] = useState<File | null>(null);
  const [formErrors, setFormErrors] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const closeSidebar = () => {
    setIsSidebarOpen(false);
  };

  // Fetch sites from API
  const fetchSites = async () => {
    setLoading(true);
    const result = await SiteController.getSites();
    console.log('API Result:', result);
    if (result.success && result.sites) {
      console.log('Sites loaded from API:', result.sites);
      // Log first site logo for debugging
      if (result.sites.length > 0) {
        console.log('First site logo URL:', result.sites[0].logo);
      }
      setSites(result.sites);
    } else {
      console.log('Using fallback mock data');
      // Fallback to mock data if API fails
      setSites([]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchSites();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validation
    if (!formData.name || !formData.domain) {
      setFormErrors('Le nom et le domaine sont requis');
      return;
    }

    setIsSubmitting(true);
    const result = await SiteController.createSite(formData, logoFile, faviconFile);
    setIsSubmitting(false);

    if (result.success) {
      setAlert({ type: 'success', message: result.message || 'Site créé avec succès' });
      setFormData({ name: '', domain: '', description: '', logo: '', favicon: '', status: 'active', settings: {} });
      setLogoFile(null);
      setFaviconFile(null);
      setShowModal(false);
      setFormErrors('');
      fetchSites();
    } else {
      setAlert({ type: 'error', message: result.message || 'Erreur lors de la création du site' });
      setFormErrors(result.message || 'Erreur lors de la création du site');
    }
  };

  const openModal = () => {
    setShowModal(true);
    setFormErrors('');
    setFormData({ name: '', domain: '', description: '', logo: '', favicon: '', status: 'active', settings: {} });
    setLogoFile(null);
    setFaviconFile(null);
  };

  const closeModal = () => {
    setShowModal(false);
    setFormErrors('');
    setFormData({ name: '', domain: '', description: '', logo: '', favicon: '', status: 'active', settings: {} });
    setLogoFile(null);
    setFaviconFile(null);
  };

  // Edit Site functions
  const openEditModal = (site: Site) => {
    setSelectedSite(site);
    setEditFormData({
      name: site.name,
      domain: site.domain,
      description: site.description,
      logo: site.logo,
      favicon: site.favicon,
      status: site.status,
      settings: site.settings,
    });
    setShowEditModal(true);
    setFormErrors('');
  };

  const closeEditModal = () => {
    setShowEditModal(false);
    setSelectedSite(null);
    setFormErrors('');
    setEditFormData({ name: '', domain: '', description: '', logo: '', favicon: '', status: '', settings: {} });
    setEditLogoFile(null);
    setEditFaviconFile(null);
  };

  const handleEditInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({ ...prev, [name]: value }));
    setFormErrors('');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!selectedSite) return;

    if (!editFormData.name || !editFormData.domain) {
      setFormErrors('Le nom et le domaine sont requis');
      return;
    }

    setIsSubmitting(true);
    const result = await SiteController.updateSite(selectedSite.id, editFormData, editLogoFile, editFaviconFile);
    setIsSubmitting(false);

    if (result.success) {
      setAlert({ type: 'success', message: result.message || 'Site mis à jour avec succès' });
      closeEditModal();
      fetchSites();
    } else {
      setAlert({ type: 'error', message: result.message || 'Erreur lors de la mise à jour du site' });
      setFormErrors(result.message || 'Erreur lors de la mise à jour du site');
    }
  };

  // Delete Site functions
  const openDeleteModal = (site: Site) => {
    setSelectedSite(site);
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    setShowDeleteModal(false);
    setSelectedSite(null);
  };

  const handleDelete = async () => {
    if (!selectedSite) return;

    setIsSubmitting(true);
    const result = await SiteController.deleteSite(selectedSite.id);
    setIsSubmitting(false);

    if (result.success) {
      setAlert({ type: 'success', message: result.message || 'Site supprimé avec succès' });
      closeDeleteModal();
      fetchSites();
    } else {
      setAlert({ type: 'error', message: result.message || 'Erreur lors de la suppression du site' });
      setFormErrors(result.message || 'Erreur lors de la suppression du site');
    }
  };

  const getStatusBadgeColor = (status: string) => {
    switch (status.toLowerCase()) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      case 'maintenance':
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
            <h1 className="text-2xl font-bold text-gray-800">Sites Web</h1>
            <p className="text-gray-600 mt-1">Gérez vos sites web</p>
          </div>
          <button 
            onClick={openModal}
            className="inline-flex items-center px-4 py-2 bg-[#07406F] text-white rounded-lg hover:bg-[#07406F]/90 transition-colors shadow-md hover:shadow-lg"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
            </svg>
            Nouveau Site
          </button>
        </div>

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <input
                  type="text"
                  placeholder="Rechercher un site..."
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
                <option value="active">Actif</option>
                <option value="inactive">Inactif</option>
                <option value="maintenance">Maintenance</option>
              </select>
            </div>
          </div>
        </div>

        {/* Sites Table */}
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#07406F]"></div>
            </div>
          ) : sites.length === 0 ? (
            <div className="text-center py-12">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
              </svg>
              <h3 className="mt-2 text-sm font-medium text-gray-900">Aucun site</h3>
              <p className="mt-1 text-sm text-gray-500">Commencez par créer un nouveau site web.</p>
              <div className="mt-6">
                <button
                  onClick={openModal}
                  className="inline-flex items-center px-4 py-2 bg-[#07406F] text-white rounded-lg hover:bg-[#07406F]/90 transition-colors"
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                  </svg>
                  Créer un site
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
                        Site
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Domaine
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Statut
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
                    {sites.map((site) => (
                      <tr key={site.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="flex-shrink-0 h-10 w-10">
                              {site.logo ? (
                                <img
                                  src={site.logo}
                                  alt={`${site.name} logo`}
                                  className="h-10 w-10 rounded-full object-cover"
                                  onError={(e) => {
                                    console.error('Failed to load image:', site.logo);
                                    e.currentTarget.style.display = 'none';
                                    e.currentTarget.parentElement!.innerHTML = `
                                      <div class="h-10 w-10 rounded-full bg-[#ACDDF8] flex items-center justify-center">
                                        <svg class="w-6 h-6 text-[#07406F]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                        </svg>
                                      </div>
                                    `;
                                  }}
                                />
                              ) : (
                                <div className="h-10 w-10 rounded-full bg-[#ACDDF8] flex items-center justify-center">
                                  <svg className="w-6 h-6 text-[#07406F]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                  </svg>
                                </div>
                              )}
                            </div>
                            <div className="ml-4">
                              <div className="text-sm font-medium text-gray-900">{site.name}</div>
                              <div className="text-sm text-gray-500">{site.description}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <a href={`https://${site.domain}`} target="_blank" rel="noopener noreferrer" className="text-sm text-[#07406F] hover:underline">
                            {site.domain}
                          </a>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadgeColor(site.status)}`}>
                            {site.status}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(site.createdAt).toLocaleDateString('fr-FR')}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => openEditModal(site)}
                              className="text-[#07406F] hover:text-[#07406F]/80"
                              title="Voir"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                              </svg>
                            </button>
                            <button 
                              onClick={() => openEditModal(site)}
                              className="text-blue-600 hover:text-blue-800"
                              title="Modifier"
                            >
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                              </svg>
                            </button>
                            <button 
                              onClick={() => openDeleteModal(site)}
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
                {sites.map((site) => (
                  <div key={site.id} className="p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        {site.logo ? (
                          <img
                            src={site.logo}
                            alt={`${site.name} logo`}
                            className="h-10 w-10 rounded-full object-cover"
                            onError={(e) => {
                              console.error('Failed to load image (mobile):', site.logo);
                              e.currentTarget.style.display = 'none';
                              e.currentTarget.parentElement!.innerHTML = `
                                <div class="h-10 w-10 rounded-full bg-[#ACDDF8] flex items-center justify-center">
                                  <svg class="w-6 h-6 text-[#07406F]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                                  </svg>
                                </div>
                              `;
                            }}
                          />
                        ) : (
                          <div className="h-10 w-10 rounded-full bg-[#ACDDF8] flex items-center justify-center">
                            <svg className="w-6 h-6 text-[#07406F]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
                            </svg>
                          </div>
                        )}
                        <div className="ml-3">
                          <div className="text-sm font-medium text-gray-900">{site.name}</div>
                          <a href={`https://${site.domain}`} target="_blank" rel="noopener noreferrer" className="text-xs text-[#07406F] hover:underline">
                            {site.domain}
                          </a>
                        </div>
                      </div>
                      <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusBadgeColor(site.status)}`}>
                        {site.status}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-xs text-gray-500">
                        {new Date(site.createdAt).toLocaleDateString('fr-FR')}
                      </div>
                      <div className="flex space-x-2">
                        <button 
                          onClick={() => openEditModal(site)}
                          className="text-[#07406F] hover:text-[#07406F]/80 p-2"
                          title="Voir"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                        </button>
                        <button 
                          onClick={() => openEditModal(site)}
                          className="text-blue-600 hover:text-blue-800 p-2"
                          title="Modifier"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button 
                          onClick={() => openDeleteModal(site)}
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

      {/* Create Site Modal */}
      <Modal isOpen={showModal} onClose={closeModal} title="Nouveau site web" maxWidth="xl">
        <form onSubmit={handleSubmit}>
          {formErrors && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {formErrors}
            </div>
          )}

          <div className="mb-4">
            <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
              Nom du site <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
              placeholder="Mon Site Web"
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="domain" className="block text-sm font-medium text-gray-700 mb-2">
              Domaine <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="domain"
              name="domain"
              value={formData.domain}
              onChange={handleInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
              placeholder="example.com"
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
              placeholder="Description du site..."
            />
          </div>

          {/* Logo Upload */}
          <ImageUpload
            label="Logo du site"
            currentImage={formData.logo}
            onImageSelect={(file, preview) => {
              setLogoFile(file);
              setFormData((prev) => ({ ...prev, logo: preview }));
            }}
          />

          {/* Favicon Upload */}
          <ImageUpload
            label="Favicon"
            currentImage={formData.favicon}
            onImageSelect={(file, preview) => {
              setFaviconFile(file);
              setFormData((prev) => ({ ...prev, favicon: preview }));
            }}
          />

          <div className="mb-6">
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
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
              <option value="maintenance">Maintenance</option>
            </select>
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

      {/* Edit Site Modal */}
      <Modal isOpen={showEditModal} onClose={closeEditModal} title="Modifier le site" maxWidth="xl">
        <form onSubmit={handleEditSubmit}>
          {formErrors && (
            <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {formErrors}
            </div>
          )}

          <div className="mb-4">
            <label htmlFor="edit-name" className="block text-sm font-medium text-gray-700 mb-2">
              Nom du site <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="edit-name"
              name="name"
              value={editFormData.name}
              onChange={handleEditInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="edit-domain" className="block text-sm font-medium text-gray-700 mb-2">
              Domaine <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              id="edit-domain"
              name="domain"
              value={editFormData.domain}
              onChange={handleEditInputChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
              required
            />
          </div>

          <div className="mb-4">
            <label htmlFor="edit-description" className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              id="edit-description"
              name="description"
              value={editFormData.description}
              onChange={handleEditInputChange}
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#07406F] focus:border-transparent"
            />
          </div>

          {/* Logo Upload */}
          <ImageUpload
            label="Logo du site"
            currentImage={editFormData.logo}
            onImageSelect={(file, preview) => {
              setEditLogoFile(file);
              setEditFormData((prev) => ({ ...prev, logo: preview }));
            }}
          />

          {/* Favicon Upload */}
          <ImageUpload
            label="Favicon"
            currentImage={editFormData.favicon}
            onImageSelect={(file, preview) => {
              setEditFaviconFile(file);
              setEditFormData((prev) => ({ ...prev, favicon: preview }));
            }}
          />

          <div className="mb-6">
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
              <option value="active">Actif</option>
              <option value="inactive">Inactif</option>
              <option value="maintenance">Maintenance</option>
            </select>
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
              Êtes-vous sûr de vouloir supprimer le site
            </p>
            <p className="text-center font-semibold text-gray-900 mb-2">
              {selectedSite?.name}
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

export default Sites;
