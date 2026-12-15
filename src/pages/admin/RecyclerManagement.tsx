import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import StatusText from '../../components/StatusText';
import PanelStats from '../../components/PanelStats';
import PanelHeader from '../../components/PanelHeader';
import Pagination from '../../components/Pagination';
import { adminAPI } from '../../services/api';

interface RecyclerApplication {
  _id: string;
  companyName: string;
  name: string;
  email: string;
  phone: string;
  website: string;
  businessDescription: string;
  status: 'pending' | 'approved' | 'rejected';
  emailVerified?: boolean;
  createdAt: string;
  processedAt?: string;
  processedBy?: { email: string };
}

const RecyclerManagement: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [applications, setApplications] = useState<RecyclerApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, pending: 0, approved: 0, rejected: 0 });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    loadApplications();
    loadStats();
  }, [statusFilter, searchQuery, pagination.page]);

  const loadApplications = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: pagination.page,
        limit: pagination.limit,
      };
      if (statusFilter !== 'all') params.status = statusFilter;
      if (searchQuery) params.search = searchQuery;
      
      const response: any = await adminAPI.recyclerApplications.getAll(params);
      setApplications(response.data);
      
      if (response.pagination) {
        setPagination(prev => ({
          ...prev,
          total: response.pagination.total,
          pages: response.pagination.pages,
        }));
      }
    } catch (error) {
      console.error('Error loading applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadStats = async () => {
    try {
      const response: any = await adminAPI.recyclerApplications.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading stats:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminAuth');
    localStorage.removeItem('adminEmail');
    sessionStorage.removeItem('adminToken');
    sessionStorage.removeItem('sessionToken');
    navigate('/panel/login');
  };

  const filteredApplications = applications;

  const pendingApplications = stats.pending;
  const approvedRecyclers = stats.approved;
  const rejectedApplications = stats.rejected;

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Recyclers" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            <PanelStats
              items={[
                { label: 'Pending', value: pendingApplications },
                { label: 'Approved', value: approvedRecyclers },
                { label: 'Rejected', value: rejectedApplications },
              ]}
            />

            <div className="flex flex-col gap-3 md:flex-row">
              <input
                type="text"
                placeholder="Search recyclers"
                aria-label="Search recyclers"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="field flex-1"
              />
              <select
                value={statusFilter}
                aria-label="Status"
                onChange={(e) => setStatusFilter(e.target.value)}
                className="field md:w-44"
              >
                <option value="all">All statuses</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>

            {loading && <p className="py-16 text-center text-night-400">Loading recyclers…</p>}

            {!loading && filteredApplications.length === 0 && <p className="py-16 text-center text-night-400">No recyclers found.</p>}

            {!loading && (
              <ul className="mt-4 divide-y divide-white/[0.06]">
                {filteredApplications.map((application) => (
                  <li key={application._id} className="flex flex-wrap items-center gap-x-5 gap-y-1.5 py-4 sm:flex-nowrap">
                    <div className="min-w-[80%] flex-1 sm:min-w-0">
                      <p className="truncate font-medium text-white">{application.companyName}</p>
                      <p className="mt-0.5 truncate text-sm text-night-400">
                        {application.email}
                        {!application.emailVerified && <span className="text-yellow-300"> (not verified)</span>}
                      </p>
                    </div>
                    <StatusText status={application.status} />
                    <button
                      type="button"
                      onClick={() => navigate(`/panel/recyclers/${application._id}`)}
                      className="text-sm text-brand hover:text-brand-200"
                    >
                      {application.status === 'pending' ? 'Review' : 'View'}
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

export default RecyclerManagement;
