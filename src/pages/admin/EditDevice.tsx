import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import PanelHeader from '../../components/PanelHeader';
import MultiSelectDropdown from '../../components/MultiSelectDropdown';
import { adminAPI } from '../../services/api';

interface Brand {
  _id: string;
  name: string;
  logo?: string;
}

interface FormData {
  name: string;
  description: string;
  brand: string;
  category: string;
  storageOptions: string[];
  conditionOptions: string[];
  networkOptions: string[];
  image: File | null;
  existingImageUrl?: string;
}

const EditDevice: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
    brand: '',
    category: '',
    storageOptions: [],
    conditionOptions: ['Excellent', 'Good', 'Fair', 'Poor'],
    networkOptions: ['Unlocked'],
    image: null,
    existingImageUrl: '',
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Array<{value: string; label: string}>>([]);
  const [storageOptions, setStorageOptions] = useState<Array<{value: string; label: string}>>([]);
  const [conditions, setConditions] = useState<Array<{value: string; label: string}>>([]);
  const [networkOptionsList, setNetworkOptionsList] = useState<Array<{value: string; label: string}>>([]);
  const [submitting, setSubmitting] = useState(false);

  // Fetch brands, categories, conditions, and device data
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // Fetch brands, categories, storage, conditions, and device in parallel
        const [brandsResponse, categoriesResponse, storageResponse, conditionsResponse, networkResponse, deviceResponse]: any[] = await Promise.all([
          adminAPI.utilities.getBrands(),
          adminAPI.utilities.getCategories(),
          adminAPI.utilities.getStorageOptions(),
          adminAPI.utilities.getConditions(),
          adminAPI.utilities.getNetworkOptions().catch(() => ({ data: [] })),
          adminAPI.devices.getById(id!),
        ]);

        // Set brands
        const brandsList = brandsResponse.data || [];
        setBrands(brandsList);
        
        // Set categories - transform to {value, label} format
        const categoriesData = categoriesResponse.data || [];
        setCategories(categoriesData.map((cat: any) => ({
          value: cat.value || cat.name || cat._id,
          label: cat.label || cat.name
        })));
        
        // Set storage options - transform to {value, label} format
        const storageData = storageResponse.data || [];
        const transformedStorage = storageData
          .filter((item: any) => item && item.name)
          .map((item: any) => ({
            value: item.name,
            label: item.name
          }));
        setStorageOptions(transformedStorage);
        
        // Set conditions - transform to {value, label} format
        const conditionsData = conditionsResponse.data || [];
        const transformedConditions = conditionsData
          .filter((item: any) => item && item.name)
          .map((item: any) => ({
            value: item.name,
            label: item.name
          }));
        setConditions(transformedConditions);

        // Set network options
        const networkData = networkResponse.data || [];
        const transformedNetworks = networkData
          .filter((item: any) => item && item.name)
          .map((item: any) => ({ value: item.name, label: item.name }));
        setNetworkOptionsList(transformedNetworks.length > 0 ? transformedNetworks : [
          { value: 'Unlocked', label: 'Unlocked' },
          { value: 'Locked', label: 'Locked' },
          { value: 'Any Network', label: 'Any Network' },
        ]);

        // Set device data
        const device = deviceResponse.data;
        setFormData({
          name: device.name || '',
          description: device.description || '',
          brand: device.brand?._id || device.brand || '',
          category: device.category || '',
          storageOptions: device.storageOptions || [],
          conditionOptions: device.conditionOptions || ['Excellent', 'Good', 'Fair', 'Poor'],
          networkOptions: device.networkOptions || ['Unlocked'],
          image: null,
          existingImageUrl: device.image || '',
        });
      } catch (err: any) {
        console.error('Error fetching data:', err);
        setError(err.message || 'Failed to load device data');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchData();
    }
  }, [id]);

  const handleInputChange = (field: keyof FormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: undefined }));
    }
  };

  const handleImageUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    if (file && file.type.startsWith('image/')) {
      setFormData(prev => ({
        ...prev,
        image: file,
      }));
      if (errors.image) {
        setErrors(prev => ({ ...prev, image: undefined }));
      }
    }
  };

  const removeImage = () => {
    setFormData(prev => ({
      ...prev,
      image: null,
      existingImageUrl: '',
    }));
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    handleImageUpload(e.dataTransfer.files);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
  };

  const validate = (): boolean => {
    const newErrors: Partial<Record<keyof FormData, string>> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Device name is required';
    }
    if (!formData.brand) {
      newErrors.brand = 'Please select a brand';
    }
    if (!formData.category) {
      newErrors.category = 'Please select a category';
    }
    if (formData.storageOptions.length === 0) {
      newErrors.storageOptions = 'Please add at least one storage option';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    try {
      setSubmitting(true);
      setErrors({});

      // Upload new image if changed
      let imageUrl = formData.existingImageUrl || '';
      if (formData.image) {
        try {
          const uploadResponse: any = await adminAPI.utilities.uploadImage(formData.image);
          imageUrl = uploadResponse.data?.url || uploadResponse.url || imageUrl;
        } catch (err) {
          console.error('Image upload failed:', err);
          // Continue with existing image
        }
      }

      // Update device payload
      const deviceData = {
        name: formData.name.trim(),
        brand: formData.brand,
        category: formData.category,
        description: formData.description.trim() || '',
        storageOptions: formData.storageOptions,
        conditionOptions: formData.conditionOptions,
        networkOptions: formData.networkOptions,
        image: imageUrl,
      };

      // Update device
      await adminAPI.devices.update(id!, deviceData);
      
      // Success - navigate back
      navigate('/panel/devices');
    } catch (err: any) {
      console.error('Error updating device:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to update device';
      setErrors({ name: errorMessage });
    } finally {
      setSubmitting(false);
    }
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

  if (error) {
    return (
      <div className="min-h-screen bg-night-950 flex">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="bg-night-900 rounded-2xl border border-red-500/25 shadow-lg p-8 max-w-md">
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-night-50 mb-2 text-center">Error Loading Device</h2>
            <p className="text-night-300 text-center mb-6">{error}</p>
            <div className="flex space-x-4">
              <button
                onClick={() => navigate('/panel/devices')}
                className="flex-1 px-4 py-2 border border-white/[0.12] text-night-200 rounded-xl font-semibold hover:bg-white/[0.04] transition-all"
              >
                Back to Devices
              </button>
              <button
                onClick={() => window.location.reload()}
                className="flex-1 px-4 py-2 bg-brand text-night-950 rounded-xl font-semibold hover:bg-brand-200 transition-all"
              >
                Retry
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const displayImage = formData.image 
    ? URL.createObjectURL(formData.image) 
    : formData.existingImageUrl;

  const previewUrl = displayImage;

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Edit device" backTo="/panel/devices" />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-2xl">
            <form onSubmit={handleSubmit} className="space-y-7">
              <div>
                <label htmlFor="device-name" className="field-label">Name</label>
                <input
                  id="device-name"
                  type="text"
                  value={formData.name}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="field"
                />
                {errors.name && <p className="mt-1.5 text-sm text-red-400">{errors.name}</p>}
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="brand" className="field-label">Brand</label>
                  <select id="brand" value={formData.brand} onChange={(e) => handleInputChange('brand', e.target.value)} className="field">
                    <option value="">Choose a brand</option>
                    {brands.map((b) => (
                      <option key={b._id} value={b._id}>{b.name}</option>
                    ))}
                  </select>
                  {errors.brand && <p className="mt-1.5 text-sm text-red-400">{errors.brand}</p>}
                </div>
                <div>
                  <label htmlFor="category" className="field-label">Category</label>
                  <select id="category" value={formData.category} onChange={(e) => handleInputChange('category', e.target.value)} className="field">
                    <option value="">Choose a category</option>
                    {categories.map((c) => (
                      <option key={c.value} value={c.value}>{c.label}</option>
                    ))}
                  </select>
                  {errors.category && <p className="mt-1.5 text-sm text-red-400">{errors.category}</p>}
                </div>
              </div>

              <div>
                <p className="field-label">Storage</p>
                <MultiSelectDropdown
                  options={storageOptions}
                  value={formData.storageOptions}
                  onChange={(values) => handleInputChange('storageOptions', values)}
                />
                {errors.storageOptions && <p className="mt-1.5 text-sm text-red-400">{errors.storageOptions}</p>}
              </div>
              <div>
                <p className="field-label">Conditions</p>
                <MultiSelectDropdown
                  options={conditions}
                  value={formData.conditionOptions}
                  onChange={(values) => handleInputChange('conditionOptions', values)}
                />
                {errors.conditionOptions && <p className="mt-1.5 text-sm text-red-400">{errors.conditionOptions}</p>}
              </div>
              <div>
                <p className="field-label">Networks</p>
                <MultiSelectDropdown
                  options={networkOptionsList}
                  value={formData.networkOptions}
                  onChange={(values) => handleInputChange('networkOptions', values)}
                />
              </div>

              <div>
                <label htmlFor="description" className="field-label">Description</label>
                <textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  rows={3}
                  className="field resize-none"
                />
                {errors.description && <p className="mt-1.5 text-sm text-red-400">{errors.description}</p>}
              </div>

              <div onDrop={handleDrop} onDragOver={handleDragOver}>
                <p className="field-label">Image</p>
                <div className="flex items-center gap-5">
                  {previewUrl && <img src={previewUrl} alt="Device preview" className="h-24 w-24 object-contain" />}
                  <label className="cursor-pointer text-sm text-brand hover:text-brand-200">
                    {previewUrl ? 'Change' : 'Upload image'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e.target.files)}
                      className="sr-only"
                    />
                  </label>
                  {previewUrl && (
                    <button type="button" onClick={removeImage} className="text-sm text-night-400 hover:text-red-300">
                      Remove
                    </button>
                  )}
                </div>
                {errors.image && <p className="mt-1.5 text-sm text-red-400">{errors.image}</p>}
              </div>

              <button type="submit" disabled={submitting} className="btn-accent">
                {submitting ? 'Saving…' : 'Save'}
              </button>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default EditDevice;
