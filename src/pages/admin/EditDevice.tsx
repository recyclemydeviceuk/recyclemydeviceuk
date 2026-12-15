import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Smartphone, Info, Image as ImageIcon, Upload, X, Loader2, AlertCircle } from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import SelectDropdown from '../../components/SelectDropdown';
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
      <div className="min-h-screen bg-night-950 lg:flex">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-16 h-16 text-brand animate-spin mx-auto mb-4" />
            <p className="text-night-300">Loading device data...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-night-950 lg:flex">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="bg-night-900 rounded-xl border border-red-500/25 p-8 max-w-md">
            <AlertCircle className="w-16 h-16 text-red-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-night-50 mb-2 text-center">Error Loading Device</h2>
            <p className="text-night-300 text-center mb-6">{error}</p>
            <div className="flex space-x-4">
              <button
                onClick={() => navigate('/panel/devices')}
                className="flex-1 px-4 py-2 border border-night-700 text-night-200 rounded-lg font-semibold hover:bg-night-850 transition-colors"
              >
                Back to Devices
              </button>
              <button
                onClick={() => window.location.reload()}
                className="flex-1 px-4 py-2 bg-brand text-night-950 rounded-lg font-semibold hover:bg-brand-200 transition-colors"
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

  return (
    <div className="min-h-screen bg-night-950 lg:flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="z-30 lg:sticky lg:top-0 border-b border-night-800 bg-night-950">
          <div className="flex h-[76px] flex-col justify-center px-4 lg:px-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => navigate('/panel/devices')}
                  className="p-2 hover:bg-white/[0.07] rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-night-300" />
                </button>
                <div>
                  <h1 className="text-xl font-semibold text-white">Edit Device</h1>
                  <p className="mt-0.5 text-sm text-night-400">Update device information</p>
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-4xl mx-auto">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Basic Information Card */}
              <div className="bg-night-900 rounded-xl border border-night-800 overflow-hidden">
                <div className="bg-night-900 border border-night-800 px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <Smartphone className="w-5 h-5 text-night-400" />
                    <div>
                      <h2 className="text-lg font-semibold text-white">Basic Information</h2>
                      <p className="text-sm text-white/80">Update device details</p>
                    </div>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {/* Device Name */}
                  <div>
                    <label className="block text-sm font-semibold text-night-200 mb-2">
                      Device Name *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => handleInputChange('name', e.target.value)}
                      placeholder="e.g., iPhone 16 Pro Max"
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 transition-colors ${
                        errors.name ? 'border-red-500/35 bg-red-500/10' : 'border-night-800'
                      }`}
                    />
                    {errors.name && (
                      <p className="text-sm text-red-400 mt-1 flex items-center">
                        <Info className="w-4 h-4 mr-1" />
                        {errors.name}
                      </p>
                    )}
                  </div>

                  {/* Brand and Category Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Brand Selection */}
                    <div>
                      <label className="block text-sm font-semibold text-night-200 mb-2">
                        Brand *
                      </label>
                      <SelectDropdown
                        options={brands.map(b => ({
                          value: b._id,
                          label: b.name,
                          logo: b.logo
                        }))}
                        value={formData.brand}
                        onChange={(value) => handleInputChange('brand', value)}
                        placeholder="Select a brand"
                        error={!!errors.brand}
                        showLogos={true}
                      />
                      {errors.brand && (
                        <p className="text-sm text-red-400 mt-1 flex items-center">
                          <Info className="w-4 h-4 mr-1" />
                          {errors.brand}
                        </p>
                      )}
                    </div>

                    {/* Category Selection */}
                    <div>
                      <label className="block text-sm font-semibold text-night-200 mb-2">
                        Category *
                      </label>
                      <SelectDropdown
                        options={categories}
                        value={formData.category}
                        onChange={(value) => handleInputChange('category', value)}
                        placeholder="Select a category"
                        error={!!errors.category}
                      />
                      {errors.category && (
                        <p className="text-sm text-red-400 mt-1 flex items-center">
                          <Info className="w-4 h-4 mr-1" />
                          {errors.category}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Storage Options */}
                  <div>
                    <label className="block text-sm font-semibold text-night-200 mb-2">
                      Storage Options * <span className="text-xs text-night-400">(Recyclers will set prices per storage)</span>
                    </label>
                    <MultiSelectDropdown
                      options={storageOptions}
                      value={formData.storageOptions}
                      onChange={(values) => handleInputChange('storageOptions', values)}
                      placeholder="Select storage options"
                      error={!!errors.storageOptions}
                    />
                    {errors.storageOptions && (
                      <p className="text-sm text-red-400 mt-1 flex items-center">
                        <Info className="w-4 h-4 mr-1" />
                        {errors.storageOptions}
                      </p>
                    )}
                    <p className="text-xs text-night-400 mt-1">Select all storage options this device supports</p>
                  </div>

                  {/* Condition Options */}
                  <div>
                    <label className="block text-sm font-semibold text-night-200 mb-2">
                      Condition Options * <span className="text-xs text-night-400">(Recyclers will set prices per condition)</span>
                    </label>
                    <MultiSelectDropdown
                      options={conditions}
                      value={formData.conditionOptions}
                      onChange={(values) => handleInputChange('conditionOptions', values)}
                      placeholder="Select condition options"
                      error={!!errors.conditionOptions}
                    />
                    {errors.conditionOptions && (
                      <p className="text-sm text-red-400 mt-1 flex items-center">
                        <Info className="w-4 h-4 mr-1" />
                        {errors.conditionOptions}
                      </p>
                    )}
                    <p className="text-xs text-night-400 mt-1">Select all condition grades for device pricing</p>
                  </div>

                  {/* Network Options */}
                  <div>
                    <label className="block text-sm font-semibold text-night-200 mb-2">
                      Network Options <span className="text-xs text-night-400">(Recyclers can set prices per network)</span>
                    </label>
                    <MultiSelectDropdown
                      options={networkOptionsList}
                      value={formData.networkOptions}
                      onChange={(values) => handleInputChange('networkOptions', values)}
                      placeholder="Select network options"
                    />
                    <p className="text-xs text-night-400 mt-1">Select all network types this device supports (e.g., Unlocked, EE, Vodafone)</p>
                  </div>

                  {/* Description */}
                  <div>
                    <label className="block text-sm font-semibold text-night-200 mb-2">
                      Description
                    </label>
                    <textarea
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="Enter device description, specifications, and features..."
                      rows={4}
                      className={`w-full px-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 transition-colors resize-none ${
                        errors.description ? 'border-red-500/35 bg-red-500/10' : 'border-night-800'
                      }`}
                    />
                    {errors.description && (
                      <p className="text-sm text-red-400 mt-1 flex items-center">
                        <Info className="w-4 h-4 mr-1" />
                        {errors.description}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Image Upload Card */}
              <div className="bg-night-900 rounded-xl border border-night-800 overflow-hidden">
                <div className="bg-night-900 border-b border-night-800 px-6 py-4">
                  <div className="flex items-center space-x-3">
                    <ImageIcon className="w-5 h-5 text-night-400" />
                    <div>
                      <h2 className="text-lg font-semibold text-white">Device Image</h2>
                      <p className="text-sm text-white/80">Upload new image or keep existing</p>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  {/* Upload Area */}
                  <div
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    className="border border-dashed border-night-700 rounded-xl p-8 text-center hover:border-night-600 hover:bg-night-850 transition-colors"
                  >
                    <input
                      type="file"
                      id="image-upload"
                      accept="image/*"
                      onChange={(e) => handleImageUpload(e.target.files)}
                      className="hidden"
                    />
                    <label htmlFor="image-upload" className="cursor-pointer">
                      <div className="flex flex-col items-center">
                        <Upload className="w-8 h-8 text-night-400 block mb-4" />
                        <p className="text-base font-semibold text-night-200 mb-1">
                          Click to upload or drag and drop
                        </p>
                        <p className="text-sm text-night-400">
                          PNG, JPG, JPEG or WEBP
                        </p>
                      </div>
                    </label>
                  </div>

                  {/* Image Preview */}
                  {displayImage && (
                    <div className="mt-6">
                      <p className="text-sm font-semibold text-night-200 mb-3">
                        {formData.image ? 'New Image' : 'Current Image'}
                      </p>
                      <div className="relative group rounded-xl overflow-hidden border border-night-800 hover:border-night-600 transition-colors max-w-md">
                        <img
                          src={displayImage}
                          alt="Device preview"
                          className="w-full h-64 object-cover"
                        />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center">
                          <button
                            type="button"
                            onClick={removeImage}
                            className="w-10 h-10 bg-red-500 hover:bg-red-600 rounded-full flex items-center justify-center transition-colors"
                          >
                            <X className="w-6 h-6 text-white" />
                          </button>
                        </div>
                        {formData.image && (
                          <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-3">
                            <p className="text-sm text-white font-medium truncate">
                              {formData.image.name}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {errors.image && (
                    <p className="text-sm text-red-400 mt-3 flex items-center">
                      <Info className="w-4 h-4 mr-1" />
                      {errors.image}
                    </p>
                  )}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end space-x-4 pt-4">
                <button
                  type="button"
                  onClick={() => navigate('/panel/devices')}
                  className="px-6 py-3 border border-night-700 text-night-200 rounded-lg font-semibold hover:bg-night-850 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-8 py-3 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Updating Device...</span>
                    </>
                  ) : (
                    <span>Update Device</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </div>
  );
};

export default EditDevice;
