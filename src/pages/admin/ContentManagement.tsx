import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import PanelModal from '../../components/PanelModal';
import StatusText from '../../components/StatusText';
import PanelHeader from '../../components/PanelHeader';
import { adminAPI } from '../../services/api';

type TabType = 'blogs' | 'faqs';

interface BlogPost {
  _id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  author: string;
  publishedAt?: string;
  status: 'draft' | 'published';
  image?: string;
  createdAt: string;
}

interface FAQ {
  _id: string;
  question: string;
  answer: string;
  category: string;
  order: number;
  status: 'active' | 'inactive';
}

const ContentManagement: React.FC = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('blogs');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [modalType, setModalType] = useState<'add' | 'edit'>('add');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const handleLogout = () => {
    sessionStorage.removeItem('adminAuth');
    sessionStorage.removeItem('adminEmail');
    sessionStorage.removeItem('adminToken');
    navigate('/panel/login');
  };

  // State for blogs and FAQs
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>([]);

  const [faqs, setFaqs] = useState<FAQ[]>([]);

  // Fetch blogs from backend
  const fetchBlogs = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
      };
      const response: any = await adminAPI.blogs.getAll(params);
      if (response.success) {
        setBlogPosts(response.data || []);
        if (response.pagination) {
          setPagination(prev => ({
            ...prev,
            total: response.pagination.total,
            pages: response.pagination.pages,
          }));
        }
      }
    } catch (err: any) {
      console.error('Error fetching blogs:', err);
      setError(err.message || 'Failed to fetch blogs');
    } finally {
      setLoading(false);
    }
  };

  // Fetch FAQs from backend
  const fetchFAQs = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {
        page: pagination.page,
        limit: pagination.limit,
      };
      const response: any = await adminAPI.faqs.getAll(params);
      if (response.success) {
        setFaqs(response.data || []);
        if (response.pagination) {
          setPagination(prev => ({
            ...prev,
            total: response.pagination.total,
            pages: response.pagination.pages,
          }));
        }
      }
    } catch (err: any) {
      console.error('Error fetching FAQs:', err);
      setError(err.message || 'Failed to fetch FAQs');
    } finally {
      setLoading(false);
    }
  };

  // Fetch data on component mount and tab change
  useEffect(() => {
    // Reset to page 1 when switching tabs
    setPagination(prev => ({ ...prev, page: 1 }));
  }, [activeTab]);

  useEffect(() => {
    if (activeTab === 'blogs') {
      fetchBlogs();
    } else {
      fetchFAQs();
    }
  }, [activeTab, pagination.page]);

  const [formData, setFormData] = useState<any>({});

  const openAddModal = () => {
    setModalType('add');
    setEditingItem(null);
    setFormData(activeTab === 'blogs' ? { status: 'draft' } : { order: faqs.length + 1 });
    setShowModal(true);
  };

  const openEditModal = (item: any) => {
    setModalType('edit');
    setEditingItem(item);
    setFormData(item);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingItem(null);
    setFormData({});
  };

  const handleSave = async () => {
    try {
      if (modalType === 'add') {
        if (activeTab === 'blogs') {
          const response: any = await adminAPI.blogs.create(formData);
          if (response.success) {
            await fetchBlogs();
            alert('Blog created successfully!');
          }
        } else {
          const response: any = await adminAPI.faqs.create(formData);
          if (response.success) {
            await fetchFAQs();
            alert('FAQ created successfully!');
          }
        }
      } else {
        if (activeTab === 'blogs') {
          const response: any = await adminAPI.blogs.update(editingItem._id, formData);
          if (response.success) {
            await fetchBlogs();
            alert('Blog updated successfully!');
          }
        } else {
          const response: any = await adminAPI.faqs.update(editingItem._id, formData);
          if (response.success) {
            await fetchFAQs();
            alert('FAQ updated successfully!');
          }
        }
      }
      closeModal();
    } catch (err: any) {
      console.error('Error saving:', err);
      alert(err.message || 'Failed to save');
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    
    try {
      if (activeTab === 'blogs') {
        await adminAPI.blogs.delete(id);
        await fetchBlogs();
        alert('Blog deleted successfully!');
      } else {
        await adminAPI.faqs.delete(id);
        await fetchFAQs();
        alert('FAQ deleted successfully!');
      }
    } catch (err: any) {
      console.error('Error deleting:', err);
      alert(err.message || 'Failed to delete');
    }
  };


  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Content" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => setActiveTab('blogs')}
                className={`border-b-2 pb-1 ${activeTab === 'blogs' ? 'border-brand text-white' : 'border-transparent text-night-400 hover:text-white'}`}
              >
                Blog posts
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('faqs')}
                className={`border-b-2 pb-1 ${activeTab === 'faqs' ? 'border-brand text-white' : 'border-transparent text-night-400 hover:text-white'}`}
              >
                FAQs
              </button>
              <button
                type="button"
                onClick={() => (activeTab === 'blogs' ? navigate('/panel/blog/add') : openAddModal())}
                className="btn-accent ml-auto"
              >
                {activeTab === 'blogs' ? 'New post' : 'New FAQ'}
              </button>
            </div>

            {loading && <p className="py-16 text-center text-night-400">Loading…</p>}

            {error && !loading && <p role="alert" className="py-16 text-center text-red-300">{error}</p>}

            {!loading && !error && activeTab === 'blogs' && (
              <ul className="mt-4 divide-y divide-white/[0.06]">
                {blogPosts.length === 0 && <li className="py-16 text-center text-night-400">No posts yet.</li>}
                {blogPosts.map((blog) => (
                  <li key={blog._id} className="flex flex-wrap items-center gap-x-5 gap-y-1.5 py-4 sm:flex-nowrap">
                    <p className="min-w-[80%] flex-1 sm:min-w-0 truncate font-medium text-white">{blog.title}</p>
                    <StatusText status={blog.status} />
                    <button
                      type="button"
                      onClick={() => navigate(`/panel/blog/edit/${blog._id}`)}
                      className="text-sm text-brand hover:text-brand-200"
                    >
                      Edit
                    </button>
                    <button type="button" onClick={() => handleDelete(blog._id)} className="text-sm text-night-400 hover:text-red-300">
                      Delete
                    </button>
                  </li>
                ))}
              </ul>
            )}

            {!loading && !error && activeTab === 'faqs' && (
              <ul className="mt-4 divide-y divide-white/[0.06]">
                {faqs.length === 0 && <li className="py-16 text-center text-night-400">No FAQs yet.</li>}
                {[...faqs]
                  .sort((a, b) => a.category.localeCompare(b.category) || a.order - b.order)
                  .map((faq) => (
                    <li key={faq._id} className="flex flex-wrap items-center gap-x-5 gap-y-1.5 py-4 sm:flex-nowrap">
                      <div className="min-w-[80%] flex-1 sm:min-w-0">
                        <p className="truncate font-medium text-white">{faq.question}</p>
                        <p className="mt-0.5 text-sm text-night-400">{faq.category}</p>
                      </div>
                      <button type="button" onClick={() => openEditModal(faq)} className="text-sm text-brand hover:text-brand-200">
                        Edit
                      </button>
                      <button type="button" onClick={() => handleDelete(faq._id)} className="text-sm text-night-400 hover:text-red-300">
                        Delete
                      </button>
                    </li>
                  ))}
              </ul>
            )}
          </div>
        </main>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <PanelModal
          title={`${modalType === 'add' ? 'New' : 'Edit'} ${activeTab === 'blogs' ? 'post' : 'FAQ'}`}
          onClose={closeModal}
          actions={
            <button type="button" onClick={handleSave} className="btn-accent !px-5 !py-2">
              Save
            </button>
          }
        >
          {activeTab === 'blogs' ? (
            // Blog Post Form
            <>
              <div>
                <label className="field-label">Title</label>
                <input
                  type="text"
                  value={formData.title || ''}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="field"
                />
              </div>

              <div>
                <label className="field-label">Slug</label>
                <input
                  type="text"
                  value={formData.slug || ''}
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })}
                  className="field"
                />
              </div>

              <div>
                <label className="field-label">Category</label>
                <input
                  type="text"
                  value={formData.category || ''}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="field"
                />
              </div>

              <div>
                <label className="field-label">Excerpt</label>
                <textarea
                  value={formData.excerpt || ''}
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })}
                  rows={2}
                  className="field resize-none"
                />
              </div>

              <div>
                <label className="field-label">Content</label>
                <textarea
                  value={formData.content || ''}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  rows={6}
                  className="field resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="field-label">Author</label>
                  <input
                    type="text"
                    value={formData.author || 'Admin'}
                    onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                    className="field"
                  />
                </div>
                <div>
                  <label className="field-label">Published Date</label>
                  <input
                    type="date"
                    value={formData.publishedDate || new Date().toISOString().split('T')[0]}
                    onChange={(e) => setFormData({ ...formData, publishedDate: e.target.value })}
                    className="field"
                  />
                </div>
              </div>

              <div>
                <label className="field-label">Featured Image URL</label>
                <input
                  type="text"
                  value={formData.featuredImage || ''}
                  onChange={(e) => setFormData({ ...formData, featuredImage: e.target.value })}
                  className="field"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div>
                <label className="field-label">Status</label>
                <select
                  value={formData.status || 'draft'}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="field"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
            </>
          ) : (
            // FAQ Form
            <>
              <div>
                <label className="field-label">Category</label>
                <input
                  type="text"
                  value={formData.category || ''}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="field"
                />
              </div>

              <div>
                <label className="field-label">Question</label>
                <textarea
                  value={formData.question || ''}
                  onChange={(e) => setFormData({ ...formData, question: e.target.value })}
                  rows={2}
                  className="field resize-none"
                />
              </div>

              <div>
                <label className="field-label">Answer</label>
                <textarea
                  value={formData.answer || ''}
                  onChange={(e) => setFormData({ ...formData, answer: e.target.value })}
                  rows={6}
                  className="field resize-none"
                />
              </div>

              <div>
                <label className="field-label">Display Order</label>
                <input
                  type="number"
                  value={formData.order || 1}
                  onChange={(e) => setFormData({ ...formData, order: parseInt(e.target.value) })}
                  className="field"
                  min="1"
                />
              </div>
            </>
          )}
        </PanelModal>
      )}
    </div>
  );
};

export default ContentManagement;
