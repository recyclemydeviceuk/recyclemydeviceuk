import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Bold, Italic, List, Link as LinkIcon, Quote, Heading2, Heading3 } from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import PanelHeader from '../../components/PanelHeader';
import { adminAPI } from '../../services/api';

interface BlogFormData {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  heroImage: File | null;
  heroImageUrl?: string;
  category: string;
  tags: string[];
  author: string;
  status: 'draft' | 'published';
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
}

const EditBlogPost: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState<BlogFormData>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    heroImage: null,
    category: '',
    tags: [],
    author: 'Admin',
    status: 'draft',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
  });

  const [tagInput, setTagInput] = useState('');

  const categories = [
    'Recycling Tips',
    'Device Reviews',
    'Environmental Impact',
    'Industry News',
    'How-to Guides',
    'Company Updates',
  ];

  useEffect(() => {
    // Fetch blog post data from backend
    const fetchBlogPost = async () => {
      if (!id) {
        alert('Blog ID not found');
        navigate('/panel/content');
        return;
      }

      try {
        setLoading(true);
        const response: any = await adminAPI.blogs.getById(id);
        
        if (response.success && response.data) {
          const blog = response.data;
          setFormData({
            title: blog.title || '',
            slug: blog.slug || '',
            excerpt: blog.excerpt || '',
            content: blog.content || '',
            heroImage: null,
            heroImageUrl: blog.image || undefined,
            category: blog.category || '',
            tags: blog.tags || [],
            author: blog.author || 'Admin',
            status: blog.status || 'draft',
            metaTitle: blog.metaTitle || '',
            metaDescription: blog.metaDescription || '',
            metaKeywords: blog.metaKeywords || '',
          });
        } else {
          alert('Blog post not found');
          navigate('/panel/content');
        }
      } catch (error: any) {
        console.error('Error fetching blog:', error);
        alert(error.message || 'Failed to load blog post');
        navigate('/panel/content');
      } finally {
        setLoading(false);
      }
    };

    fetchBlogPost();
  }, [id]);

  const handleInputChange = (field: keyof BlogFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file && file.type.startsWith('image/')) {
      setFormData(prev => ({
        ...prev,
        heroImage: file,
        heroImageUrl: URL.createObjectURL(file),
      }));
    }
  };

  const removeImage = () => {
    if (formData.heroImageUrl && formData.heroImage) {
      URL.revokeObjectURL(formData.heroImageUrl);
    }
    setFormData(prev => ({
      ...prev,
      heroImage: null,
      heroImageUrl: undefined,
    }));
  };

  const addTag = () => {
    if (tagInput.trim() && !formData.tags.includes(tagInput.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, tagInput.trim()],
      }));
      setTagInput('');
    }
  };

  const removeTag = (tag: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(t => t !== tag),
    }));
  };

  const handleSave = async (status: 'draft' | 'published') => {
    if (!id) {
      alert('Blog ID not found');
      return;
    }

    // Validate required fields
    if (!formData.title.trim()) {
      alert('Please enter a blog title');
      return;
    }

    if (!formData.content.trim()) {
      alert('Please enter blog content');
      return;
    }

    if (!formData.category) {
      alert('Please select a category');
      return;
    }

    try {
      // Prepare blog data for API
      const blogData: any = {
        title: formData.title.trim(),
        slug: formData.slug || formData.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
        excerpt: formData.excerpt.trim(),
        content: formData.content.trim(),
        category: formData.category,
        author: formData.author || 'Admin',
        status: status,
        tags: formData.tags,
      };

      // Add image URL if available
      if (formData.heroImageUrl) {
        blogData.image = formData.heroImageUrl;
      }

      // Set published date if publishing for the first time
      if (status === 'published' && formData.status !== 'published') {
        blogData.publishedAt = new Date().toISOString();
      }

      const response: any = await adminAPI.blogs.update(id, blogData);
      
      if (response.success) {
        alert(`Blog post ${status === 'published' ? 'published' : 'updated'} successfully!`);
        navigate('/panel/content');
      } else {
        alert('Failed to update blog post');
      }
    } catch (error: any) {
      console.error('Error updating blog post:', error);
      alert(error.message || 'Failed to update blog post');
    }
  };

  const insertTextFormat = (format: string) => {
    const textarea = document.querySelector('textarea[name="content"]') as HTMLTextAreaElement;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = formData.content.substring(start, end);
    let newText = formData.content;

    switch (format) {
      case 'bold':
        newText = formData.content.substring(0, start) + `**${selectedText}**` + formData.content.substring(end);
        break;
      case 'italic':
        newText = formData.content.substring(0, start) + `*${selectedText}*` + formData.content.substring(end);
        break;
      case 'h1':
        newText = formData.content.substring(0, start) + `# ${selectedText}` + formData.content.substring(end);
        break;
      case 'h2':
        newText = formData.content.substring(0, start) + `## ${selectedText}` + formData.content.substring(end);
        break;
      case 'h3':
        newText = formData.content.substring(0, start) + `### ${selectedText}` + formData.content.substring(end);
        break;
      case 'link':
        newText = formData.content.substring(0, start) + `[${selectedText}](url)` + formData.content.substring(end);
        break;
      case 'quote':
        newText = formData.content.substring(0, start) + `> ${selectedText}` + formData.content.substring(end);
        break;
      case 'code':
        newText = formData.content.substring(0, start) + `\`${selectedText}\`` + formData.content.substring(end);
        break;
      case 'list':
        newText = formData.content.substring(0, start) + `- ${selectedText}` + formData.content.substring(end);
        break;
    }

    setFormData(prev => ({ ...prev, content: newText }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-night-950 flex">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-night-400">Loading…</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Edit post" backTo="/panel/content">
          <span className="hidden text-sm capitalize text-night-400 sm:inline">{formData.status}</span>
          <button type="button" onClick={() => handleSave('draft')} className="btn-outline !px-5 !py-2">
            Save draft
          </button>
          <button type="button" onClick={() => handleSave('published')} className="btn-accent !px-5 !py-2">
            Publish
          </button>
        </PanelHeader>

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-3xl">
            <div className="space-y-7">
              <div>
                <label htmlFor="title" className="field-label">Title</label>
                <input id="title" type="text" value={formData.title} onChange={(e) => handleInputChange('title', e.target.value)} className="field" />
              </div>
              <div>
                <label htmlFor="content" className="field-label">Post</label>
                <div className="mb-2 flex gap-1">
                  {[
                    { format: 'bold', label: 'Bold', Icon: Bold },
                    { format: 'italic', label: 'Italic', Icon: Italic },
                    { format: 'h2', label: 'Heading', Icon: Heading2 },
                    { format: 'h3', label: 'Small heading', Icon: Heading3 },
                    { format: 'list', label: 'List', Icon: List },
                    { format: 'link', label: 'Link', Icon: LinkIcon },
                    { format: 'quote', label: 'Quote', Icon: Quote },
                  ].map(({ format, label, Icon }) => (
                    <button
                      key={format}
                      type="button"
                      onClick={() => insertTextFormat(format)}
                      aria-label={label}
                      title={label}
                      className="rounded-lg p-2 text-night-400 hover:bg-white/[0.06] hover:text-white"
                    >
                      <Icon className="h-4 w-4" />
                    </button>
                  ))}
                </div>
                <textarea
                  id="content" name="content"
                  value={formData.content}
                  onChange={(e) => handleInputChange('content', e.target.value)}
                  rows={18}
                  className="field resize-none"
                />
              </div>
              <div>
                <label htmlFor="excerpt" className="field-label">Short summary</label>
                <textarea
                  id="excerpt"
                  value={formData.excerpt}
                  onChange={(e) => handleInputChange('excerpt', e.target.value)}
                  rows={2}
                  className="field resize-none"
                />
              </div>

              <div>
                <p className="field-label">Image</p>
                <div className="flex items-center gap-5">
                  {formData.heroImageUrl && <img src={formData.heroImageUrl} alt="" className="h-20 w-32 rounded-lg object-cover" />}
                  <label className="cursor-pointer text-sm text-brand hover:text-brand-200">
                    {formData.heroImageUrl ? 'Change' : 'Upload image'}
                    <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e.target.files)} className="sr-only" />
                  </label>
                  {formData.heroImageUrl && (
                    <button type="button" onClick={removeImage} className="text-sm text-night-400 hover:text-red-300">
                      Remove
                    </button>
                  )}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="category" className="field-label">Category</label>
                  <select
                    id="category"
                    value={formData.category}
                    onChange={(e) => handleInputChange('category', e.target.value)}
                    className="field"
                  >
                    <option value="">Choose a category</option>
                    {categories.map((cat) => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="author" className="field-label">Author</label>
                  <input id="author" type="text" value={formData.author} onChange={(e) => handleInputChange('author', e.target.value)} className="field" />
                </div>
              </div>

              {/* Rarely needed, so closed by default */}
              <details className="border-t border-white/[0.06] pt-5">
                <summary className="cursor-pointer text-night-300 hover:text-white">More options</summary>
                <div className="mt-6 space-y-7">
                  <div>
                    <label htmlFor="slug" className="field-label">Web address</label>
                    <input id="slug" type="text" value={formData.slug} onChange={(e) => handleInputChange('slug', e.target.value)} className="field" />
                  </div>
                  <div>
                    <label htmlFor="metaTitle" className="field-label">Google title</label>
                    <input id="metaTitle" type="text" value={formData.metaTitle} onChange={(e) => handleInputChange('metaTitle', e.target.value)} className="field" />
                  </div>
                  <div>
                    <label htmlFor="metaDescription" className="field-label">Google description</label>
                    <textarea
                      id="metaDescription"
                      value={formData.metaDescription}
                      onChange={(e) => handleInputChange('metaDescription', e.target.value)}
                      rows={2}
                      className="field resize-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="metaKeywords" className="field-label">Keywords, separated by commas</label>
                    <input id="metaKeywords" type="text" value={formData.metaKeywords} onChange={(e) => handleInputChange('metaKeywords', e.target.value)} className="field" />
                  </div>
                  <div>
                    <label htmlFor="tag" className="field-label">Tags</label>
                    <div className="flex gap-3">
                      <input
                        id="tag"
                        type="text"
                        value={tagInput}
                        onChange={(e) => setTagInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            addTag();
                          }
                        }}
                        className="field flex-1"
                      />
                      <button type="button" onClick={addTag} className="btn-outline">Add</button>
                    </div>
                    {formData.tags.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-sm text-night-200">
                        {formData.tags.map((tag) => (
                          <button key={tag} type="button" onClick={() => removeTag(tag)} aria-label={`Remove tag ${tag}`} className="hover:text-red-300">
                            {tag} ×
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </details>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default EditBlogPost;
