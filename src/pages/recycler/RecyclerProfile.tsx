import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { recyclerAuthService } from '../../services/recyclerAuth';
import { useRecycler } from '../../contexts/RecyclerContext';
import {
  LogOut,
  Building2,
  Mail,
  Phone,
  MapPin,
  FileText,
  Star,
  CheckCircle2,
  Save,
  Upload,
  Image as ImageIcon,
  ToggleLeft,
  ToggleRight,
  AlertCircle,
} from 'lucide-react';
import RecyclerSidebar from '../../components/RecyclerSidebar';

const RecyclerProfile: React.FC = () => {
  const navigate = useNavigate();
  const { profile, partnerId, isLoading: contextLoading, error: contextError, updateProfile } = useRecycler();
  
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  
  // Form state - initialize from context when profile loads
  const [recyclerName, setRecyclerName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [companyEmail, setCompanyEmail] = useState('');
  const [companyPhone, setCompanyPhone] = useState('');
  const [companyAddress, setCompanyAddress] = useState('');
  const [city, setCity] = useState('');
  const [postcode, setPostcode] = useState('');
  const [website, setWebsite] = useState('');
  const [companyDescription, setCompanyDescription] = useState('');
  const [companyLogo, setCompanyLogo] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [usps, setUsps] = useState([
    'Certified Data Destruction & Security',
    'Same-Day Device Collection Service',
    'Competitive Pricing & Fast Payments'
  ]);

  // Sync form state with context profile when it loads/changes
  useEffect(() => {
    if (profile) {
      setRecyclerName(profile.name || '');
      setCompanyName(profile.companyName || '');
      setCompanyEmail(profile.email || '');
      setCompanyPhone(profile.phone || '');
      setCompanyAddress(profile.address || '');
      setCity(profile.city || '');
      setPostcode(profile.postcode || '');
      setWebsite(profile.website || '');
      setCompanyDescription(profile.businessDescription || '');
      setCompanyLogo(profile.logo || '');
      setIsActive(profile.isActive !== undefined ? profile.isActive : true);
      if (profile.usps && profile.usps.length > 0) {
        setUsps(profile.usps);
      }
    }
  }, [profile]);

  const handleLogout = async () => {
    if (isLoggingOut) return;
    
    setIsLoggingOut(true);
    try {
      await recyclerAuthService.logout();
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      navigate('/recycler/login');
    }
  };

  const handleSaveProfile = async () => {
    setIsSaving(true);
    setLocalError(null);
    try {
      const profileData = {
        name: recyclerName,
        companyName,
        phone: companyPhone,
        address: companyAddress,
        city,
        postcode,
        website,
        businessDescription: companyDescription,
        logo: companyLogo,
        isActive,
        usps,
      };
      
      await updateProfile(profileData);
      setShowSuccessAlert(true);
      setTimeout(() => setShowSuccessAlert(false), 3000);
    } catch (error: any) {
      console.error('Error saving profile:', error);
      setLocalError(error.message || 'Failed to save profile');
    } finally {
      setIsSaving(false);
    }
  };

  const handleUSPChange = (index: number, value: string) => {
    const newUsps = [...usps];
    newUsps[index] = value;
    setUsps(newUsps);
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCompanyLogo(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-night-950 lg:flex">
      <RecyclerSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Header */}
        <header className="z-30 lg:sticky lg:top-0 border-b border-night-800 bg-night-950">
          <div className="flex h-[76px] flex-col justify-center px-4 lg:px-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-4">
                  <div>
                    <h1 className="text-xl font-semibold text-white">Company Profile</h1>
                    <p className="mt-0.5 text-sm text-night-400">
                      Manage your business details and settings
                    </p>
                  </div>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="btn-outline px-4 py-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-semibold text-sm">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-6xl mx-auto">
            {/* Success Alert */}
            {showSuccessAlert && (
              <div className="fixed top-24 right-8 z-50">
                <div className="bg-brand hover:bg-brand-200 text-night-950 px-6 py-4 rounded-lg border border-night-950 flex items-center gap-3">
                  <CheckCircle2 className="w-5 h-5" />
                  <p className="font-semibold">Profile updated successfully!</p>
                </div>
              </div>
            )}

            {/* Error Alert */}
            {(contextError || localError) && (
              <div className="fixed top-24 right-8 z-50">
                <div className="bg-red-600 text-white px-6 py-4 rounded-lg border border-night-900 flex items-center gap-3">
                  <AlertCircle className="w-5 h-5" />
                  <p className="font-semibold">{contextError || localError}</p>
                </div>
              </div>
            )}

            {/* Loading State */}
            {contextLoading ? (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-night-300 font-semibold">Loading profile...</p>
                </div>
              </div>
            ) : (
              <>

            {/* Partner ID and business status */}
            <div className="mb-6 rounded-xl border border-night-800 bg-night-900">
              <div className="flex items-center justify-between gap-4 border-b border-night-800 px-6 py-5">
                <div>
                  <p className="text-sm font-medium text-white">Partner ID</p>
                  <p className="mt-0.5 text-sm text-night-400">Your unique partner identification number</p>
                </div>
                <p className="font-mono text-base font-semibold text-white">{partnerId}</p>
              </div>
              <div className="flex items-center justify-between gap-4 px-6 py-5">
                <div>
                  <p className="text-sm font-medium text-white">Business status</p>
                  <p className="mt-0.5 text-sm text-night-400">
                    {isActive
                      ? 'Your business is visible and accepting orders from customers'
                      : 'Your business is hidden and not accepting new orders'}
                  </p>
                </div>
                <button
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setIsActive(!isActive)}
                  className={`flex items-center gap-2 rounded-lg border px-4 py-2 text-sm font-semibold transition-colors ${
                    isActive
                      ? 'border-night-700 text-brand hover:border-night-500'
                      : 'border-night-700 text-amber-300 hover:border-night-500'
                  }`}
                >
                  {isActive ? <ToggleRight className="h-5 w-5" /> : <ToggleLeft className="h-5 w-5" />}
                  {isActive ? 'Active' : 'Inactive'}
                </button>
              </div>
            </div>

            {/* Company Details Form */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              {/* Left Column */}
              <div className="space-y-6">
                {/* Company Logo */}
                <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                  <h3 className="text-lg font-semibold text-night-50 mb-4 flex items-center gap-2">
                    <ImageIcon className="w-5 h-5 text-night-200" />
                    Company Logo
                  </h3>
                  <div className="flex flex-col items-center gap-4">
                    <div className="w-40 h-40 bg-night-900 rounded-xl flex items-center justify-center border border-dashed border-night-700 overflow-hidden">
                      {companyLogo ? (
                        <img src={companyLogo} alt="Company Logo" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon className="w-8 h-8 text-night-500" />
                      )}
                    </div>
                    <label className="cursor-pointer">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                      <div className="flex items-center gap-2 px-5 py-3 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold transition-colors">
                        <Upload className="w-4 h-4" />
                        Upload Logo
                      </div>
                    </label>
                  </div>
                </div>

                {/* Company Name */}
                <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                  <label className="block mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Building2 className="w-5 h-5 text-brand" />
                      <span className="text-sm font-semibold text-night-200">Company Name</span>
                    </div>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      className="w-full px-4 py-3 bg-night-900 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm font-medium"
                      placeholder="Enter company name"
                    />
                  </label>
                </div>

                {/* Email */}
                <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                  <label className="block mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Mail className="w-5 h-5 text-night-200" />
                      <span className="text-sm font-semibold text-night-200">Email Address</span>
                    </div>
                    <input
                      type="email"
                      value={companyEmail}
                      onChange={(e) => setCompanyEmail(e.target.value)}
                      className="w-full px-4 py-3 bg-night-900 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm font-medium"
                      placeholder="contact@company.com"
                    />
                  </label>
                </div>

                {/* Phone */}
                <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                  <label className="block mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <Phone className="w-5 h-5 text-brand" />
                      <span className="text-sm font-semibold text-night-200">Phone Number</span>
                    </div>
                    <input
                      type="tel"
                      value={companyPhone}
                      onChange={(e) => setCompanyPhone(e.target.value)}
                      className="w-full px-4 py-3 bg-night-900 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm font-medium"
                      placeholder="+44 20 1234 5678"
                    />
                  </label>
                </div>
              </div>

              {/* Right Column */}
              <div className="space-y-6">
                {/* Address */}
                <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                  <label className="block mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <MapPin className="w-5 h-5 text-night-400" />
                      <span className="text-sm font-semibold text-night-200">Business Address</span>
                    </div>
                    <textarea
                      value={companyAddress}
                      onChange={(e) => setCompanyAddress(e.target.value)}
                      rows={4}
                      className="w-full px-4 py-3 bg-night-900 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm font-medium resize-none"
                      placeholder="Enter full business address"
                    />
                  </label>
                </div>

                {/* Description */}
                <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                  <label className="block mb-3">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-5 h-5 text-night-200" />
                      <span className="text-sm font-semibold text-night-200">Company Description</span>
                    </div>
                    <textarea
                      value={companyDescription}
                      onChange={(e) => setCompanyDescription(e.target.value)}
                      rows={6}
                      className="w-full px-4 py-3 bg-night-900 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm font-medium resize-none"
                      placeholder="Describe your company and services..."
                    />
                  </label>
                  <p className="text-xs text-night-400 mt-2">
                    {companyDescription.length} characters
                  </p>
                </div>
              </div>
            </div>

            {/* USPs Section */}
            <div className="bg-night-900 rounded-xl border border-night-800 p-8 mb-6">
              <div className="flex items-center gap-3 mb-6">
                <Star className="w-5 h-5 text-night-400" />
                <div>
                  <h3 className="text-xl font-semibold text-night-50">Unique Selling Points</h3>
                  <p className="text-sm text-night-300 mt-1">What makes your business stand out? (3 key points)</p>
                </div>
              </div>

              <div className="space-y-4">
                {usps.map((usp, index) => (
                  <div key={index} className="relative">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-night-800 rounded-lg flex items-center justify-center">
                      <span className="text-white font-semibold text-lg">{index + 1}</span>
                    </div>
                    <input
                      type="text"
                      value={usp}
                      onChange={(e) => handleUSPChange(index, e.target.value)}
                      maxLength={20}
                      className="w-full pl-11 pr-4 py-4 bg-night-900 border border-night-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm font-semibold"
                      placeholder={`USP ${index + 1}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-center">
              <button
                onClick={handleSaveProfile}
                disabled={isSaving}
                className="group flex items-center gap-3 px-12 py-5 bg-brand hover:bg-brand-200 text-night-950 rounded-xl font-semibold text-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSaving ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-6 h-6" />
                    Save Profile Changes
                  </>
                )}
              </button>
            </div>
            </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecyclerProfile;
