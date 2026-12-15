import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import PanelModal from '../../components/PanelModal';
import PanelHeader from '../../components/PanelHeader';
import { adminAPI } from '../../services/api';

type TabType = 'orderStatuses' | 'paymentStatuses' | 'brands' | 'conditions' | 'storageOptions' | 'networkOptions' | 'categories' | 'blogCategories' | 'faqCategories';

interface OrderStatus {
  id: string;
  name: string;
  color: string;
  description: string;
}

interface PaymentStatus {
  id: string;
  name: string;
  color: string;
  description: string;
}

interface Brand {
  id: string;
  name: string;
  logo?: string;
}

interface Condition {
  id: string;
  name: string;
  description: string;
}

interface BlogCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
}

interface FAQCategory {
  id: string;
  name: string;
  description: string;
}

interface StorageOption {
  id: string;
  name: string;
  category: string;
}

interface NetworkOption {
  id: string;
  name: string;
  category: string;
}

interface DeviceCategory {
  id: string;
  value: string;
  label: string;
}

const UtilitiesManagement: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('brands');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [modalType, setModalType] = useState<'add' | 'edit'>('add');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminEmail');
    navigate('/panel/login');
  };

  // Backend data
  const [orderStatuses, setOrderStatuses] = useState<OrderStatus[]>([]);

  const [paymentStatuses, setPaymentStatuses] = useState<PaymentStatus[]>([]);

  const [brands, setBrands] = useState<Brand[]>([]);
  const [conditions, setConditions] = useState<Condition[]>([]);
  const [storageOptions, setStorageOptions] = useState<StorageOption[]>([]);
  const [networkOptions, setNetworkOptions] = useState<NetworkOption[]>([]);
  const [categories, setCategories] = useState<DeviceCategory[]>([]);

  const [blogCategories, setBlogCategories] = useState<BlogCategory[]>([
    { id: '1', name: 'Recycling Tips', slug: 'recycling-tips', description: 'Tips and guides for recycling electronics' },
    { id: '2', name: 'Device Reviews', slug: 'device-reviews', description: 'Reviews and comparisons of mobile devices' },
    { id: '3', name: 'Sustainability', slug: 'sustainability', description: 'Environmental impact and sustainability news' },
    { id: '4', name: 'Tech News', slug: 'tech-news', description: 'Latest technology news and updates' },
    { id: '5', name: 'How-To Guides', slug: 'how-to-guides', description: 'Step-by-step guides and tutorials' },
  ]);

  const [faqCategories, setFaqCategories] = useState<FAQCategory[]>([
    { id: '1', name: 'Getting Started', description: 'Basic information about using our service' },
    { id: '2', name: 'Device Condition', description: 'Questions about device condition and grading' },
    { id: '3', name: 'Selling Process', description: 'How to sell and ship your device' },
    { id: '4', name: 'Payment', description: 'Payment methods and timing' },
    { id: '5', name: 'Security & Data', description: 'Data privacy and security questions' },
    { id: '6', name: 'Problems & Returns', description: 'Troubleshooting and returns' },
  ]);

  const [formData, setFormData] = useState<any>({});
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [shouldDeleteLogo, setShouldDeleteLogo] = useState<boolean>(false);

  // Fetch utilities data from backend
  useEffect(() => {
    fetchUtilitiesData();
  }, []);

  const fetchUtilitiesData = async () => {
    try {
      setLoading(true);
      const [brandsRes, orderStatusRes, paymentStatusRes, categoriesRes, storageRes, networkRes, conditionsRes, blogCategoriesRes, faqCategoriesRes]: any[] = await Promise.all([
        adminAPI.utilities.getBrands(),
        adminAPI.utilities.getOrderStatuses().catch(() => ({ data: [] })),
        adminAPI.utilities.getPaymentStatuses().catch(() => ({ data: [] })),
        adminAPI.utilities.getCategories(),
        adminAPI.utilities.getStorageOptions(),
        adminAPI.utilities.getNetworkOptions().catch(() => ({ data: [] })),
        adminAPI.utilities.getConditions(),
        adminAPI.utilities.getBlogCategories(),
        adminAPI.utilities.getFAQCategories(),
      ]);

      // Set brands
      setBrands((brandsRes.data || []).map((b: any) => ({ id: b._id, name: b.name, logo: b.logo })));

      // Set order statuses
      setOrderStatuses((orderStatusRes.data || []).map((s: any) => ({
        id: s._id || s.id,
        name: s.name || s.label,
        color: s.color || '#1b981b',
        description: s.description || '',
      })));

      // Set payment statuses
      setPaymentStatuses((paymentStatusRes.data || []).map((s: any) => ({
        id: s._id || s.id,
        name: s.name || s.label,
        color: s.color || '#1b981b',
        description: s.description || '',
      })));

      // Set device categories from database
      setCategories((categoriesRes.data || []).map((c: any) => ({
        id: c._id,
        value: c.value,
        label: c.label,
      })));

      // Set storage options from database
      setStorageOptions((storageRes.data || []).map((s: any) => ({
        id: s._id,
        name: s.name,
        category: s.category,
        description: s.description,
      })));

      // Set network options from database
      setNetworkOptions((networkRes.data || []).map((n: any) => ({
        id: n._id,
        name: n.name,
        category: n.category,
      })));

      // Set conditions from database
      setConditions((conditionsRes.data || []).map((c: any) => ({
        id: c._id,
        name: c.name,
        description: c.description,
      })));

      // Set blog categories from database
      setBlogCategories((blogCategoriesRes.data || []).map((c: any) => ({
        id: c._id,
        name: c.name,
        slug: c.slug,
        description: c.description,
      })));

      // Set FAQ categories from database
      setFaqCategories((faqCategoriesRes.data || []).map((c: any) => ({
        id: c._id,
        name: c.name,
        description: c.description,
      })));
    } catch (err: any) {
      console.error('Error fetching utilities:', err);
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setModalType('add');
    setEditingItem(null);
    setFormData({});
    setLogoFile(null);
    setLogoPreview('');
    setShouldDeleteLogo(false);
    setShowModal(true);
  };

  const openEditModal = (item: any) => {
    setModalType('edit');
    setEditingItem(item);
    setFormData(item);
    setLogoFile(null);
    setLogoPreview(item.logo || '');
    setShouldDeleteLogo(false);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData({});
    setLogoFile(null);
    setLogoPreview('');
    setShouldDeleteLogo(false);
  };

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }
      // Validate file size (5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('File size must be less than 5MB');
        return;
      }
      setLogoFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      setSubmitting(true);
      let response: any;

      // Validate required fields
      if (!formData.name && !formData.label) {
        alert('Name or Label is required');
        return;
      }

      // Call appropriate backend API based on tab and mode
      if (modalType === 'add') {
        switch (activeTab) {
          case 'brands':
            const brandFormData = new FormData();
            brandFormData.append('name', formData.name);
            if (logoFile) {
              brandFormData.append('logo', logoFile);
            }
            response = await adminAPI.utilities.createBrand(brandFormData);
            setBrands([...brands, { id: response.data._id, name: response.data.name, logo: response.data.logo }]);
            break;
          case 'orderStatuses':
            response = await adminAPI.utilities.createOrderStatus(formData);
            setOrderStatuses([...orderStatuses, { id: response.data._id, name: response.data.name, color: response.data.color, description: response.data.description }]);
            break;
          case 'paymentStatuses':
            response = await adminAPI.utilities.createPaymentStatus(formData);
            setPaymentStatuses([...paymentStatuses, { id: response.data._id, name: response.data.name, color: response.data.color, description: response.data.description }]);
            break;
          case 'conditions':
            response = await adminAPI.utilities.createCondition(formData);
            setConditions([...conditions, { id: response.data._id, name: response.data.name, description: response.data.description }]);
            break;
          case 'storageOptions':
            response = await adminAPI.utilities.createStorageOption(formData);
            setStorageOptions([...storageOptions, { id: response.data._id, name: response.data.name, category: response.data.category }]);
            break;
          case 'networkOptions':
            response = await adminAPI.utilities.createNetworkOption(formData);
            setNetworkOptions([...networkOptions, { id: response.data._id, name: response.data.name, category: response.data.category }]);
            break;
          case 'categories':
            response = await adminAPI.utilities.createCategory(formData);
            setCategories([...categories, { id: response.data._id, value: response.data.value, label: response.data.label }]);
            break;
          case 'blogCategories':
            response = await adminAPI.utilities.createBlogCategory(formData);
            setBlogCategories([...blogCategories, { id: response.data._id, name: response.data.name, slug: response.data.slug, description: response.data.description }]);
            break;
          case 'faqCategories':
            response = await adminAPI.utilities.createFAQCategory(formData);
            setFaqCategories([...faqCategories, { id: response.data._id, name: response.data.name, description: response.data.description }]);
            break;
        }
      } else {
        // Update existing item
        const id = editingItem.id;
        switch (activeTab) {
          case 'brands':
            if (!formData.name || formData.name.trim() === '') {
              alert('Brand name is required');
              return;
            }
            const brandUpdateFormData = new FormData();
            brandUpdateFormData.append('name', formData.name.trim());
            if (logoFile) {
              brandUpdateFormData.append('logo', logoFile);
            }
            if (shouldDeleteLogo) {
              brandUpdateFormData.append('deleteLogo', 'true');
            }
            console.log('Updating brand with name:', formData.name, 'Delete logo:', shouldDeleteLogo);
            response = await adminAPI.utilities.updateBrand(id, brandUpdateFormData);
            setBrands(brands.map(item => item.id === id ? { id, name: response.data.name, logo: response.data.logo } : item));
            break;
          case 'orderStatuses':
            response = await adminAPI.utilities.updateOrderStatus(id, formData);
            setOrderStatuses(orderStatuses.map(item => item.id === id ? { id, name: response.data.name, color: response.data.color, description: response.data.description } : item));
            break;
          case 'paymentStatuses':
            response = await adminAPI.utilities.updatePaymentStatus(id, formData);
            setPaymentStatuses(paymentStatuses.map(item => item.id === id ? { id, name: response.data.name, color: response.data.color, description: response.data.description } : item));
            break;
          case 'conditions':
            response = await adminAPI.utilities.updateCondition(id, formData);
            setConditions(conditions.map(item => item.id === id ? { id, name: response.data.name, description: response.data.description } : item));
            break;
          case 'storageOptions':
            response = await adminAPI.utilities.updateStorageOption(id, formData);
            setStorageOptions(storageOptions.map(item => item.id === id ? { id, name: response.data.name, category: response.data.category } : item));
            break;
          case 'networkOptions':
            response = await adminAPI.utilities.updateNetworkOption(id, formData);
            setNetworkOptions(networkOptions.map(item => item.id === id ? { id, name: response.data.name, category: response.data.category } : item));
            break;
          case 'categories':
            response = await adminAPI.utilities.updateCategory(id, formData);
            setCategories(categories.map(item => item.id === id ? { id, value: response.data.value, label: response.data.label } : item));
            break;
          case 'blogCategories':
            response = await adminAPI.utilities.updateBlogCategory(id, formData);
            setBlogCategories(blogCategories.map(item => item.id === id ? { id, name: response.data.name, slug: response.data.slug, description: response.data.description } : item));
            break;
          case 'faqCategories':
            response = await adminAPI.utilities.updateFAQCategory(id, formData);
            setFaqCategories(faqCategories.map(item => item.id === id ? { id, name: response.data.name, description: response.data.description } : item));
            break;
        }
      }
      
      // Show success message
      alert(`${modalType === 'add' ? 'Created' : 'Updated'} successfully!`);
      closeModal();
    } catch (err: any) {
      console.error('Error saving:', err);
      const errorMsg = err.response?.data?.message || err.message || 'Failed to save. Please try again.';
      alert(errorMsg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      // Call backend API to delete
      switch (activeTab) {
        case 'brands':
          await adminAPI.utilities.deleteBrand(id);
          setBrands(brands.filter(item => item.id !== id));
          break;
        case 'orderStatuses':
          await adminAPI.utilities.deleteOrderStatus(id);
          setOrderStatuses(orderStatuses.filter(item => item.id !== id));
          break;
        case 'paymentStatuses':
          await adminAPI.utilities.deletePaymentStatus(id);
          setPaymentStatuses(paymentStatuses.filter(item => item.id !== id));
          break;
        case 'conditions':
          await adminAPI.utilities.deleteCondition(id);
          setConditions(conditions.filter(item => item.id !== id));
          break;
        case 'storageOptions':
          await adminAPI.utilities.deleteStorageOption(id);
          setStorageOptions(storageOptions.filter(item => item.id !== id));
          break;
        case 'networkOptions':
          await adminAPI.utilities.deleteNetworkOption(id);
          setNetworkOptions(networkOptions.filter(item => item.id !== id));
          break;
        case 'categories':
          await adminAPI.utilities.deleteCategory(id);
          setCategories(categories.filter(item => item.id !== id));
          break;
        case 'blogCategories':
          await adminAPI.utilities.deleteBlogCategory(id);
          setBlogCategories(blogCategories.filter(item => item.id !== id));
          break;
        case 'faqCategories':
          await adminAPI.utilities.deleteFAQCategory(id);
          setFaqCategories(faqCategories.filter(item => item.id !== id));
          break;
      }
    } catch (err: any) {
      console.error('Error deleting:', err);
      alert(err.response?.data?.message || 'Failed to delete');
    }
  };

  const getCurrentData = () => {
    switch (activeTab) {
      case 'orderStatuses': return orderStatuses;
      case 'paymentStatuses': return paymentStatuses;
      case 'brands': return brands;
      case 'conditions': return conditions;
      case 'storageOptions': return storageOptions;
      case 'networkOptions': return networkOptions;
      case 'categories': return categories;
      case 'blogCategories': return blogCategories;
      case 'faqCategories': return faqCategories;
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'orderStatuses': return 'Order Statuses';
      case 'paymentStatuses': return 'Payment Statuses';
      case 'brands': return 'Brands';
      case 'conditions': return 'Device Conditions';
      case 'storageOptions': return 'Storage Options';
      case 'networkOptions': return 'Network Options';
      case 'categories': return 'Device Categories';
      case 'blogCategories': return 'Blog Categories';
      case 'faqCategories': return 'FAQ Categories';
    }
  };

  const tabs = [
    { id: 'orderStatuses' as TabType, label: 'Order Statuses', color: 'blue' },
    { id: 'paymentStatuses' as TabType, label: 'Payment Statuses', color: 'green' },
    { id: 'brands' as TabType, label: 'Brands', color: 'purple' },
    { id: 'conditions' as TabType, label: 'Device Conditions', color: 'orange' },
    { id: 'storageOptions' as TabType, label: 'Storage Options', color: 'teal' },
    { id: 'networkOptions' as TabType, label: 'Network Options', color: 'yellow' },
    { id: 'categories' as TabType, label: 'Device Categories', color: 'cyan' },
    { id: 'blogCategories' as TabType, label: 'Blog Categories', color: 'pink' },
    { id: 'faqCategories' as TabType, label: 'FAQ Categories', color: 'indigo' },
  ];

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Utilities" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-3xl">
            {loading ? (
              <p className="py-16 text-center text-night-400">Loading…</p>
            ) : (
              <>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <select
                    value={activeTab}
                    aria-label="List to edit"
                    onChange={(e) => setActiveTab(e.target.value as typeof activeTab)}
                    className="field sm:w-64"
                  >
                    {tabs.map((tab) => (
                      <option key={tab.id} value={tab.id}>{tab.label}</option>
                    ))}
                  </select>
                  <button type="button" onClick={openAddModal} className="btn-accent sm:ml-auto">
                    Add
                  </button>
                </div>

                <ul className="mt-4 divide-y divide-white/[0.06]">
                  {getCurrentData().length === 0 && <li className="py-16 text-center text-night-400">Nothing here yet.</li>}
                  {getCurrentData().map((item: any) => (
                    <li key={item.id} className="flex flex-wrap items-center gap-x-4 gap-y-1.5 py-4 sm:flex-nowrap">
                      {item.color && (
                        <span aria-hidden="true" className="h-3 w-3 flex-shrink-0 rounded-full" style={{ backgroundColor: item.color }} />
                      )}
                      {activeTab === 'brands' && item.logo && (
                        <img src={item.logo} alt="" className="h-8 w-8 flex-shrink-0 rounded bg-white object-contain p-1" />
                      )}
                      <p className="min-w-[80%] flex-1 sm:min-w-0 truncate font-medium text-white">
                        {item.name || item.label || item.value}
                        {item.category && <span className="ml-3 font-normal capitalize text-night-400">{item.category}</span>}
                      </p>
                      <button type="button" onClick={() => openEditModal(item)} className="text-sm text-brand hover:text-brand-200">
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(item.id)} className="text-sm text-night-400 hover:text-red-300">
                        Delete
                      </button>
                    </li>
                  ))}
                </ul>
              </>
            )}
          </div>
        </main>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <PanelModal
          title={`${modalType === 'add' ? 'Add' : 'Edit'} ${getTabTitle().toLowerCase().replace(/ies$/, 'y').replace(/ses$/, 's').replace(/([^su])s$/, '$1')}`}
          onClose={closeModal}
          actions={
            <button type="button" onClick={handleSave} disabled={submitting} className="btn-accent !px-5 !py-2">
              {submitting ? 'Saving…' : 'Save'}
            </button>
          }
        >
          {/* Name Field */}
          <div>
            <label className="field-label">Name</label>
            <input
              type="text"
              value={formData.name || ''}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="field"
            />
          </div>

          {/* Color Field (for statuses) */}
          {(activeTab === 'orderStatuses' || activeTab === 'paymentStatuses') && (
            <div>
              <label className="field-label">Color</label>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={formData.color || '#1b981b'}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="w-16 h-12 rounded-lg cursor-pointer border border-white/[0.08]"
                />
                <input
                  type="text"
                  value={formData.color || ''}
                  onChange={(e) => setFormData({ ...formData, color: e.target.value })}
                  className="field flex-1"
                  placeholder="#1b981b"
                />
              </div>
            </div>
          )}

          {/* Category Field (for storage options only) */}
          {activeTab === 'storageOptions' && (
            <div>
              <label className="field-label">Category</label>
              <select
                value={formData.category || ''}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="field"
              >
                <option value="">Select category</option>
                <option value="smartphone">Smartphone</option>
                <option value="tablet">Tablet</option>
                <option value="laptop">Laptop</option>
                <option value="smartwatch">Smartwatch</option>
                <option value="console">Console</option>
                <option value="other">Other</option>
                <option value="default">Default</option>
              </select>
            </div>
          )}

          {/* Value and Label Fields (for device categories) */}
          {activeTab === 'categories' && (
            <>
              <div>
                <label className="field-label">Label</label>
                <input
                  type="text"
                  value={formData.label || ''}
                  onChange={(e) => setFormData({ ...formData, label: e.target.value, value: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                  className="field"
                />
              </div>
              <div>
                <label className="field-label">Value</label>
                <input
                  type="text"
                  value={formData.value || ''}
                  onChange={(e) => setFormData({ ...formData, value: e.target.value })}
                  className="field"
                />
              </div>
            </>
          )}

          {/* Logo Upload Field (for brands) */}
          {activeTab === 'brands' && (
            <div>
              <p className="field-label">Logo</p>
              <div className="flex items-center gap-5">
                {logoPreview && <img src={logoPreview} alt="Logo preview" className="h-14 w-14 rounded bg-white object-contain p-1.5" />}
                <label className="cursor-pointer text-sm text-brand hover:text-brand-200">
                  {logoPreview ? 'Change' : 'Upload logo'}
                  <input type="file" accept="image/*" onChange={handleLogoChange} className="sr-only" />
                </label>
                {logoPreview && (
                  <button
                    type="button"
                    onClick={() => {
                      setLogoFile(null);
                      setLogoPreview('');
                      setShouldDeleteLogo(true);
                    }}
                    className="text-sm text-night-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Slug Field (for blog categories) */}
          {activeTab === 'blogCategories' && (
            <div>
              <label className="field-label">Slug</label>
              <input
                type="text"
                value={formData.slug || ''}
                onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                className="field"
              />
            </div>
          )}

          {/* Description Field */}
          {(activeTab === 'orderStatuses' || activeTab === 'paymentStatuses' || activeTab === 'conditions' || activeTab === 'storageOptions' || activeTab === 'blogCategories' || activeTab === 'faqCategories') && (
            <div>
              <label className="field-label">Description</label>
              <textarea
                value={formData.description || ''}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                rows={3}
                className="field resize-none"
              />
            </div>
          )}
        </PanelModal>
      )}
    </div>
  );
};

export default UtilitiesManagement;
