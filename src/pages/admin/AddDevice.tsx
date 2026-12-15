import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Smartphone, Info, Image as ImageIcon, Upload, X, Loader2 } from 'lucide-react';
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
}

const AddDevice: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData>({
    name: '',
    description: '',
    brand: '',
    category: '',
    storageOptions: [],
    conditionOptions: ['Excellent', 'Good', 'Fair', 'Poor'],
    networkOptions: ['Unlocked'],
    image: null,
  });

  const [errors, setErrors] = useState<Partial<Record<keyof FormData, string>>>({});
  const [brands, setBrands] = useState<Brand[]>([]);
  const [categories, setCategories] = useState<Array<{value: string; label: string}>>([]);
  const [storageOptions, setStorageOptions] = useState<Array<{value: string; label: string}>>([]);
  const [conditions, setConditions] = useState<Array<{value: string; label: string}>>([]);
  const [networkOptionsList, setNetworkOptionsList] = useState<Array<{value: string; label: string}>>([]);
  const [loadingUtilities, setLoadingUtilities] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Fetch brands, categories, storage options, and conditions from backend
  useEffect(() => {
    const fetchUtilities = async () => {
      try {
        setLoadingUtilities(true);
        
        // Fetch all utilities in parallel
        const [brandsRes, categoriesRes, storageRes, conditionsRes, networkRes]: any[] = await Promise.all([
          adminAPI.utilities.getBrands(),
          adminAPI.utilities.getCategories(),
          adminAPI.utilities.getStorageOptions(),
          adminAPI.utilities.getConditions(),
          adminAPI.utilities.getNetworkOptions().catch(() => ({ data: [] })),
        ]);
        
        // Set brands
        setBrands(brandsRes.data || []);
        
        // Set categories - transform to {value, label} format
        const categoriesData = categoriesRes.data || [];
        console.log('Categories from backend:', categoriesData);
        setCategories(categoriesData.map((cat: any) => ({
          value: cat.value || cat.name || cat._id,
          label: cat.label || cat.name
        })));
        
        // Set storage options - transform to {value, label} format
        const storageData = storageRes.data || [];
        console.log('Storage from backend:', storageData);
        const transformedStorage = storageData
          .filter((item: any) => item && item.name) // Only items with name
          .map((item: any) => ({
            value: item.name,
            label: item.name
          }));
        console.log('Transformed storage:', transformedStorage);
        setStorageOptions(transformedStorage);
        
        // Set conditions - transform to {value, label} format
        const conditionsData = conditionsRes.data || [];
        console.log('Conditions from backend:', conditionsData);
        const transformedConditions = conditionsData
          .filter((item: any) => item && item.name) // Only items with name
          .map((item: any) => ({
            value: item.name,
            label: item.name
          }));
        console.log('Transformed conditions:', transformedConditions);
        setConditions(transformedConditions);

        // Set network options - transform to {value, label} format
        const networkData = networkRes.data || [];
        const transformedNetworks = networkData
          .filter((item: any) => item && item.name)
          .map((item: any) => ({
            value: item.name,
            label: item.name
          }));
        // Fallback if no network options in DB
        setNetworkOptionsList(transformedNetworks.length > 0 ? transformedNetworks : [
          { value: 'Unlocked', label: 'Unlocked' },
          { value: 'Locked', label: 'Locked' },
          { value: 'Any Network', label: 'Any Network' },
        ]);
      } catch (err: any) {
        console.error('Error fetching utilities:', err);
        // Set fallback data
        setBrands([]);
        setCategories([]);
        setStorageOptions([]);
        setConditions([]);
        setNetworkOptionsList([
          { value: 'Unlocked', label: 'Unlocked' },
          { value: 'Locked', label: 'Locked' },
          { value: 'Any Network', label: 'Any Network' },
        ]);
      } finally {
        setLoadingUtilities(false);
      }
    };
    fetchUtilities();
  }, []);

  // Categories and storage presets are now loaded from backend in useEffect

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

      // Upload image first if exists
      let imageUrl = '';
      if (formData.image) {
        try {
          const uploadResponse: any = await adminAPI.utilities.uploadImage(formData.image);
          imageUrl = uploadResponse.data?.url || uploadResponse.url || '';
        } catch (err) {
          console.error('Image upload failed:', err);
          // Continue without image
        }
      }

      // Create device payload
      const deviceData = {
        name: formData.name.trim(),
        brand: formData.brand,
        category: formData.category,
        description: formData.description.trim() || '',
        storageOptions: formData.storageOptions,
        conditionOptions: formData.conditionOptions,
        networkOptions: formData.networkOptions,
        image: imageUrl,
        status: 'active',
      };

      // Create device
      await adminAPI.devices.create(deviceData);
      
      // Success - navigate back
      navigate('/panel/devices');
    } catch (err: any) {
      console.error('Error creating device:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to create device';
      setErrors({ name: errorMessage });
    } finally {
      setSubmitting(false);
    }
  };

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
                  <h1 className="text-xl font-semibold text-white">Add New Device</h1>
                  <p className="mt-0.5 text-sm text-night-400">Create a new device listing</p>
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
                      <p className="text-sm text-white/80">Enter device details</p>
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
                        placeholder={loadingUtilities ? 'Loading brands...' : 'Select a brand'}
                        error={!!errors.brand}
                        disabled={loadingUtilities}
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
                        disabled={loadingUtilities}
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
                      disabled={loadingUtilities}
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
                      disabled={loadingUtilities}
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
                      disabled={loadingUtilities}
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
                    <p className="text-xs text-night-400 mt-1">Admins manage device info. Recyclers set prices per storage/condition.</p>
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
                      <p className="text-sm text-white/80">Upload device image (drag & drop supported)</p>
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
                  {formData.image && (
                    <div className="mt-6">
                      <p className="text-sm font-semibold text-night-200 mb-3">
                        Uploaded Image
                      </p>
                      <div className="relative group rounded-xl overflow-hidden border border-night-800 hover:border-night-600 transition-colors max-w-md">
                        <img
                          src={URL.createObjectURL(formData.image)}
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
                        <div className="absolute bottom-0 left-0 right-0 bg-black/50 p-3">
                          <p className="text-sm text-white font-medium truncate">
                            {formData.image.name}
                          </p>
                        </div>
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
                      <span>Creating Device...</span>
                    </>
                  ) : (
                    <span>Add Device</span>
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

export default AddDevice;
