import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { recyclerAuthService } from '../../services/recyclerAuth';
import RecyclerSidebar from '../../components/RecyclerSidebar';
import PanelHeader from '../../components/PanelHeader';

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
    <div className="min-h-screen bg-night-950 flex">
      <RecyclerSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Devices we accept" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            {/* Search and actions */}
            {!isLoading && !error && (
              <>
                <div className="flex flex-col gap-3 md:flex-row">
                  <input
                    type="text"
                    placeholder="Search by brand or model"
                    aria-label="Search devices"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setCurrentPage(1); // Reset to page 1 on search
                    }}
                    className="field flex-1"
                  />
                  <select
                    value={brandFilter}
                    aria-label="Brand"
                    onChange={(e) => {
                      setBrandFilter(e.target.value);
                      setCurrentPage(1); // Reset to page 1 on filter change
                    }}
                    className="field md:w-44"
                  >
                    <option value="all">All brands</option>
                    {uniqueBrands.map((brand) => (
                      <option key={brand} value={brand}>{brand}</option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={selectedCount === 0 || isSaving}
                    className="btn-accent"
                  >
                    {isSaving ? 'Saving…' : 'Save'}
                  </button>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-night-400">
                  <span className="mr-auto">
                    {totalDevices} devices, {selectedCount} selected on this page
                  </span>
                  <button type="button" onClick={handleSelectAll} disabled={isSelectingAll} className="text-night-200 hover:text-brand disabled:opacity-50">
                    {isSelectingAll ? 'Selecting…' : 'Select all'}
                  </button>
                  <button type="button" onClick={handleDeselectAll} className="text-night-200 hover:text-brand">
                    Clear
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSettings(!showSettings)}
                    aria-expanded={showSettings}
                    className="text-night-200 hover:text-brand"
                  >
                    Options
                  </button>
                </div>
              </>
            )}

            {/* Options that apply to every device */}
            {showSettings && (
              <div className="mt-5 space-y-5 rounded-2xl border border-white/[0.08] p-6">
                <p className="text-sm text-night-300">Turn off anything you don&apos;t buy. It will be hidden from your price tables.</p>
                <div>
                  <p className="text-sm text-night-400">Storage</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {allStorageOptions.map((storage) => (
                      <button
                        key={storage}
                        type="button"
                        onClick={() => toggleStorage(storage)}
                        aria-pressed={Boolean(enabledStorage[storage])}
                        className={`pill ${enabledStorage[storage] ? 'pill-on' : 'pill-off'}`}
                      >
                        {storage}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-night-400">Condition</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {allConditions.map((condition) => (
                      <button
                        key={condition}
                        type="button"
                        onClick={() => toggleCondition(condition)}
                        aria-pressed={Boolean(enabledConditions[condition])}
                        className={`pill ${enabledConditions[condition] ? 'pill-on' : 'pill-off'}`}
                      >
                        {condition}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-night-400">Network</p>
                  {allNetworkOptions.length === 0 && (
                    <p className="mt-2 text-sm text-night-500">No network options yet.</p>
                  )}
                  <div className="mt-2 flex flex-wrap gap-2">
                    {allNetworkOptions.map((network) => (
                      <button
                        key={network}
                        type="button"
                        onClick={() => toggleNetwork(network)}
                        aria-pressed={Boolean(enabledNetworks[network])}
                        className={`pill ${enabledNetworks[network] ? 'pill-on' : 'pill-off'}`}
                      >
                        {network}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {(isLoading || loadingConfig) && <p className="py-16 text-center text-night-400">Loading devices…</p>}

            {error && !isLoading && <p role="alert" className="py-16 text-center text-red-300">{error}</p>}

            {/* Device list */}
            {!isLoading && !error && (
              <div className="mt-4">
                {filteredDevices.length > 0 ? (
                  <ul className="divide-y divide-white/[0.06]">
                    {filteredDevices.map((device) => (
                      <li key={device.id} className="py-4">
                        <div className="flex items-center gap-4">
                          <input
                            type="checkbox"
                            checked={Boolean(device.selected)}
                            onChange={() => handleToggleDevice(device.id)}
                            aria-label={`Accept ${device.model}`}
                            className="h-5 w-5 flex-shrink-0 cursor-pointer accent-brand"
                          />
                          <img
                            src={device.image}
                            alt=""
                            className="h-12 w-12 flex-shrink-0 object-contain"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src = 'https://storage.googleapis.com/atomjuice-product-images/apple/iphone-16-pro/default.png';
                            }}
                          />
                          <p className="min-w-0 flex-1 truncate font-medium text-white">{device.model}</p>
                          {device.selected && (
                            <button
                              type="button"
                              onClick={() => handleExpandDevice(device.id)}
                              aria-expanded={Boolean(device.expanded)}
                              className="text-sm text-brand hover:text-brand-200"
                            >
                              {device.expanded ? 'Close' : 'Set prices'}
                            </button>
                          )}
                        </div>

                        {/* Price table */}
                        {device.selected && device.expanded && (
                          <div className="mt-5 rounded-2xl border border-white/[0.08] p-5">
                            {getEnabledNetworksForDevice(device).length > 1 && (
                              <div className="mb-4 flex flex-wrap gap-2">
                                {getEnabledNetworksForDevice(device).map((network) => (
                                  <button
                                    key={network}
                                    type="button"
                                    onClick={() => handleActiveNetworkChange(device.id, network)}
                                    className={`pill ${device.activeNetwork === network ? 'pill-on' : 'pill-off'}`}
                                  >
                                    {network}
                                  </button>
                                ))}
                              </div>
                            )}

                            <div className="overflow-x-auto">
                              <table className="w-full text-sm">
                                <thead>
                                  <tr className="text-left text-night-400">
                                    <th className="py-2 pr-4 font-medium">Condition</th>
                                    {getEnabledStorageForDevice(device).map((storage) => (
                                      <th key={storage} className="px-2 py-2 font-medium">{storage}</th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {getConditionsForDevice(device).map((condition) => (
                                    <tr key={condition}>
                                      <td className="whitespace-nowrap py-2 pr-4 text-white">{condition}</td>
                                      {getEnabledStorageForDevice(device).map((storage) => (
                                        <td key={storage} className="min-w-28 px-2 py-2">
                                          <div className="relative">
                                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-night-400">£</span>
                                            <input
                                              type="number"
                                              min="0"
                                              step="0.01"
                                              aria-label={`${device.model} ${storage} ${condition} price`}
                                              value={getPriceForConditionAndStorage(device, condition, storage, device.activeNetwork)}
                                              onChange={(e) => handlePriceChange(device.id, condition, storage, device.activeNetwork, parseFloat(e.target.value) || 0)}
                                              className="field !py-2 !pl-7 !pr-2"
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

                            <button
                              type="button"
                              onClick={() => handleSaveDevice(device.id)}
                              disabled={isSaving}
                              className="btn-accent mt-4 !px-5 !py-2"
                            >
                              {isSaving ? 'Saving…' : 'Save prices'}
                            </button>
                          </div>
                        )}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="py-16 text-center text-night-400">No devices found.</p>
                )}

                {filteredDevices.length > 0 && totalPages > 1 && (
                  <div className="mt-6 flex items-center justify-between text-sm text-night-400">
                    <button
                      type="button"
                      onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="text-night-200 hover:text-brand disabled:text-night-600"
                    >
                      Previous
                    </button>
                    <span>Page {currentPage} of {totalPages}</span>
                    <button
                      type="button"
                      onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="text-night-200 hover:text-brand disabled:text-night-600"
                    >
                      Next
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
