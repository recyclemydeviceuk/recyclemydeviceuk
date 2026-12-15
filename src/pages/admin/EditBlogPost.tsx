import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  ArrowLeft, 
  Save, 
  Eye, 
  Upload, 
  X,
  Bold,
  Italic,
  List,
  Link as LinkIcon,
  Code,
  Quote,
  Heading1,
  Heading2,
  Heading3,
  FileText,
  Tag,
  Globe,
  Search,
  Loader
} from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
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
  const [activeTab, setActiveTab] = useState<'content' | 'seo'>('content');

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
            <Loader className="w-12 h-12 text-brand animate-spin mx-auto mb-4" />
            <p className="text-night-300 font-semibold">Loading blog post...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-night-950/75 backdrop-blur-xl">
          <div className="px-8 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigate('/panel/content')}
                  className="p-2 hover:bg-white/[0.07] rounded-xl transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-night-300" />
                </button>
                <div>
                  <h1 className="text-2xl font-bold text-white">Edit Blog Post</h1>
                  <p className="text-sm text-night-300 mt-1">Update and manage your blog content</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className={`px-4 py-2 rounded-lg text-sm font-bold ${
                  formData.status === 'published' 
                    ? 'bg-brand/15 text-brand border border-brand/25' 
                    : 'bg-yellow-500/15 text-yellow-300 border border-yellow-500/25'
                }`}>
                  {formData.status === 'published' ? '● Published' : '● Draft'}
                </span>
                <button
                  onClick={() => handleSave('draft')}
                  className="flex items-center gap-2 px-5 py-2.5 bg-white/[0.05] hover:bg-white/10 text-night-200 rounded-xl transition-all duration-200 font-semibold border border-white/[0.08]"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Draft</span>
                </button>
                <button
                  className="flex items-center gap-2 px-5 py-2.5 bg-blue-500/15 hover:bg-blue-500/20 text-blue-300 rounded-xl transition-all duration-200 font-semibold border border-blue-400/25"
                >
                  <Eye className="w-4 h-4" />
                  <span>Preview</span>
                </button>
                <button
                  onClick={() => handleSave('published')}
                  className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-brand to-brand-400 hover:shadow-lg text-night-950 rounded-xl transition-all duration-200 font-semibold"
                >
                  <FileText className="w-4 h-4" />
                  <span>Update & Publish</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            {/* Tab Navigation */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => setActiveTab('content')}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'content'
                    ? 'bg-night-900 text-brand shadow-lg border border-brand'
                    : 'bg-night-900 text-night-300 hover:bg-white/[0.04] border border-white/[0.08]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4" />
                  <span>Content</span>
                </div>
              </button>
              <button
                onClick={() => setActiveTab('seo')}
                className={`px-6 py-3 rounded-xl font-semibold transition-all ${
                  activeTab === 'seo'
                    ? 'bg-night-900 text-brand shadow-lg border border-brand'
                    : 'bg-night-900 text-night-300 hover:bg-white/[0.04] border border-white/[0.08]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4" />
                  <span>SEO & Meta</span>
                </div>
              </button>
            </div>

            {activeTab === 'content' && (
              <div className="space-y-6">
                {/* Title */}
                <div className="bg-night-900 rounded-2xl border border-white/[0.08] p-6 shadow-lg">
                  <label className="block text-sm font-bold text-night-200 mb-3">
                    Blog Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="Enter your blog post title..."
                    className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all text-lg font-semibold"
                  />
                </div>

                {/* Slug */}
                <div className="bg-night-900 rounded-2xl border border-white/[0.08] p-6 shadow-lg">
                  <label className="block text-sm font-bold text-night-200 mb-3">
                    URL Slug
                  </label>
                  <div className="flex items-center gap-2">
                    <span className="text-sm text-night-400">your-site.com/blog/</span>
                    <input
                      type="text"
                      value={formData.slug}
                      onChange={(e) => handleInputChange('slug', e.target.value)}
                      placeholder="blog-post-slug"
                      className="flex-1 px-4 py-2 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all"
                    />
                  </div>
                </div>

                {/* Hero Image */}
                <div className="bg-night-900 rounded-2xl border border-white/[0.08] p-6 shadow-lg">
                  <div className="flex items-center justify-between mb-4">
                    <label className="text-sm font-bold text-night-200">
                      Hero Image
                    </label>
                    {formData.heroImageUrl && (
                      <button
                        onClick={removeImage}
                        className="text-red-400 hover:text-red-200 text-sm font-semibold flex items-center gap-1"
                      >
                        <X className="w-4 h-4" />
                        Remove
                      </button>
                    )}
                  </div>

                  {formData.heroImageUrl ? (
                    <div className="relative rounded-xl overflow-hidden border border-white/[0.08]">
                      <img
                        src={formData.heroImageUrl}
                        alt="Hero"
                        className="w-full h-64 object-cover"
                      />
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleImageUpload(e.target.files)}
                          className="hidden"
                          id="hero-image"
                        />
                        <label
                          htmlFor="hero-image"
                          className="cursor-pointer inline-flex items-center gap-2 px-4 py-2 bg-night-900 text-night-200 rounded-lg hover:bg-white/[0.04] transition-colors font-semibold text-sm"
                        >
                          <Upload className="w-4 h-4" />
                          Change Image
                        </label>
                      </div>
                    </div>
                  ) : (
                    <div className="border border-dashed border-white/[0.12] rounded-xl p-8 text-center hover:border-brand/70 transition-all">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={(e) => handleImageUpload(e.target.files)}
                        className="hidden"
                        id="hero-image"
                      />
                      <label
                        htmlFor="hero-image"
                        className="cursor-pointer flex flex-col items-center"
                      >
                        <div className="w-16 h-16 bg-white/[0.05] rounded-full flex items-center justify-center mb-4">
                          <Upload className="w-8 h-8 text-night-500" />
                        </div>
                        <p className="text-sm font-semibold text-night-200 mb-1">
                          Upload Hero Image
                        </p>
                        <p className="text-xs text-night-400">
                          PNG, JPG up to 5MB
                        </p>
                      </label>
                    </div>
                  )}
                </div>

                {/* Excerpt */}
                <div className="bg-night-900 rounded-2xl border border-white/[0.08] p-6 shadow-lg">
                  <label className="block text-sm font-bold text-night-200 mb-3">
                    Excerpt
                  </label>
                  <textarea
                    value={formData.excerpt}
                    onChange={(e) => handleInputChange('excerpt', e.target.value)}
                    placeholder="Write a brief excerpt for your blog post..."
                    rows={3}
                    className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all resize-none"
                  />
                  <p className="text-xs text-night-400 mt-2">
                    {formData.excerpt.length}/160 characters
                  </p>
                </div>

                {/* Content Editor */}
                <div className="bg-night-900 rounded-2xl border border-white/[0.08] p-6 shadow-lg">
                  <label className="block text-sm font-bold text-night-200 mb-3">
                    Blog Content *
                  </label>

                  {/* Formatting Toolbar */}
                  <div className="flex flex-wrap gap-2 mb-4 p-3 bg-white/[0.03] rounded-xl border border-white/[0.08]">
                    <button
                      onClick={() => insertTextFormat('bold')}
                      className="p-2 hover:bg-white/[0.06] rounded-lg transition-colors border border-white/[0.08]"
                      title="Bold"
                    >
                      <Bold className="w-4 h-4 text-night-200" />
                    </button>
                    <button
                      onClick={() => insertTextFormat('italic')}
                      className="p-2 hover:bg-white/[0.06] rounded-lg transition-colors border border-white/[0.08]"
                      title="Italic"
                    >
                      <Italic className="w-4 h-4 text-night-200" />
                    </button>
                    <button
                      onClick={() => insertTextFormat('h1')}
                      className="p-2 hover:bg-white/[0.06] rounded-lg transition-colors border border-white/[0.08]"
                      title="Heading 1"
                    >
                      <Heading1 className="w-4 h-4 text-night-200" />
                    </button>
                    <button
                      onClick={() => insertTextFormat('h2')}
                      className="p-2 hover:bg-white/[0.06] rounded-lg transition-colors border border-white/[0.08]"
                      title="Heading 2"
                    >
                      <Heading2 className="w-4 h-4 text-night-200" />
                    </button>
                    <button
                      onClick={() => insertTextFormat('h3')}
                      className="p-2 hover:bg-white/[0.06] rounded-lg transition-colors border border-white/[0.08]"
                      title="Heading 3"
                    >
                      <Heading3 className="w-4 h-4 text-night-200" />
                    </button>
                    <div className="w-px bg-white/[0.12] mx-1"></div>
                    <button
                      onClick={() => insertTextFormat('link')}
                      className="p-2 hover:bg-white/[0.06] rounded-lg transition-colors border border-white/[0.08]"
                      title="Link"
                    >
                      <LinkIcon className="w-4 h-4 text-night-200" />
                    </button>
                    <button
                      onClick={() => insertTextFormat('quote')}
                      className="p-2 hover:bg-white/[0.06] rounded-lg transition-colors border border-white/[0.08]"
                      title="Quote"
                    >
                      <Quote className="w-4 h-4 text-night-200" />
                    </button>
                    <button
                      onClick={() => insertTextFormat('code')}
                      className="p-2 hover:bg-white/[0.06] rounded-lg transition-colors border border-white/[0.08]"
                      title="Code"
                    >
                      <Code className="w-4 h-4 text-night-200" />
                    </button>
                    <button
                      onClick={() => insertTextFormat('list')}
                      className="p-2 hover:bg-white/[0.06] rounded-lg transition-colors border border-white/[0.08]"
                      title="List"
                    >
                      <List className="w-4 h-4 text-night-200" />
                    </button>
                  </div>

                  <textarea
                    name="content"
                    value={formData.content}
                    onChange={(e) => handleInputChange('content', e.target.value)}
                    placeholder="Write your blog content here... Use the toolbar above for formatting."
                    rows={16}
                    className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all resize-none font-mono text-sm"
                  />
                  <p className="text-xs text-night-400 mt-2">
                    Supports Markdown formatting
                  </p>
                </div>

                {/* Category & Tags */}
                <div className="grid grid-cols-2 gap-6">
                  {/* Category */}
                  <div className="bg-night-900 rounded-2xl border border-white/[0.08] p-6 shadow-lg">
                    <label className="block text-sm font-bold text-night-200 mb-3">
                      Category
                    </label>
                    <select
                      value={formData.category}
                      onChange={(e) => handleInputChange('category', e.target.value)}
                      className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all cursor-pointer"
                    >
                      <option value="">Select category</option>
                      {categories.map(cat => (
                        <option key={cat} value={cat}>{cat}</option>
                      ))}
                    </select>
                  </div>

                  {/* Author */}
                  <div className="bg-night-900 rounded-2xl border border-white/[0.08] p-6 shadow-lg">
                    <label className="block text-sm font-bold text-night-200 mb-3">
                      Author
                    </label>
                    <input
                      type="text"
                      value={formData.author}
                      onChange={(e) => handleInputChange('author', e.target.value)}
                      className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all"
                    />
                  </div>
                </div>

                {/* Tags */}
                <div className="bg-night-900 rounded-2xl border border-white/[0.08] p-6 shadow-lg">
                  <label className="block text-sm font-bold text-night-200 mb-3">
                    Tags
                  </label>
                  <div className="flex gap-2 mb-3">
                    <input
                      type="text"
                      value={tagInput}
                      onChange={(e) => setTagInput(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && addTag()}
                      placeholder="Add a tag..."
                      className="flex-1 px-4 py-2 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all"
                    />
                    <button
                      onClick={addTag}
                      className="px-5 py-2 bg-brand text-night-950 rounded-xl hover:bg-brand-200 transition-colors font-semibold"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.tags.map(tag => (
                      <span
                        key={tag}
                        className="px-3 py-1.5 bg-white/[0.05] text-night-200 rounded-lg text-sm font-medium flex items-center gap-2 border border-white/[0.08]"
                      >
                        <Tag className="w-3 h-3" />
                        {tag}
                        <button
                          onClick={() => removeTag(tag)}
                          className="hover:text-red-200 transition-colors"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'seo' && (
              <div className="space-y-6">
                {/* Meta Title */}
                <div className="bg-night-900 rounded-2xl border border-white/[0.08] p-6 shadow-lg">
                  <label className="block text-sm font-bold text-night-200 mb-3">
                    Meta Title
                  </label>
                  <input
                    type="text"
                    value={formData.metaTitle}
                    onChange={(e) => handleInputChange('metaTitle', e.target.value)}
                    placeholder="SEO optimized title for search engines..."
                    className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all"
                  />
                  <p className="text-xs text-night-400 mt-2">
                    {formData.metaTitle.length}/60 characters (optimal for Google)
                  </p>
                </div>

                {/* Meta Description */}
                <div className="bg-night-900 rounded-2xl border border-white/[0.08] p-6 shadow-lg">
                  <label className="block text-sm font-bold text-night-200 mb-3">
                    Meta Description
                  </label>
                  <textarea
                    value={formData.metaDescription}
                    onChange={(e) => handleInputChange('metaDescription', e.target.value)}
                    placeholder="SEO optimized description for search engines..."
                    rows={4}
                    className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all resize-none"
                  />
                  <p className="text-xs text-night-400 mt-2">
                    {formData.metaDescription.length}/160 characters (optimal for Google)
                  </p>
                </div>

                {/* Meta Keywords */}
                <div className="bg-night-900 rounded-2xl border border-white/[0.08] p-6 shadow-lg">
                  <label className="block text-sm font-bold text-night-200 mb-3">
                    Meta Keywords
                  </label>
                  <input
                    type="text"
                    value={formData.metaKeywords}
                    onChange={(e) => handleInputChange('metaKeywords', e.target.value)}
                    placeholder="keyword1, keyword2, keyword3..."
                    className="w-full px-4 py-3 border border-white/[0.08] rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-all"
                  />
                  <p className="text-xs text-night-400 mt-2">
                    Separate keywords with commas
                  </p>
                </div>

                {/* SEO Preview */}
                <div className="bg-gradient-to-br from-blue-500/10 to-indigo-500/5 rounded-2xl border border-blue-400/25 p-6 shadow-lg">
                  <h3 className="text-sm font-bold text-night-200 mb-4 flex items-center gap-2">
                    <Globe className="w-4 h-4" />
                    Google Search Preview
                  </h3>
                  <div className="bg-night-900 p-4 rounded-xl border border-white/[0.08]">
                    <h4 className="text-blue-400 text-lg font-medium hover:underline cursor-pointer">
                      {formData.metaTitle || formData.title || 'Your blog post title'}
                    </h4>
                    <p className="text-brand text-xs mt-1">
                      https://your-site.com/blog/{formData.slug || 'blog-post-slug'}
                    </p>
                    <p className="text-night-300 text-sm mt-2">
                      {formData.metaDescription || formData.excerpt || 'Your blog post description will appear here...'}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default EditBlogPost;
