import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { recyclerAuthService } from '../../services/recyclerAuth';
import { 
  LogOut, 
  Package, 
  CheckSquare, 
  Square,
  ChevronDown,
  ChevronUp,
  Save,
  Search,
  Filter,
  Settings,
  ToggleLeft,
  ToggleRight,
  Check
} from 'lucide-react';
import RecyclerSidebar from '../../components/RecyclerSidebar';

interface DevicePricing {
  condition: string;
  storage: string;
  network: string;
  price: number;
}

interface Device {
  id: number;
  brand: string;
  model: string;
  image: string;
  storageOptions: string[];
  conditionOptions: string[];
  networkOptions: string[];
  selected: boolean;
  pricing: DevicePricing[];
  expanded: boolean;
  activeNetwork: string;
}

const RecyclerDevicesAccepted: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [brandFilter, setBrandFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalDevices, setTotalDevices] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [loadingConfig, setLoadingConfig] = useState(true);
  const [isSelectingAll, setIsSelectingAll] = useState(false);
  const [error, setError] = useState('');
  
  // Global storage, condition, and network settings (populated from backend)
  const [enabledStorage, setEnabledStorage] = useState<{[key: string]: boolean}>({});
  const [enabledConditions, setEnabledConditions] = useState<{[key: string]: boolean}>({});
  const [enabledNetworks, setEnabledNetworks] = useState<{[key: string]: boolean}>({});

  // Devices data from backend
  const [devices, setDevices] = useState<Device[]>([]);

  // Debounce search query
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
    }, 500); // Wait 500ms after user stops typing

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Build unique storage, condition, and network options from devices
  const allStorageOptions = React.useMemo(() => {
    const storageSet = new Set<string>();
    devices.forEach(device => {
      device.storageOptions.forEach(storage => storageSet.add(storage));
    });
    return Array.from(storageSet).sort();
  }, [devices]);

  const allConditions = React.useMemo(() => {
    const conditionSet = new Set<string>();
    devices.forEach(device => {
      device.conditionOptions.forEach(condition => conditionSet.add(condition));
    });
    return Array.from(conditionSet);
  }, [devices]);

  const allNetworkOptions = React.useMemo(() => {
    const networkSet = new Set<string>();
    devices.forEach(device => {
      (device.networkOptions || []).forEach(network => networkSet.add(network));
    });
    return Array.from(networkSet);
  }, [devices]);

  const [isLoggingOut, setIsLoggingOut] = useState(false);

  // Initialize enabled options dynamically when devices are loaded
  React.useEffect(() => {
    if (devices.length > 0) {
      const hasNewStorage = allStorageOptions.some(s => enabledStorage[s] === undefined);
      const hasNewConditions = allConditions.some(c => enabledConditions[c] === undefined);
      const hasNewNetworks = allNetworkOptions.some(n => enabledNetworks[n] === undefined);

      if (hasNewStorage) {
        const initialStorage: {[key: string]: boolean} = { ...enabledStorage };
        allStorageOptions.forEach(s => { if (initialStorage[s] === undefined) initialStorage[s] = true; });
        setEnabledStorage(initialStorage);
      }
      if (hasNewConditions) {
        const initialConditions: {[key: string]: boolean} = { ...enabledConditions };
        allConditions.forEach(c => { if (initialConditions[c] === undefined) initialConditions[c] = true; });
        setEnabledConditions(initialConditions);
      }
      if (hasNewNetworks) {
        const initialNetworks: {[key: string]: boolean} = { ...enabledNetworks };
        allNetworkOptions.forEach(n => { if (initialNetworks[n] === undefined) initialNetworks[n] = true; });
        setEnabledNetworks(initialNetworks);
      }
    }
  }, [devices, allStorageOptions, allConditions, allNetworkOptions]);

  // Load existing configuration on mount
  React.useEffect(() => {
    const loadConfiguration = async () => {
      try {
        setLoadingConfig(true);
        console.log('🔄 Loading configuration from backend...');
        const configResponse = await recyclerAuthService.getDeviceConfiguration();
        
        console.log('📦 Config response:', configResponse);
        
        if (configResponse.success && configResponse.data) {
          const { preferences, pricingByDevice } = configResponse.data;
          
          console.log('✅ Configuration loaded:', {
            hasPreferences: !!preferences,
            hasPricing: !!pricingByDevice,
            selectedDevicesCount: preferences?.selectedDevices?.length || 0,
            selectedDevices: preferences?.selectedDevices
          });
          
          // Update preferences
          if (preferences) {
            if (preferences.enabledStorage && Object.keys(preferences.enabledStorage).length > 0) {
              setEnabledStorage(preferences.enabledStorage);
            }
            if (preferences.enabledConditions && Object.keys(preferences.enabledConditions).length > 0) {
              setEnabledConditions(preferences.enabledConditions);
            }
            if (preferences.enabledNetworks && Object.keys(preferences.enabledNetworks).length > 0) {
              setEnabledNetworks(preferences.enabledNetworks);
            }
            // Store selected devices list
            if (preferences.selectedDevices && preferences.selectedDevices.length > 0) {
              // Backend returns populated device objects, we need just the IDs
              const deviceIds = preferences.selectedDevices.map((device: any) => {
                // Handle both populated objects {_id: '123', name: '...'} and plain strings '123'
                return typeof device === 'object' && device._id ? String(device._id) : String(device);
              });
              (window as any).__savedSelectedDevices = deviceIds;
              console.log('💾 Saved selected device IDs to window:', deviceIds);
            } else {
              console.warn('⚠️ No selectedDevices in preferences!');
              (window as any).__savedSelectedDevices = [];
            }
          } else {
            console.warn('⚠️ No preferences in config response!');
          }
          
          // Store pricing data for later
          if (pricingByDevice) {
            (window as any).__initialPricingData = pricingByDevice;
          }
        } else {
          console.warn('⚠️ Config response not successful or no data');
        }
      } catch (err: any) {
        console.error('❌ Failed to load configuration:', err);
      } finally {
        setLoadingConfig(false);
      }
    };
    
    loadConfiguration();
  }, []);

  // Fetch devices from backend
  React.useEffect(() => {
    const fetchDevices = async () => {
      // Check if user is authenticated before making API call
      const token = localStorage.getItem('recyclerToken');
      const auth = localStorage.getItem('recyclerAuth');
      
      if (!token || auth !== 'true') {
        console.error('No valid authentication found');
        setError('Authentication required. Please log in.');
        setIsLoading(false);
        return;
      }
      
      setIsLoading(true);
      setError('');
      try {
        const response = await recyclerAuthService.getAllDevices({
          search: debouncedSearchQuery || undefined,
          brand: brandFilter !== 'all' ? brandFilter : undefined,
          page: currentPage,
          limit: 10, // Fetch 10 devices per page
        });
        
        // Get saved pricing data and selected devices
        const savedPricing = (window as any).__initialPricingData || {};
        const savedSelectedDevices = (window as any).__savedSelectedDevices || [];
        
        console.log('🔍 Checking saved selections:', {
          savedCount: savedSelectedDevices.length,
          savedIds: savedSelectedDevices,
          fetchedDevices: response.data.length
        });
        
        // Transform backend data to match frontend interface
        const transformedDevices = response.data.map((device: any) => {
          const deviceId = device._id;
          const deviceIdStr = String(deviceId);
          const devicePricing = savedPricing[deviceId] || [];
          
          // Use device storage options from backend
          const storageOptions = device.storageOptions && device.storageOptions.length > 0
            ? device.storageOptions
            : [];
          
          // Use device condition options from backend
          const conditionOptions = device.conditionOptions && device.conditionOptions.length > 0
            ? device.conditionOptions
            : [];
          
          // Check if device is in saved selected devices list
          const isSelected = savedSelectedDevices.some((id: any) => {
            const idStr = typeof id === 'object' && id._id ? String(id._id) : String(id);
            return idStr === deviceIdStr;
          });
          
          if (isSelected) {
            console.log(`✓ Device ${device.name} (${deviceIdStr}) is SELECTED`);
          }
          
          return {
            id: deviceId,
            brand: device.brand?.name || device.brand || '',
            model: device.name,
            image: device.image || 'https://via.placeholder.com/100',
            storageOptions,
            conditionOptions,
            networkOptions: device.networkOptions && device.networkOptions.length > 0
              ? device.networkOptions
              : ['Unlocked'],
            selected: isSelected,
            expanded: false,
            pricing: devicePricing,
            activeNetwork: device.networkOptions && device.networkOptions.length > 0
              ? device.networkOptions[0]
              : 'Unlocked',
          };
        });
        
        setDevices(transformedDevices);
        
        // Update pagination info from backend response
        if (response.pagination) {
          setTotalPages(response.pagination.pages);
          setTotalDevices(response.pagination.total);
        } else {
          // Fallback if pagination not in response
          setTotalDevices(transformedDevices.length);
          setTotalPages(1);
        }
      } catch (err: any) {
        console.error('Failed to fetch devices:', err);
        
        // If 401 error, redirect to login
        if (err.response?.status === 401) {
          navigate('/recycler/login');
          return;
        }
        
        setError(err.response?.data?.message || err.message || 'Failed to load devices');
      } finally {
        setIsLoading(false);
        setLoadingConfig(false);
      }
    };

    if (!loadingConfig) {
      fetchDevices();
    }
  }, [debouncedSearchQuery, brandFilter, currentPage, loadingConfig, navigate]);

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

  const handleSelectAll = async () => {
    setIsSelectingAll(true);
    try {
      // Fetch ALL devices from database without pagination
      const response = await recyclerAuthService.getAllDevices({
        search: undefined,
        brand: undefined,
        page: 1,
        limit: 999999, // Fetch all devices
      });
      
      // Get saved pricing data
      const savedPricing = (window as any).__initialPricingData || {};
      
      // Transform ALL devices from backend
      const allDevices = response.data.map((device: any) => {
        const deviceId = device._id;
        const devicePricing = savedPricing[deviceId] || [];
        
        return {
          id: deviceId,
          brand: device.brand?.name || device.brand || '',
          model: device.name,
          image: device.image || 'https://via.placeholder.com/100',
          storageOptions: device.storageOptions || [],
          conditionOptions: device.conditionOptions || [],
          networkOptions: device.networkOptions && device.networkOptions.length > 0
            ? device.networkOptions
            : ['Unlocked'],
          selected: true,
          expanded: false,
          pricing: devicePricing,
          activeNetwork: device.networkOptions && device.networkOptions.length > 0
            ? device.networkOptions[0]
            : 'Unlocked',
        };
      });
      
      // Replace current devices with all selected devices
      setDevices(allDevices);
      
      alert(`✅ Selected all ${allDevices.length} devices from database!`);
    } catch (err: any) {
      console.error('Failed to fetch all devices:', err);
      alert(`❌ Failed to select all devices: ${err.response?.data?.message || err.message}`);
    } finally {
      setIsSelectingAll(false);
    }
  };

  const handleDeselectAll = () => {
    setDevices(devices.map(device => ({ ...device, selected: false })));
  };

  const handleToggleDevice = (deviceId: number) => {
    setDevices(devices.map(device => 
      device.id === deviceId ? { ...device, selected: !device.selected } : device
    ));
  };

  const handleExpandDevice = (deviceId: number) => {
    setDevices(devices.map(device => 
      device.id === deviceId ? { ...device, expanded: !device.expanded } : device
    ));
  };

  const handleActiveNetworkChange = (deviceId: number, network: string) => {
    setDevices(devices.map(device =>
      device.id === deviceId ? { ...device, activeNetwork: network } : device
    ));
  };

  const handlePriceChange = (deviceId: number, condition: string, storage: string, network: string, price: number) => {
    setDevices(devices.map(device => {
      if (device.id === deviceId) {
        const existingPricing = device.pricing.filter(p =>
          !(p.condition === condition && p.storage === storage && p.network === network)
        );
        return {
          ...device,
          pricing: [...existingPricing, { condition, storage, network, price }]
        };
      }
      return device;
    }));
  };

  const getPriceForConditionAndStorage = (device: Device, condition: string, storage: string, network: string): number => {
    const pricing = device.pricing.find(p =>
      p.condition === condition && p.storage === storage && p.network === network
    );
    return pricing ? pricing.price : 0;
  };

  const handleSaveDevice = async (deviceId: number) => {
    const device = devices.find(d => d.id === deviceId);
    
    if (!device || !device.selected) {
      alert('Please select the device first.');
      return;
    }
    
    setIsSaving(true);
    try {
      // Only send pricing for this specific device
      const devicePricing = [{
        deviceId: String(device.id),
        pricing: device.pricing,
      }];
      
      const configData = {
        selectedDevices: [],
        devicePricing,
        enabledStorage,
        enabledConditions,
        enabledNetworks,
      };
      
      console.log('Saving single device:', configData);
      
      const response = await recyclerAuthService.saveDeviceConfiguration(configData);
      
      if (response.success) {
        alert(`✅ Successfully saved ${device.model} configuration!`);
      } else {
        throw new Error(response.message || 'Failed to save configuration');
      }
    } catch (err: any) {
      console.error('Save device error:', err);
      alert(`❌ Failed to save device: ${err.response?.data?.message || err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSave = async () => {
    const selectedDevices = devices.filter(d => d.selected);
    
    if (selectedDevices.length === 0) {
      alert('Please select at least one device to save.');
      return;
    }
    
    setIsSaving(true);
    try {
      // Prepare data for backend (convert IDs to strings)
      const selectedDeviceIds = selectedDevices.map(d => String(d.id));
      const devicePricing = selectedDevices.map(device => ({
        deviceId: String(device.id),
        pricing: device.pricing,
      }));
      
      const configData = {
        selectedDevices: selectedDeviceIds,
        devicePricing,
        enabledStorage,
        enabledConditions,
        enabledNetworks,
      };
      
      console.log('Saving configuration:', configData);
      
      const response = await recyclerAuthService.saveDeviceConfiguration(configData);
      
      if (response.success) {
        alert(`✅ Successfully saved ${response.data.savedCount} device configurations!`);
        if (response.data.errorCount > 0) {
          console.warn('Some devices had errors:', response.data.errors);
        }
      } else {
        throw new Error(response.message || 'Failed to save configuration');
      }
    } catch (err: any) {
      console.error('Save configuration error:', err);
      alert(`❌ Failed to save configuration: ${err.response?.data?.message || err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  // Devices are already filtered by backend, no need for client-side filtering
  const filteredDevices = devices;

  const uniqueBrands = Array.from(new Set(devices.map(d => d.brand).filter(b => b && b.trim() !== '')));
  const selectedCount = devices.filter(d => d.selected).length;
  
  const toggleStorage = (storage: string) => {
    setEnabledStorage(prev => ({ ...prev, [storage]: !prev[storage] }));
  };
  
  const toggleCondition = (condition: string) => {
    setEnabledConditions(prev => ({ ...prev, [condition]: !prev[condition] }));
  };

  const toggleNetwork = (network: string) => {
    setEnabledNetworks(prev => ({ ...prev, [network]: !prev[network] }));
  };
  
  const getEnabledStorageForDevice = (device: Device) => {
    return (device.storageOptions || []).filter(s => enabledStorage[s] !== false);
  };
  
  const getConditionsForDevice = (device: Device) => {
    return (device.conditionOptions || []).filter(c => enabledConditions[c] !== false);
  };

  const getEnabledNetworksForDevice = (device: Device) => {
    return (device.networkOptions || ['Unlocked']).filter(n => enabledNetworks[n] !== false);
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
                    <h1 className="text-xl font-semibold text-white">Devices We Accept</h1>
                    <p className="mt-0.5 text-sm text-night-400">
                      Select devices and configure pricing for different conditions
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
          <div className="max-w-7xl mx-auto">
            {/* Stats and Actions Bar */}
            <div className="relative overflow-hidden bg-night-900 rounded-xl border border-night-800 p-6 mb-6">
              <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-8">
                  <div>
                    <p className="text-sm text-night-400 mb-1">Total devices</p>
                    <div>
                      <p className="text-3xl font-semibold text-white">{totalDevices}</p>
                    </div>
                  </div>
                  <div className="w-px h-12 bg-night-800"></div>
                  <div>
                    <p className="text-sm text-night-400 mb-1">Selected on this page</p>
                    <div>
                      <p className="text-3xl font-semibold text-white">{selectedCount}</p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <button
                    onClick={() => setShowSettings(!showSettings)}
                    className="group flex items-center gap-2 px-5 py-3 bg-night-900 hover:bg-night-800 text-night-200 rounded-lg font-semibold transition-colors text-sm"
                  >
                    <Settings className="w-4 h-4" />
                    Global Settings
                  </button>
                  <button
                    onClick={handleSelectAll}
                    disabled={isSelectingAll}
                    className="flex items-center gap-2 px-5 py-3 bg-night-850 hover:bg-night-800 text-night-50 rounded-lg font-semibold transition-colors text-sm border border-night-700 hover:border-night-500 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSelectingAll ? (
                      <>
                        <div className="w-4 h-4 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
                        Selecting All...
                      </>
                    ) : (
                      <>
                        <CheckSquare className="w-4 h-4" />
                        Select All
                      </>
                    )}
                  </button>
                  <button
                    onClick={handleDeselectAll}
                    className="flex items-center gap-2 px-5 py-3 bg-night-900 hover:bg-night-800 text-night-200 rounded-lg font-semibold transition-colors text-sm"
                  >
                    <Square className="w-4 h-4" />
                    Deselect All
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={selectedCount === 0 || isSaving}
                    className="flex items-center gap-2 px-7 py-3 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold transition-colors text-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isSaving ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save Configuration
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Global Settings Panel */}
            {showSettings && (
              <div className="relative overflow-hidden bg-night-900 rounded-xl border border-night-800 p-8 mb-6">
                <div className="relative z-10">
                  <h3 className="text-xl font-semibold text-night-50 mb-2 flex items-center gap-3">
                    <Settings className="w-5 h-5 text-night-400" />
                    <span className="text-white">Global Settings</span>
                  </h3>
                  <p className="text-sm text-night-300 mb-6 ml-13">Configure settings that apply to all devices</p>
                </div>
                
                <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Storage Options */}
                  <div className="bg-night-900/60 rounded-xl p-6 border border-night-800">
                    <h4 className="text-sm font-semibold text-night-200 mb-4 flex items-center gap-2">
                      Storage Options
                    </h4>
                    <div className="space-y-3">
                      {allStorageOptions.map(storage => (
                        <button
                          key={storage}
                          onClick={() => toggleStorage(storage)}
                          className={`group w-full flex items-center justify-between px-5 py-4 rounded-lg border transition-colors ${
                            enabledStorage[storage]
                              ? 'bg-brand/10 border-brand text-brand'
                              : 'bg-night-850 border-night-800 text-night-500 hover:border-night-600'
                          } `}
                        >
                          <span className="font-semibold text-sm">{storage}</span>
                          {enabledStorage[storage] ? (
                            <ToggleRight className="w-7 h-7 text-brand" />
                          ) : (
                            <ToggleLeft className="w-7 h-7" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Condition Options */}
                  <div className="bg-night-900/60 rounded-xl p-6 border border-night-800">
                    <h4 className="text-sm font-semibold text-night-200 mb-4 flex items-center gap-2">
                      Condition Options
                    </h4>
                    <div className="space-y-3">
                      {allConditions.map(condition => (
                        <button
                          key={condition}
                          onClick={() => toggleCondition(condition)}
                          className={`group w-full flex items-center justify-between px-5 py-4 rounded-lg border transition-colors ${
                            enabledConditions[condition]
                              ? 'bg-brand/10 border-brand text-brand'
                              : 'bg-night-850 border-night-800 text-night-500 hover:border-night-600'
                          } `}
                        >
                          <span className="font-semibold text-sm">{condition}</span>
                          {enabledConditions[condition] ? (
                            <ToggleRight className="w-7 h-7 text-brand" />
                          ) : (
                            <ToggleLeft className="w-7 h-7" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Network Options */}
                  <div className="bg-night-900/60 rounded-xl p-6 border border-night-800">
                    <h4 className="text-sm font-semibold text-night-200 mb-4 flex items-center gap-2">
                      Network Options
                    </h4>
                    <div className="space-y-3">
                      {allNetworkOptions.length === 0 && (
                        <p className="text-xs text-night-500 italic">No network options found. Add devices with network options first.</p>
                      )}
                      {allNetworkOptions.map(network => (
                        <button
                          key={network}
                          onClick={() => toggleNetwork(network)}
                          className={`group w-full flex items-center justify-between px-5 py-4 rounded-lg border transition-colors ${
                            enabledNetworks[network]
                              ? 'bg-brand/10 border-brand text-brand'
                              : 'bg-night-850 border-night-800 text-night-500 hover:border-night-600'
                          } `}
                        >
                          <span className="font-semibold text-sm">{network}</span>
                          {enabledNetworks[network] ? (
                            <ToggleRight className="w-7 h-7 text-brand" />
                          ) : (
                            <ToggleLeft className="w-7 h-7" />
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="relative z-10 mt-6 p-5 bg-night-900 border border-night-700 rounded-xl">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 bg-night-800 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-white font-semibold text-sm">ℹ</span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-night-200 mb-1">Important Note</p>
                      <p className="text-sm text-night-200 leading-relaxed">
                        Disabled options will be hidden from the pricing tables for all devices. 
                        Only enabled storage and condition options will be available for price configuration.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Loading State */}
            {(isLoading || loadingConfig) && (
              <div className="flex items-center justify-center py-20">
                <div className="text-center">
                  <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
                  <p className="text-night-300 font-medium">
                    {loadingConfig ? 'Loading configuration...' : 'Loading devices...'}
                  </p>
                </div>
              </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
              <div className="bg-red-500/10 border border-red-500/25 rounded-xl p-6 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-red-500/15 rounded-lg flex items-center justify-center">
                    <span className="text-white font-semibold">!</span>
                  </div>
                  <div>
                    <p className="font-semibold text-red-200">Error Loading Devices</p>
                    <p className="text-sm text-red-400">{error}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Search and Filter */}
            {!isLoading && !error && (
            <div className="bg-night-900 rounded-xl border border-night-800 p-6 mb-6">
              <div className="flex items-center justify-between mb-4">
                <p className="text-sm text-night-300">
                  Showing <span className="font-semibold text-brand">{devices.length}</span> of <span className="font-semibold">{totalDevices}</span> devices
                </p>
                <p className="text-sm text-night-400">Page {currentPage} of {totalPages}</p>
              </div>
              <div className="flex flex-col md:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-night-400 absolute left-4 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by brand or model..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1); // Reset to page 1 on search
                    }}
                    className="w-full pl-11 pr-4 py-4 bg-night-900 border border-night-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm font-medium"
                  />
                </div>
                <div className="relative w-full md:w-56">
                  <Filter className="w-4 h-4 text-night-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <select
                    value={brandFilter}
                    onChange={(e) => {
                      setBrandFilter(e.target.value);
                      setCurrentPage(1); // Reset to page 1 on filter change
                    }}
                    className="w-full pl-11 pr-10 py-4 bg-night-900 border border-night-800 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm font-semibold appearance-none cursor-pointer"
                  >
                    <option value="all">All Brands</option>
                    {uniqueBrands.map(brand => (
                      <option key={brand} value={brand}>{brand}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
            )}

            {/* Device List */}
            {!isLoading && !error && (
              <div>
                {filteredDevices.length > 0 ? (
                  <div className="space-y-5">
                    {filteredDevices.map((device) => (
                <div
                  key={device.id}
                  className={`group relative overflow-hidden bg-night-900 rounded-xl border transition-colors ${
                    device.selected 
                      ? 'border-brand' 
                      : 'border-night-800 hover:border-night-600'
                  }`}
                >
                  {/* Device Header */}
                  <div className="relative z-10 p-6">
                    <div className="flex items-center gap-5">
                      {/* Checkbox */}
                      <button
                        onClick={() => handleToggleDevice(device.id)}
                        className="flex-shrink-0"
                      >
                        {device.selected ? (
                          <div className="w-7 h-7 bg-night-850 ring-1 ring-inset ring-brand/20 rounded-lg flex items-center justify-center">
                            <CheckSquare className="w-5 h-5 text-brand" />
                          </div>
                        ) : (
                          <Square className="w-7 h-7 text-night-500 hover:text-brand transition-colors" />
                        )}
                      </button>

                      {/* Device Image */}
                      <div className="relative">
                        <div className="w-20 h-20 bg-night-800 rounded-lg flex items-center justify-center flex-shrink-0 p-2">
                          <img 
                            src={device.image} 
                            alt={device.model}
                            className="w-full h-full object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://storage.googleapis.com/atomjuice-product-images/apple/iphone-16-pro/default.png';
                            }}
                          />
                        </div>
                        {device.selected && (
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-night-850 rounded-full flex items-center justify-center">
                            <Check className="w-4 h-4 text-white font-semibold" />
                          </div>
                        )}
                      </div>

                      {/* Device Info */}
                      <div className="flex-1">
                        <h3 className="text-xl font-semibold text-night-50 mb-1">{device.model}</h3>
                        <p className="text-sm font-semibold text-night-400 mb-3">{device.brand}</p>
                        <div className="flex flex-wrap gap-2">
                          {device.storageOptions.map(storage => (
                            <span
                              key={storage}
                              className="px-3 py-1.5 bg-night-900 text-night-200 rounded-lg text-xs font-semibold"
                            >
                              {storage}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Expand Button */}
                      {device.selected && (
                        <button
                          onClick={() => handleExpandDevice(device.id)}
                          className="flex items-center gap-2 px-5 py-3 bg-night-850 hover:bg-night-800 text-night-50 rounded-lg font-semibold transition-colors text-sm border border-night-700"
                        >
                          <span>Configure Pricing</span>
                          {device.expanded ? (
                            <ChevronUp className="w-5 h-5" />
                          ) : (
                            <ChevronDown className="w-5 h-5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Pricing Configuration (Expanded) */}
                  {device.selected && device.expanded && (
                    <div className="relative z-10 px-6 pb-6 border-t border-night-800 pt-6 bg-night-900">
                      <div className="flex items-center gap-3 mb-5">
                        <div>
                          <h4 className="text-lg font-semibold text-night-50">
                            Set Pricing by Network, Storage & Condition
                          </h4>
                          <p className="text-xs text-night-400">Select a network tab, then configure prices for all storage × condition combinations</p>
                        </div>
                      </div>

                      {/* Network Tabs */}
                      {getEnabledNetworksForDevice(device).length > 0 && (
                        <div className="flex gap-2 mb-4 flex-wrap">
                          {getEnabledNetworksForDevice(device).map(network => (
                            <button
                              key={network}
                              onClick={() => handleActiveNetworkChange(device.id, network)}
                              className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                                device.activeNetwork === network
                                  ? 'bg-brand text-night-950 border-brand'
                                  : 'bg-night-900 text-night-300 border-night-800 hover:border-night-600 hover:text-white'
                              }`}
                            >
                              {network}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="overflow-x-auto">
                        <table className="w-full">
                          <thead>
                            <tr className="border-b border-night-800">
                              <th className="text-left py-3 px-4 text-sm font-semibold text-night-300">Condition</th>
                              {getEnabledStorageForDevice(device).map(storage => (
                                <th key={storage} className="text-center py-3 px-4 text-sm font-semibold text-night-300">
                                  {storage}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {getConditionsForDevice(device).map(condition => (
                              <tr key={condition} className="border-b border-night-800">
                                <td className="py-3 px-4">
                                  <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${
                                    condition === 'Like New' || condition === 'Excellent' ? 'bg-brand/15 text-brand' :
                                    condition === 'Good' ? 'bg-night-800 text-night-200' :
                                    condition === 'Fair' ? 'bg-amber-500/15 text-amber-300' :
                                    condition === 'Poor' ? 'bg-amber-500/15 text-amber-300' :
                                    'bg-red-500/15 text-red-300'
                                  }`}>
                                    {condition}
                                  </span>
                                </td>
                                {getEnabledStorageForDevice(device).map(storage => (
                                  <td key={storage} className="py-3 px-4">
                                    <div className="relative">
                                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-night-400 text-sm">£</span>
                                      <input
                                        type="number"
                                        min="0"
                                        step="0.01"
                                        value={getPriceForConditionAndStorage(device, condition, storage, device.activeNetwork)}
                                        onChange={(e) => handlePriceChange(device.id, condition, storage, device.activeNetwork, parseFloat(e.target.value) || 0)}
                                        className="w-full pl-7 pr-3 py-2 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm"
                                        placeholder="0.00"
                                      />
                                    </div>
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                      
                      {/* Individual Save Button */}
                      <div className="mt-6 flex justify-end">
                        <button
                          onClick={() => handleSaveDevice(device.id)}
                          disabled={isSaving}
                          className="flex items-center gap-2 px-6 py-3 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Save className="w-5 h-5" />
                          <span>{isSaving ? 'Saving...' : 'Save This Device'}</span>
                        </button>
                      </div>
                    </div>
                  )}
                </div>
                    ))}
                  </div>
                ) : (
                  /* Empty State */
                  <div className="bg-night-900 rounded-xl border border-night-800 p-16 text-center">
                    <Package className="w-8 h-8 text-night-400 block mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-night-50 mb-2">No devices found</h3>
                    <p className="text-night-400">Try adjusting your search or filter criteria</p>
                  </div>
                )}

                {/* Pagination Controls */}
                {!isLoading && !error && filteredDevices.length > 0 && totalPages > 1 && (
                  <div className="mt-8 flex items-center justify-center gap-2">
                    <button
                      onClick={() => setCurrentPage(1)}
                      disabled={currentPage === 1}
                      className="px-4 py-2 bg-night-900 border border-night-800 rounded-lg font-semibold text-night-200 hover:border-night-600 hover:text-brand disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      First
                    </button>
                    <button
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="px-4 py-2 bg-night-900 border border-night-800 rounded-lg font-semibold text-night-200 hover:border-night-600 hover:text-brand disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Previous
                    </button>
                    
                    {/* Page Numbers */}
                    <div className="flex items-center gap-2">
                      {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                        let pageNum;
                        if (totalPages <= 5) {
                          pageNum = i + 1;
                        } else if (currentPage <= 3) {
                          pageNum = i + 1;
                        } else if (currentPage >= totalPages - 2) {
                          pageNum = totalPages - 4 + i;
                        } else {
                          pageNum = currentPage - 2 + i;
                        }
                        
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setCurrentPage(pageNum)}
                            className={`w-10 h-10 rounded-lg font-semibold transition-colors ${
                              currentPage === pageNum
                                ? 'bg-brand text-night-950'
                                : 'bg-night-900 border border-night-800 text-night-200 hover:border-night-600 hover:text-white'
                            }`}
                          >
                            {pageNum}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 bg-night-900 border border-night-800 rounded-lg font-semibold text-night-200 hover:border-night-600 hover:text-brand disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Next
                    </button>
                    <button
                      onClick={() => setCurrentPage(totalPages)}
                      disabled={currentPage === totalPages}
                      className="px-4 py-2 bg-night-900 border border-night-800 rounded-lg font-semibold text-night-200 hover:border-night-600 hover:text-brand disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Last
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecyclerDevicesAccepted;
