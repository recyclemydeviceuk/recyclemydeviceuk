import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Search, Filter, Eye, LogOut, Download, Mail, Phone, Globe, Clock, CheckCircle, XCircle } from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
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

  const totalApplications = stats.total;
  const pendingApplications = stats.pending;
  const approvedRecyclers = stats.approved;
  const rejectedApplications = stats.rejected;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-amber-500/15 text-amber-300 border-amber-500/35';
      case 'approved':
        return 'bg-brand/15 text-brand border-brand/35';
      case 'rejected':
        return 'bg-red-500/15 text-red-300 border-red-500/35';
      default:
        return 'bg-night-850 text-night-200 border-night-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-4 h-4" />;
      case 'approved':
        return <CheckCircle className="w-4 h-4" />;
      case 'rejected':
        return <XCircle className="w-4 h-4" />;
      default:
        return null;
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
              <div>
                <h1 className="text-xl font-semibold text-white">Recycler Management</h1>
                <p className="mt-0.5 text-sm text-night-400">Review and manage recycler partnership applications</p>
              </div>
              <button
                onClick={handleLogout}
                className="btn-outline px-4 py-2"
              >
                <LogOut className="w-4 h-4" />
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-7xl mx-auto">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-night-300 mb-1">Total Applications</p>
                    <p className="text-3xl font-semibold text-night-50">{totalApplications}</p>
                  </div>
                </div>
              </div>

              <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-night-300 mb-1">Pending Review</p>
                    <p className="text-3xl font-semibold text-night-50">{pendingApplications}</p>
                    <p className="text-xs text-amber-400 mt-1 font-semibold">Needs Attention</p>
                  </div>
                </div>
              </div>

              <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-night-300 mb-1">Approved Partners</p>
                    <p className="text-3xl font-semibold text-night-50">{approvedRecyclers}</p>
                    <p className="text-xs text-brand mt-1 font-semibold">Active</p>
                  </div>
                </div>
              </div>

              <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-night-300 mb-1">Rejected</p>
                    <p className="text-3xl font-semibold text-night-50">{rejectedApplications}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Search and Filters */}
            <div className="bg-night-900 rounded-xl border border-night-800 p-6 mb-6">
              <div className="flex flex-col lg:flex-row gap-4">
                {/* Search Bar */}
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-night-500" />
                  <input
                    type="text"
                    placeholder="Search by company name, contact, email, or phone..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors"
                  />
                </div>

                {/* Status Filter */}
                <div className="flex items-center gap-2">
                  <Filter className="w-5 h-5 text-night-400" />
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="px-4 py-3 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors bg-night-900 cursor-pointer"
                  >
                    <option value="all">All Status</option>
                    <option value="pending">Pending</option>
                    <option value="approved">Approved</option>
                    <option value="rejected">Rejected</option>
                  </select>
                </div>

                {/* Export Button */}
                <button className="flex items-center space-x-2 px-6 py-3 bg-brand hover:bg-brand-200 text-night-950 rounded-lg transition-colors font-semibold whitespace-nowrap">
                  <Download className="w-5 h-5" />
                  <span>Export</span>
                </button>
              </div>
            </div>

            {/* Results Count */}
            <div className="mb-4">
              <p className="text-sm text-night-300">
                Showing <span className="font-semibold text-white">{filteredApplications.length}</span> of <span className="font-semibold text-white">{totalApplications}</span> applications
              </p>
            </div>

            {/* Loading State */}
            {loading && (
              <div className="flex justify-center items-center py-12">
                <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
              </div>
            )}

            {/* Applications List */}
            {!loading && (
            <div className="space-y-4">
              {filteredApplications.map((application) => (
                <div
                  key={application._id}
                  className="bg-night-900 rounded-xl border border-night-800 hover:border-night-600 transition-colors p-6"
                >
                  <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                    {/* Application Info */}
                    <div className="flex-1 space-y-3">
                      {/* Company Name and Status */}
                      <div className="flex items-center gap-3 flex-wrap">
                        <div className="flex items-center gap-2">
                          <Building2 className="w-5 h-5 text-brand" />
                          <h3 className="text-xl font-semibold text-white">{application.companyName}</h3>
                        </div>
                        <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(application.status)}`}>
                          {getStatusIcon(application.status)}
                          {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                        </span>
                      </div>

                      {/* Contact Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-night-800 rounded-lg flex items-center justify-center">
                            <Mail className="w-4 h-4 text-night-200" />
                          </div>
                          <div>
                            <p className="text-xs text-night-400">Contact Person</p>
                            <p className="font-semibold text-white">{application.name}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-night-800 rounded-lg flex items-center justify-center">
                            <Mail className="w-4 h-4 text-night-200" />
                          </div>
                          <div>
                            <p className="text-xs text-night-400">Email</p>
                            <p className="font-medium text-white flex flex-wrap items-center gap-2">
                              {application.email}
                              {application.emailVerified ? (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-brand/15 text-brand"><CheckCircle className="w-3 h-3" />Verified</span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-200"><XCircle className="w-3 h-3" />Not verified</span>
                            )}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-night-800 rounded-lg flex items-center justify-center">
                            <Phone className="w-4 h-4 text-night-200" />
                          </div>
                          <div>
                            <p className="text-xs text-night-400">Phone</p>
                            <p className="font-medium text-white">{application.phone}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-night-800 rounded-lg flex items-center justify-center">
                            <Globe className="w-4 h-4 text-night-200" />
                          </div>
                          <div>
                            <p className="text-xs text-night-400">Website</p>
                            <p className="font-medium text-night-200">{application.website}</p>
                          </div>
                        </div>
                      </div>

                      {/* Business Description Preview */}
                      <div className="bg-night-850 rounded-lg p-3">
                        <p className="text-xs text-night-400 mb-1 font-semibold">Business Description:</p>
                        <p className="text-sm text-night-200 line-clamp-2">{application.businessDescription}</p>
                      </div>

                      {/* Dates */}
                      <div className="flex items-center gap-6 text-xs text-night-400">
                        <div>
                          <span className="font-semibold">Submitted: </span>
                          <span>{new Date(application.createdAt).toLocaleDateString()}</span>
                        </div>
                        {application.processedAt && (
                          <div>
                            <span className="font-semibold">Reviewed: </span>
                            <span>{new Date(application.processedAt).toLocaleDateString()}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* View Button */}
                    <div className="flex items-center gap-2 lg:border-l lg:pl-6 border-night-800">
                      <button
                        onClick={() => navigate(`/panel/recyclers/${application._id}`)}
                        className="flex items-center gap-2 px-6 py-3 bg-brand hover:bg-brand-200 text-night-950 rounded-lg transition-colors font-semibold whitespace-nowrap"
                      >
                        <Eye className="w-5 h-5" />
                        <span>Review</span>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            )}

            {/* Empty State */}
            {filteredApplications.length === 0 && (
              <div className="bg-night-900 rounded-lg border border-night-800 p-12 text-center">
                <Building2 className="w-16 h-16 text-night-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-white mb-2">No applications found</h3>
                <p className="text-night-300">Try adjusting your search or filter criteria</p>
              </div>
            )}

            {/* Pagination */}
            {!loading && filteredApplications.length > 0 && pagination.pages > 1 && (
              <div className="mt-6">
                <Pagination
                  currentPage={pagination.page}
                  totalPages={pagination.pages}
                  totalItems={pagination.total}
                  itemsPerPage={pagination.limit}
                  onPageChange={(page) => setPagination(prev => ({ ...prev, page }))}
                />
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default RecyclerManagement;
