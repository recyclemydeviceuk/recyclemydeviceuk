import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import PanelStats from '../../components/PanelStats';
import PanelHeader from '../../components/PanelHeader';
import Pagination from '../../components/Pagination';
import { adminAPI } from '../../services/api';

interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  postcode: string;
  totalOrders: number;
  totalEarned: number;
  lastOrderDate: string;
  joinedDate: string;
  orderFrequency: string;
  devices: string[];
}

const CustomerManagement: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('totalOrders');
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ totalCustomers: 0, totalPayout: 0, averageOrderValue: 0, repeatCustomers: 0 });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    loadCustomers();
  }, [searchQuery, sortBy, pagination.page]);

  const loadCustomers = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: pagination.page,
        limit: pagination.limit,
      };
      if (searchQuery) params.search = searchQuery;
      if (sortBy) params.sortBy = sortBy;
      
      const response: any = await adminAPI.customers.getAll(params);
      setCustomers(response.data.customers || []);
      setStats(response.data.stats || { totalCustomers: 0, totalPayout: 0, averageOrderValue: 0, repeatCustomers: 0 });
      
      // Update pagination info
      if (response.pagination) {
        setPagination(prev => ({
          ...prev,
          total: response.pagination.total,
          pages: response.pagination.pages,
        }));
      }
    } catch (error) {
      console.error('Error loading customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminEmail');
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('sessionToken');
    navigate('/panel/login');
  };

  const handleExportCSV = () => {
    // Prepare CSV data
    const headers = ['Name', 'Email', 'Phone', 'City', 'Postcode', 'Total Orders', 'Total Earned', 'Last Order Date', 'Member Since', 'Order Frequency'];
    const csvData = filteredCustomers.map(customer => [
      customer.name,
      customer.email,
      customer.phone,
      customer.city,
      customer.postcode,
      customer.totalOrders,
      `£${Math.round(customer.totalEarned)}`,
      customer.lastOrderDate ? new Date(customer.lastOrderDate).toLocaleDateString('en-GB') : 'N/A',
      customer.joinedDate ? new Date(customer.joinedDate).toLocaleDateString('en-GB') : 'N/A',
      customer.orderFrequency,
    ]);

    // Create CSV content
    const csvContent = [
      headers.join(','),
      ...csvData.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Create blob and download
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `customers_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const filteredCustomers = customers;

  // Use backend stats
  const totalCustomers = stats.totalCustomers || 0;
  const totalPayout = stats.totalPayout || 0;
  const repeatCustomers = stats.repeatCustomers || 0;

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Customers" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            {loading ? (
              <p className="py-16 text-center text-night-400">Loading customers…</p>
            ) : (
              <>
            <PanelStats
              items={[
                { label: 'Customers', value: totalCustomers },
                { label: 'Repeat customers', value: repeatCustomers },
                { label: 'Paid out', value: `£${Math.round(totalPayout).toLocaleString()}` },
              ]}
            />

            <div className="flex flex-col gap-3 md:flex-row">
              <input
                type="text"
                placeholder="Search customers"
                aria-label="Search customers"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="field flex-1"
              />
              <select
                value={sortBy}
                aria-label="Sort by"
                onChange={(e) => setSortBy(e.target.value)}
                className="field md:w-44"
              >
                <option value="totalOrders">Most sales</option>
                <option value="totalEarned">Most earned</option>
                <option value="name">Name</option>
              </select>
              <button type="button" onClick={handleExportCSV} className="btn-outline">
                Export
              </button>
            </div>

            {filteredCustomers.length === 0 && <p className="py-16 text-center text-night-400">No customers found.</p>}

            <ul className="mt-4 divide-y divide-white/[0.06]">
              {filteredCustomers.map((customer) => (
                <li key={customer.id} className="flex flex-wrap items-center gap-x-5 gap-y-1.5 py-4 sm:flex-nowrap">
                  <div className="min-w-[80%] flex-1 sm:min-w-0">
                    <p className="truncate font-medium text-white">{customer.name}</p>
                    <p className="mt-0.5 truncate text-sm text-night-400">{customer.email}</p>
                  </div>
                  <p className="text-sm text-night-300">
                    {customer.totalOrders} {customer.totalOrders === 1 ? 'order' : 'orders'}
                  </p>
                  <p className="font-semibold text-white sm:w-20 sm:text-right">£{Math.round(customer.totalEarned).toLocaleString()}</p>
                  <button
                    type="button"
                    onClick={() => navigate(`/panel/customers/${customer.id}`)}
                    className="text-sm text-brand hover:text-brand-200"
                  >
                    View
                  </button>
                </li>
              ))}
            </ul>

            <Pagination
              currentPage={pagination.page}
              totalPages={pagination.pages}
              onPageChange={(page) => setPagination((prev) => ({ ...prev, page }))}
            />
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default CustomerManagement;
