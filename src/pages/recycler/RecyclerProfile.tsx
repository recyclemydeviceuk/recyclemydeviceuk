import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { recyclerAuthService } from '../../services/recyclerAuth';
import { useRecycler } from '../../contexts/RecyclerContext';
import RecyclerSidebar from '../../components/RecyclerSidebar';
import PanelHeader from '../../components/PanelHeader';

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
    <div className="min-h-screen bg-night-950 flex">
      <RecyclerSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Profile" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-2xl">
            {showSuccessAlert && (
              <p role="status" className="fixed bottom-8 right-8 z-50 rounded-xl bg-brand px-5 py-3 text-sm font-semibold text-night-950">
                Profile saved
              </p>
            )}

            {contextLoading ? (
              <p className="py-16 text-center text-night-400">Loading profile…</p>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center gap-5">
                  <label className="flex cursor-pointer items-center gap-5">
                    <span className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-white/[0.06]">
                      {companyLogo && <img src={companyLogo} alt="Company logo" className="h-full w-full object-cover" />}
                    </span>
                    <span className="text-sm text-brand hover:text-brand-200">{companyLogo ? 'Change logo' : 'Add logo'}</span>
                    <input type="file" accept="image/*" onChange={handleLogoUpload} className="sr-only" />
                  </label>
                  <p className="ml-auto text-sm text-night-400">Partner ID {partnerId}</p>
                </div>

                <label className="flex cursor-pointer items-center justify-between border-y border-white/[0.06] py-4 text-white">
                  Accept new orders
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={() => setIsActive(!isActive)}
                    className="h-5 w-5 cursor-pointer accent-brand"
                  />
                </label>

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label htmlFor="company" className="field-label">Company name</label>
                    <input id="company" type="text" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="field" />
                  </div>
                  <div>
                    <label htmlFor="phone" className="field-label">Phone</label>
                    <input id="phone" type="tel" value={companyPhone} onChange={(e) => setCompanyPhone(e.target.value)} className="field" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="email" className="field-label">Email</label>
                    <input id="email" type="email" value={companyEmail} readOnly className="field text-night-400" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="address" className="field-label">Address</label>
                    <textarea
                      id="address"
                      value={companyAddress}
                      onChange={(e) => setCompanyAddress(e.target.value)}
                      rows={2}
                      className="field resize-none"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="about" className="field-label">About your company</label>
                    <textarea
                      id="about"
                      value={companyDescription}
                      onChange={(e) => setCompanyDescription(e.target.value)}
                      rows={4}
                      className="field resize-none"
                    />
                  </div>
                </div>

                <fieldset>
                  <legend className="field-label">Selling points shown to customers</legend>
                  <div className="grid gap-3 sm:grid-cols-3">
                    {usps.map((usp, index) => (
                      <input
                        key={index}
                        type="text"
                        value={usp}
                        onChange={(e) => handleUSPChange(index, e.target.value)}
                        maxLength={20}
                        aria-label={`Selling point ${index + 1}`}
                        className="field"
                      />
                    ))}
                  </div>
                </fieldset>

                {(contextError || localError) && (
                  <p role="alert" className="text-sm text-red-300">{contextError || localError}</p>
                )}

                <button type="button" onClick={handleSaveProfile} disabled={isSaving} className="btn-accent">
                  {isSaving ? 'Saving…' : 'Save'}
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecyclerProfile;
