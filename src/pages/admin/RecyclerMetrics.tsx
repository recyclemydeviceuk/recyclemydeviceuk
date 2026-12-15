import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LogOut,
  Search,
  TrendingUp,
  Users,
  Smartphone,
  PoundSterling,
  Package,
  Calendar,
  ArrowUpRight,
  ArrowDownRight,
  Building2,
  Eye,
  Star,
  Award,
  ChevronRight,
  Filter,
  X,
  Mail,
  Phone,
  MapPin,
  Upload,
  CheckCircle2,
  FileText,
} from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
import Pagination from '../../components/Pagination';
import { adminAPI } from '../../services/api';

interface RecyclerMetric {
  id: string;
  companyName: string;
  contactPerson: string;
  status: 'active' | 'inactive';
  totalCustomers: number;
  totalDevicesPurchased: number;
  totalPayout: number;
  averageDevicePrice: number;
  lastPurchaseDate: string;
  growthRate: number;
  topBrands: string[];
  rating: number;
  reviewCount: number;
  businessStatus: string;
  businessActive: boolean;
  logo?: string;
  email: string;
  phone: string;
  address: string;
  description: string;
  sellingPoints: string[];
}

const RecyclerMetrics: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [selectedRecycler, setSelectedRecycler] = useState<RecyclerMetric | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [actionType, setActionType] = useState<'disable' | 'enable'>('disable');
  const [reason, setReason] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [recyclerMetrics, setRecyclerMetrics] = useState<RecyclerMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState({ totalRevenue: 0, totalOrders: 0, totalCustomers: 0, averageRating: 0 });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  useEffect(() => {
    loadRecyclerMetrics();
  }, [searchQuery, statusFilter, pagination.page]);

  const loadRecyclerMetrics = async () => {
    try {
      setLoading(true);
      const params: any = {
        page: pagination.page,
        limit: pagination.limit,
      };
      if (searchQuery) params.search = searchQuery;
      if (statusFilter !== 'all') params.status = statusFilter;
      
      const response: any = await adminAPI.metrics.getRecyclers(params);
      setRecyclerMetrics(response.data.metrics || []);
      setOverview(response.data.overview || { totalRevenue: 0, totalOrders: 0, totalCustomers: 0, averageRating: 0 });
      
      if (response.pagination) {
        setPagination(prev => ({
          ...prev,
          total: response.pagination.total,
          pages: response.pagination.pages,
        }));
      }
    } catch (error) {
      console.error('Error loading recycler metrics:', error);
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

  const handleStatusChange = async () => {
    if (!selectedRecycler || !reason.trim()) {
      alert('Please provide a reason for this action');
      return;
    }

    try {
      setSubmitting(true);
      
      const response: any = actionType === 'disable'
        ? await adminAPI.recyclers.suspend(selectedRecycler.id, reason)
        : await adminAPI.recyclers.activate(selectedRecycler.id, reason);

      if (response?.success) {
        alert(`Partner ${actionType === 'disable' ? 'disabled' : 'enabled'} successfully! Email sent to ${selectedRecycler.email}`);
        setShowReasonModal(false);
        setShowModal(false);
        setReason('');
        loadRecyclerMetrics();
      }
    } catch (error: any) {
      console.error('Status change error:', error);
      alert(error.response?.data?.message || `Failed to ${actionType} partner`);
    } finally {
      setSubmitting(false);
    }
  };

  // All data now comes from backend API via adminAPI.metrics.getRecyclers()

  const filteredMetrics = recyclerMetrics;

  // Use backend overview stats
  const totalCustomers = overview.totalCustomers || 0;
  const totalDevices = overview.totalOrders || 0;
  const totalRevenue = overview.totalRevenue || 0;
  const averagePrice = totalDevices > 0 ? totalRevenue / totalDevices : 0;
  const activeRecyclers = recyclerMetrics.filter(m => m.status === 'active').length;
  const avgRating = overview.averageRating || 0;

  // Find top performer
  const topPerformer = recyclerMetrics.length > 0 
    ? recyclerMetrics.reduce((prev, current) => prev.totalPayout > current.totalPayout ? prev : current)
    : { companyName: 'N/A', totalPayout: 0 };

  return (
    <div className="min-h-screen bg-night-950 lg:flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Enhanced Header */}
        <header className="z-30 lg:sticky lg:top-0 border-b border-night-800 bg-night-950">
          <div className="flex h-[76px] flex-col justify-center px-4 lg:px-8">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-4">
                  <h1 className="text-xl font-semibold text-white">Recycler Metrics & Analytics</h1>
                </div>
                <p className="mt-0.5 text-sm text-night-400">Track partner performance and device purchase statistics</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="text-right mr-4">
                  <p className="text-xs text-night-400">Top Performer</p>
                  <p className="text-sm font-semibold text-brand">{topPerformer.companyName}</p>
                </div>
                <button
                  onClick={handleLogout}
                  className="btn-outline px-4 py-2"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="font-medium text-sm">Logout</span>
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Loading State */}
          {loading && (
            <div className="flex justify-center items-center py-20">
              <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin"></div>
            </div>
          )}

          {!loading && (
          <>
          <div className="max-w-7xl mx-auto">
            {/* Enhanced Aggregate Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-5 mb-8">
              {/* Active Partners */}
              <div className="group relative overflow-hidden bg-night-900 border border-night-800 rounded-xl p-5 transition-colors cursor-pointer">
                <div className="relative z-10">
                  <Building2 className="w-5 h-5 text-night-400 block mb-3" />
                  <p className="text-xs text-night-300 font-medium mb-1">Active Partners</p>
                  <p className="text-3xl font-semibold text-white">{activeRecyclers}</p>
                </div>
              </div>

              {/* Total Customers */}
              <div className="group relative overflow-hidden bg-night-900 border border-night-800 rounded-xl p-5 transition-colors cursor-pointer">
                <div className="relative z-10">
                  <Users className="w-5 h-5 text-night-400 block mb-3" />
                  <p className="text-xs text-night-300 font-medium mb-1">Total Customers</p>
                  <p className="text-3xl font-semibold text-white">{totalCustomers}</p>
                </div>
              </div>

              {/* Devices Purchased */}
              <div className="group relative overflow-hidden bg-night-900 border border-night-800 rounded-xl p-5 transition-colors cursor-pointer">
                <div className="relative z-10">
                  <Smartphone className="w-5 h-5 text-night-400 block mb-3" />
                  <p className="text-xs text-night-300 font-medium mb-1">Devices</p>
                  <p className="text-3xl font-semibold text-white">{totalDevices}</p>
                </div>
              </div>

              {/* Total Revenue */}
              <div className="group relative overflow-hidden bg-night-900 border border-night-800 rounded-xl p-5 transition-colors cursor-pointer">
                <div className="relative z-10">
                  <PoundSterling className="w-5 h-5 text-night-400 block mb-3" />
                  <p className="text-xs text-night-300 font-medium mb-1">Total Payout</p>
                  <p className="text-3xl font-semibold text-white">£{Math.floor(totalRevenue).toLocaleString()}</p>
                </div>
              </div>

              {/* Avg Price */}
              <div className="group relative overflow-hidden bg-night-900 border border-night-700 rounded-xl p-5 transition-colors cursor-pointer">
                <div className="relative z-10">
                  <TrendingUp className="w-5 h-5 text-night-400 block mb-3" />
                  <p className="text-xs text-night-300 font-medium mb-1">Avg Price</p>
                  <p className="text-3xl font-semibold text-white">£{Math.floor(averagePrice)}</p>
                </div>
              </div>

              {/* Avg Rating */}
              <div className="group relative overflow-hidden bg-night-900 border border-night-800 rounded-xl p-5 transition-colors cursor-pointer">
                <div className="relative z-10">
                  <Star className="w-5 h-5 text-night-400 block mb-3" />
                  <p className="text-xs text-night-300 font-medium mb-1">Avg Rating</p>
                  <p className="text-3xl font-semibold text-white">{avgRating.toFixed(1)}</p>
                </div>
              </div>
            </div>

            {/* Search & Filter Bar */}
            <div className="bg-night-900 rounded-xl border border-night-800 p-5 mb-6">
              <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-night-500" />
                  <input
                    type="text"
                    placeholder="Search by company name or contact person..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3.5 bg-night-850 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm"
                  />
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                  <div className="relative">
                    <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-night-500" />
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
                      className="pl-10 pr-8 py-3.5 bg-night-850 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 transition-colors text-sm cursor-pointer appearance-none"
                    >
                      <option value="all">All Status</option>
                      <option value="active">Active</option>
                      <option value="inactive">Inactive</option>
                    </select>
                  </div>
                  <div className="px-4 py-3 bg-night-850 rounded-lg border border-night-700">
                    <p className="text-xs text-night-400">Showing</p>
                    <p className="text-sm font-semibold text-brand">{filteredMetrics.length} of {recyclerMetrics.length}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Recycler Cards Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredMetrics.map((metric) => (
                <div
                  key={metric.id}
                  className="group bg-night-900 rounded-xl border border-night-800 hover:border-night-600 transition-colors overflow-hidden"
                >
                  {/* Card Header */}
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-5">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <Building2 className="w-5 h-5 text-night-400" />
                          <div>
                            <h3 className="text-lg font-semibold text-night-50">{metric.companyName}</h3>
                            <div className="flex items-center gap-2">
                              <span className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                                metric.status === 'active' 
                                  ? 'bg-brand/15 text-brand border border-brand/25' 
                                  : 'bg-night-850 text-night-300 border border-night-800'
                              }`}>
                                {metric.status.charAt(0).toUpperCase() + metric.status.slice(1)}
                              </span>
                              <span className="text-xs text-night-500">•</span>
                              <span className="text-xs text-night-400">{metric.contactPerson}</span>
                            </div>
                          </div>
                        </div>
                      </div>
                      <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg ${
                        metric.growthRate >= 0 
                          ? 'bg-brand/10 text-brand border border-brand/15' 
                          : 'bg-red-500/10 text-red-300 border border-red-500/15'
                      }`}>
                        {metric.growthRate >= 0 ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4" />
                        )}
                        <span className="text-sm font-semibold">{Math.abs(metric.growthRate)}%</span>
                      </div>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-4 gap-3 mb-5">
                      <div className="bg-night-800 rounded-xl p-3 border border-night-700">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Users className="w-3.5 h-3.5 text-night-200" />
                          <p className="text-[10px] font-semibold text-night-200">Customers</p>
                        </div>
                        <p className="text-xl font-semibold text-night-50">{metric.totalCustomers}</p>
                      </div>

                      <div className="bg-night-800 rounded-xl p-3 border border-night-700">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Smartphone className="w-3.5 h-3.5 text-night-200" />
                          <p className="text-[10px] font-semibold text-night-200">Devices</p>
                        </div>
                        <p className="text-xl font-semibold text-night-50">{metric.totalDevicesPurchased}</p>
                      </div>

                      <div className="bg-night-850 rounded-xl p-3 border border-night-700">
                        <div className="flex items-center gap-1.5 mb-1">
                          <PoundSterling className="w-3.5 h-3.5 text-brand" />
                          <p className="text-[10px] font-semibold text-brand">Payout</p>
                        </div>
                        <p className="text-xl font-semibold text-night-50">£{Math.floor(metric.totalPayout).toLocaleString()}</p>
                      </div>

                      <div className="bg-amber-500/10 rounded-xl p-3 border border-amber-500/15">
                        <div className="flex items-center gap-1.5 mb-1">
                          <Award className="w-3.5 h-3.5 text-amber-400" />
                          <p className="text-[10px] font-semibold text-amber-400">Rating</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {metric.rating > 0 ? (
                            <>
                              <p className="text-xl font-semibold text-night-50">{metric.rating.toFixed(1)}</p>
                              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-500" />
                              <p className="text-[10px] text-night-400">({metric.reviewCount})</p>
                            </>
                          ) : (
                            <p className="text-sm text-night-400">No reviews</p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Brands */}
                    <div className="mb-4">
                      <p className="text-xs font-semibold text-night-500 mb-2">Brands:</p>
                      <div className="flex flex-wrap gap-2">
                        {metric.topBrands.map((brand, index) => (
                          <span
                            key={index}
                            className="px-3 py-1.5 rounded-full text-xs font-semibold bg-night-850 text-night-200"
                          >
                            {brand}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Footer */}
                    <div className="flex items-center justify-between pt-4 border-t border-night-800">
                      <div className="flex items-center gap-2 text-xs text-night-400">
                        <Calendar className="w-3.5 h-3.5" />
                        <span>Last: {new Date(metric.lastPurchaseDate).toLocaleDateString('en-GB', { 
                          day: 'numeric', 
                          month: 'short'
                        })}</span>
                      </div>
                      <button 
                        onClick={() => {
                          setSelectedRecycler(metric);
                          setShowModal(true);
                        }}
                        className="flex items-center gap-1.5 px-4 py-2 bg-brand hover:bg-brand-200 text-night-950 rounded-lg text-sm font-semibold transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        <span>View Details</span>
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty State */}
            {filteredMetrics.length === 0 && (
              <div className="bg-night-900 rounded-xl border border-night-800 p-16 text-center">
                <Package className="w-8 h-8 text-night-400 block mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-night-50 mb-2">No recyclers found</h3>
                <p className="text-night-400">Try adjusting your search or filter criteria</p>
              </div>
            )}
          </div>

        {/* Business Details Modal */}
        {showModal && selectedRecycler && (
          <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <div className="bg-night-900 rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="sticky top-0 bg-night-900 border border-night-800 px-8 py-6 rounded-t-lg flex items-center justify-between z-10">
                <div className="flex items-center gap-4">
                  <Building2 className="w-8 h-8 text-night-400" />
                  <div>
                    <h2 className="text-xl font-semibold text-white">{selectedRecycler.companyName}</h2>
                    <p className="text-sm text-brand-200">Business Information</p>
                  </div>
                </div>
                <button
                  onClick={() => setShowModal(false)}
                  className="w-10 h-10 bg-night-800 hover:bg-white/30 rounded-lg flex items-center justify-center transition-colors"
                >
                  <X className="w-5 h-5 text-white" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-8 space-y-6">
                {/* Business Status & Admin Controls */}
                <div className="bg-night-900 rounded-xl p-6 border border-night-700">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-night-50 flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-night-200" />
                      Business Status
                    </h3>
                    <span className={`px-4 py-2 rounded-lg text-sm font-semibold ${selectedRecycler.businessActive ? 'bg-brand/15 text-brand border border-brand/35' : 'bg-red-500/15 text-red-300 border border-red-500/35'}`}>
                      {selectedRecycler.businessActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  <p className="text-night-200 font-semibold">{selectedRecycler.businessStatus}</p>
                  <p className="text-sm text-night-300 mt-2">
                    {selectedRecycler.businessActive ? 'Their business is visible and accepting orders from customers' : 'Business is temporarily paused and not accepting new orders'}
                  </p>

                  {/* Admin Control Section */}
                  <div className="mt-6 pt-6 border-t border-night-700">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <p className="text-sm font-semibold text-night-50 mb-1">Admin Control - Partner Account Status</p>
                        <p className="text-xs text-night-300">Control partner's ability to login and access the system</p>
                      </div>
                      <button
                        onClick={() => {
                          setActionType(selectedRecycler.businessActive ? 'disable' : 'enable');
                          setReason('');
                          setShowReasonModal(true);
                        }}
                        className={`px-6 py-2.5 rounded-lg font-semibold text-sm transition-colors ${
                          selectedRecycler.businessActive
                            ? 'bg-red-500 hover:bg-red-600 text-white'
                            : 'bg-brand hover:bg-brand-200 text-night-950'
                        }`}
                      >
                        {selectedRecycler.businessActive ? 'Disable Partner' : 'Enable Partner'}
                      </button>
                    </div>
                    
                    {/* Warning Message */}
                    <div className={`p-4 rounded-xl border ${
                      selectedRecycler.businessActive 
                        ? 'bg-amber-500/10 border-amber-500/35' 
                        : 'bg-red-500/10 border-red-500/35'
                    }`}>
                      <div className="flex items-start gap-3">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                          selectedRecycler.businessActive 
                            ? 'bg-amber-400' 
                            : 'bg-red-400'
                        }`}>
                          <span className="text-white text-xs font-semibold">!</span>
                        </div>
                        <div>
                          <p className={`text-sm font-semibold mb-1 ${
                            selectedRecycler.businessActive 
                              ? 'text-amber-200' 
                              : 'text-red-200'
                          }`}>
                            {selectedRecycler.businessActive 
                              ? 'Warning: Disabling this partner' 
                              : 'Partner Account Disabled'}
                          </p>
                          <p className={`text-xs ${
                            selectedRecycler.businessActive 
                              ? 'text-amber-300' 
                              : 'text-red-300'
                          }`}>
                            {selectedRecycler.businessActive 
                              ? 'Disabling will immediately prevent them from logging in. They cannot access orders, devices, or any system features. Use this action if the partner violates policies or requires suspension.'
                              : 'This partner cannot login or access the system. Orders and business operations are paused. Enable the account to restore access.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Company Logo Section */}
                <div className="bg-night-900 rounded-xl p-6 border border-night-800">
                  <h3 className="text-lg font-semibold text-night-50 mb-4 flex items-center gap-2">
                    <Upload className="w-5 h-5 text-night-300" />
                    Company Logo
                  </h3>
                  <div className="flex items-center gap-4">
                    <div className="w-24 h-24 bg-night-900 rounded-xl flex items-center justify-center border border-dashed border-night-700">
                      <Building2 className="w-12 h-12 text-night-500" />
                    </div>
                    <div>
                      <p className="text-sm text-night-300">Upload Logo</p>
                      <p className="text-xs text-night-500 mt-1">Recommended: 200x200px, PNG or JPG</p>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="bg-night-900 rounded-xl p-6 border border-night-800">
                  <h3 className="text-lg font-semibold text-night-50 mb-4 flex items-center gap-2">
                    <FileText className="w-5 h-5 text-night-300" />
                    Contact Information
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-semibold text-night-300 mb-2 block">Company Name</label>
                      <input
                        type="text"
                        value={selectedRecycler.companyName}
                        readOnly
                        className="w-full px-4 py-3 bg-night-850 border border-night-800 rounded-lg text-night-50 font-semibold"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-night-300 mb-2 block flex items-center gap-2">
                        <Mail className="w-4 h-4" />
                        Email Address
                      </label>
                      <input
                        type="email"
                        value={selectedRecycler.email}
                        readOnly
                        className="w-full px-4 py-3 bg-night-850 border border-night-800 rounded-lg text-night-50"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-night-300 mb-2 block flex items-center gap-2">
                        <Phone className="w-4 h-4" />
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={selectedRecycler.phone}
                        readOnly
                        className="w-full px-4 py-3 bg-night-850 border border-night-800 rounded-lg text-night-50"
                      />
                    </div>
                    <div>
                      <label className="text-sm font-semibold text-night-300 mb-2 block flex items-center gap-2">
                        <MapPin className="w-4 h-4" />
                        Business Address
                      </label>
                      <input
                        type="text"
                        value={selectedRecycler.address}
                        readOnly
                        className="w-full px-4 py-3 bg-night-850 border border-night-800 rounded-lg text-night-50"
                      />
                    </div>
                  </div>
                </div>

                {/* Company Description */}
                <div className="bg-night-900 rounded-xl p-6 border border-night-800">
                  <h3 className="text-lg font-semibold text-night-50 mb-4">Company Description</h3>
                  <textarea
                    value={selectedRecycler.description}
                    readOnly
                    rows={4}
                    className="w-full px-4 py-3 bg-night-850 border border-night-800 rounded-lg text-night-200 resize-none"
                  />
                  <p className="text-xs text-night-400 mt-2">{selectedRecycler.description.length} characters</p>
                </div>

                {/* Unique Selling Points */}
                <div className="bg-amber-500/10 rounded-xl p-6 border border-amber-500/25">
                  <h3 className="text-lg font-semibold text-night-50 mb-2">Unique Selling Points</h3>
                  <p className="text-sm text-night-300 mb-4">What makes your business stand out? (3 key points)</p>
                  <div className="space-y-3">
                    {selectedRecycler.sellingPoints.map((point, index) => (
                      <div key={index} className="flex items-start gap-3">
                        <div className="w-8 h-8 bg-night-800 rounded-lg flex items-center justify-center flex-shrink-0">
                          <span className="text-white font-semibold text-sm">{index + 1}</span>
                        </div>
                        <input
                          type="text"
                          value={point}
                          readOnly
                          className="flex-1 px-4 py-3 bg-night-900 border border-amber-500/25 rounded-lg text-night-50 font-semibold"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Performance Metrics */}
                <div className="bg-night-900 rounded-xl p-6 border border-night-700">
                  <h3 className="text-lg font-semibold text-night-50 mb-4">Performance Metrics</h3>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="bg-night-900 rounded-xl p-4 border border-night-700">
                      <p className="text-xs text-night-300 mb-1">Rating</p>
                      <div className="flex items-center gap-1">
                        <p className="text-2xl font-semibold text-night-50">{selectedRecycler.rating}</p>
                        <Star className="w-5 h-5 text-amber-400 fill-amber-500" />
                      </div>
                    </div>
                    <div className="bg-night-900 rounded-xl p-4 border border-night-700">
                      <p className="text-xs text-night-300 mb-1">Customers</p>
                      <p className="text-2xl font-semibold text-night-50">{selectedRecycler.totalCustomers}</p>
                    </div>
                    <div className="bg-night-900 rounded-xl p-4 border border-night-700">
                      <p className="text-xs text-night-300 mb-1">Devices</p>
                      <p className="text-2xl font-semibold text-night-50">{selectedRecycler.totalDevicesPurchased}</p>
                    </div>
                    <div className="bg-night-900 rounded-xl p-4 border border-night-700">
                      <p className="text-xs text-night-300 mb-1">Growth</p>
                      <p className={`text-2xl font-semibold ${selectedRecycler.growthRate >= 0 ? 'text-brand' : 'text-red-400'}`}>
                        {selectedRecycler.growthRate > 0 ? '+' : ''}{selectedRecycler.growthRate}%
                      </p>
                    </div>
                  </div>
                </div>

                {/* Action Button */}
                <div className="flex justify-center pt-4">
                  <button
                    onClick={() => setShowModal(false)}
                    className="px-12 py-4 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Pagination */}
        {!loading && recyclerMetrics.length > 0 && pagination.pages > 1 && (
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
        </>
        )}
      </main>

      {/* Reason Input Modal */}
      {showReasonModal && selectedRecycler && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-night-900 rounded-xl max-w-lg w-full">
            {/* Modal Header */}
            <div className={`px-8 py-6 rounded-t-lg ${actionType === 'disable' ? 'bg-red-600' : 'bg-night-900 border border-night-800'}`}>
              <h2 className="text-xl font-semibold text-white">
                {actionType === 'disable' ? 'Disable Partner Account' : 'Enable Partner Account'}
              </h2>
              <p className="text-sm text-white/90 mt-1">
                {actionType === 'disable' 
                  ? 'This will prevent the partner from logging in'
                  : 'This will allow the partner to access the system again'}
              </p>
            </div>

            {/* Modal Content */}
            <div className="p-8">
              <div className="mb-6">
                <p className="text-night-200 mb-2">
                  <strong>Partner:</strong> {selectedRecycler.companyName}
                </p>
                <p className="text-night-200 mb-4">
                  <strong>Email:</strong> {selectedRecycler.email}
                </p>
                <p className="text-sm text-night-300 bg-amber-500/10 border border-amber-500/25 rounded-lg p-3">
                  ⚠️ An email will be sent to the partner with your reason
                </p>
              </div>

              <div className="mb-6">
                <label className="block text-sm font-semibold text-night-50 mb-2">
                  Reason <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder={actionType === 'disable' 
                    ? 'e.g., Policy violation, suspicious activity, requested by partner...'
                    : 'e.g., Issue resolved, verification complete, appeal approved...'}
                  className="w-full px-4 py-3 border border-night-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-brand/40 focus:border-brand/60 resize-none"
                  rows={4}
                  maxLength={500}
                />
                <p className="text-xs text-night-400 mt-1">{reason.length}/500 characters</p>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowReasonModal(false);
                    setReason('');
                  }}
                  className="flex-1 px-6 py-3 bg-night-800 hover:bg-night-800 text-night-50 font-semibold rounded-lg transition-colors"
                  disabled={submitting}
                >
                  Cancel
                </button>
                <button
                  onClick={handleStatusChange}
                  disabled={!reason.trim() || submitting}
                  className={`flex-1 px-6 py-3 font-semibold rounded-lg transition-colors ${
                    actionType === 'disable'
                      ? 'bg-red-500 hover:bg-red-600 text-white disabled:bg-red-500/20'
                      : 'bg-brand hover:bg-brand-200 text-night-950 disabled:bg-brand/20'
                  } disabled:cursor-not-allowed`}
                >
                  {submitting ? 'Processing...' : actionType === 'disable' ? 'Disable Partner' : 'Enable Partner'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      </div>
    </div>
  );
};

export default RecyclerMetrics;
