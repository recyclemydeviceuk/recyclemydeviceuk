import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import StatusText from '../../components/StatusText';
import PanelHeader from '../../components/PanelHeader';
import Pagination from '../../components/Pagination';
import { adminAPI } from '../../services/api';

interface Device {
  _id: string;
  name: string;
  brand: {
    _id: string;
    name: string;
  };
  category: string;
  image: string;
  status: 'active' | 'inactive' | 'discontinued';
  storageOptions: string[];
  conditionOptions: string[];
  createdAt: string;
  updatedAt: string;
}

const Devices: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedBrand, setSelectedBrand] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminEmail');
    sessionStorage.removeItem('adminToken');
    navigate('/panel/login');
  };

  // Fetch devices from backend
  const fetchDevices = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {
        page: pagination.page,
        limit: pagination.limit,
      };
      if (selectedBrand !== 'All') params.brand = selectedBrand;
      if (selectedStatus !== 'All') params.status = selectedStatus;
      if (searchQuery) params.search = searchQuery;
      
      console.log('🔄 Fetching devices with params:', params);
      const response: any = await adminAPI.devices.getAll(params);
      console.log('📱 Devices API Response:', response);
      
      const devicesList = response.data || response.devices || [];
      console.log('📋 Devices list:', devicesList);
      console.log('✅ Total devices found:', devicesList.length);
      
      setDevices(Array.isArray(devicesList) ? devicesList : []);
      
      // Update pagination info
      if (response.pagination) {
        setPagination({
          page: response.pagination.page,
          limit: response.pagination.limit,
          total: response.pagination.total,
          pages: response.pagination.pages,
        });
      }
    } catch (err: any) {
      console.error('❌ Error fetching devices:', err);
      console.error('Error details:', err.response?.data || err.message);
      setError(err.message || 'Failed to load devices');
    } finally {
      setLoading(false);
    }
  };

  // Delete device
  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete "${name}"?`)) {
      return;
    }

    try {
      setDeleting(id);
      await adminAPI.devices.delete(id);
      setDevices(devices.filter(d => d._id !== id));
    } catch (err: any) {
      console.error('Error deleting device:', err);
      alert(err.message || 'Failed to delete device');
    } finally {
      setDeleting(null);
    }
  };

  // Fetch data on mount and when filters or page change
  useEffect(() => {
    fetchDevices();
  }, [selectedBrand, selectedStatus, searchQuery, pagination.page]);

  const statuses = ['All', 'active', 'inactive', 'discontinued'];

  // Get unique brands from devices
  const uniqueBrands = ['All', ...Array.from(new Set(devices.map(d => d.brand?.name).filter(Boolean)))];

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Devices" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            <div className="flex flex-col gap-3 md:flex-row">
              <input
                type="text"
                placeholder="Search devices"
                aria-label="Search devices"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="field flex-1"
              />
              <select
                value={selectedBrand}
                aria-label="Brand"
                onChange={(e) => setSelectedBrand(e.target.value)}
                className="field md:w-44"
              >
                {uniqueBrands.map((brand) => (
                  <option key={brand} value={brand}>{brand === 'All' ? 'All brands' : brand}</option>
                ))}
              </select>
              <select
                value={selectedStatus}
                aria-label="Status"
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="field md:w-44"
              >
                <option value="All">All statuses</option>
                {statuses.slice(1).map((status) => (
                  <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
                ))}
              </select>
              <button type="button" onClick={() => navigate('/panel/devices/add')} className="btn-accent">
                Add device
              </button>
            </div>

            {loading && <p className="py-16 text-center text-night-400">Loading devices…</p>}

            {error && !loading && (
              <div role="alert" className="py-16 text-center">
                <p className="text-red-300">{error}</p>
                <button type="button" onClick={fetchDevices} className="btn-outline mt-5">Try again</button>
              </div>
            )}

            {!loading && !error && devices.length === 0 && <p className="py-16 text-center text-night-400">No devices found.</p>}

            {!loading && !error && (
              <ul className="mt-4 divide-y divide-white/[0.06]">
                {devices.map((device) => (
                  <li key={device._id} className="flex flex-wrap items-center gap-x-5 gap-y-1.5 py-4 sm:flex-nowrap">
                    <img
                      src={device.image}
                      alt=""
                      className="h-12 w-12 flex-shrink-0 object-contain"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://storage.googleapis.com/atomjuice-product-images/apple/iphone-16-pro/default.png';
                      }}
                    />
                    <p className="min-w-[80%] flex-1 sm:min-w-0 truncate font-medium text-white">{device.name}</p>
                    {device.status !== 'active' && <StatusText status={device.status} />}
                    <button
                      type="button"
                      onClick={() => navigate(`/panel/devices/edit/${device._id}`)}
                      className="text-sm text-brand hover:text-brand-200"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(device._id, device.name)}
                      disabled={deleting === device._id}
                      className="text-sm text-night-400 hover:text-red-300 disabled:opacity-50"
                    >
                      {deleting === device._id ? 'Deleting…' : 'Delete'}
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
            />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Devices;
