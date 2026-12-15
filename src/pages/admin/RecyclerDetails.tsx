import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Building2, Mail, Phone, Globe, CheckCircle, XCircle, Calendar, User } from 'lucide-react';
import AdminSidebar from '../../components/AdminSidebar';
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
  emailVerifiedAt?: string;
  createdAt: string;
  processedAt?: string;
  processedBy?: { email: string };
  rejectionReason?: string;
}

const RecyclerDetails: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [loading, setLoading] = useState(true);
  const [applicationData, setApplicationData] = useState<RecyclerApplication | null>(null);
  const [showApproveModal, setShowApproveModal] = useState(false);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  useEffect(() => {
    const loadApplicationData = async () => {
      if (!id) return;
      
      try {
        const response: any = await adminAPI.recyclerApplications.getById(id);
        setApplicationData(response.data);
      } catch (error) {
        console.error('Error loading application:', error);
      } finally {
        setLoading(false);
      }
    };

    loadApplicationData();
  }, [id]);

  const handleApprove = async () => {
    if (!id) return;
    
    try {
      await adminAPI.recyclerApplications.approve(id);
      setShowApproveModal(false);
      setTimeout(() => {
        navigate('/panel/recyclers');
      }, 1000);
    } catch (error: any) {
      console.error('Error approving application:', error);
      alert(error?.message || 'Failed to approve application');
    }
  };

  const handleReject = async () => {
    if (!id || !rejectionReason.trim()) return;
    
    try {
      await adminAPI.recyclerApplications.reject(id, rejectionReason);
      setShowRejectModal(false);
      setRejectionReason('');
      setTimeout(() => {
        navigate('/panel/recyclers');
      }, 1000);
    } catch (error: any) {
      console.error('Error rejecting application:', error);
      alert(error?.message || 'Failed to reject application');
    }
  };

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

  if (loading) {
    return (
      <div className="min-h-screen bg-night-950 lg:flex">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-brand border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-night-300">Loading application details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!applicationData) {
    return (
      <div className="min-h-screen bg-night-950 lg:flex">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-night-300">Application not found</p>
          </div>
        </div>
      </div>
    );
  }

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
                  onClick={() => navigate('/panel/recyclers')}
                  className="p-2 hover:bg-white/[0.07] rounded-lg transition-colors"
                >
                  <ArrowLeft className="w-5 h-5 text-night-300" />
                </button>
                <div>
                  <h1 className="text-xl font-semibold text-white">Recycler Application Review</h1>
                  <p className="mt-0.5 text-sm text-night-400">{applicationData.companyName}</p>
                </div>
              </div>
              <span className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border ${getStatusColor(applicationData.status)}`}>
                {applicationData.status === 'pending' && <Calendar className="w-4 h-4" />}
                {applicationData.status === 'approved' && <CheckCircle className="w-4 h-4" />}
                {applicationData.status === 'rejected' && <XCircle className="w-4 h-4" />}
                {applicationData.status.charAt(0).toUpperCase() + applicationData.status.slice(1)}
              </span>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="max-w-5xl mx-auto space-y-6">
            {/* Company Information */}
            <div className="bg-night-900 rounded-xl border border-night-800 overflow-hidden">
              <div className="bg-night-900 border border-night-800 px-6 py-4">
                <div className="flex items-center space-x-3">
                  <Building2 className="w-5 h-5 text-night-400" />
                  <h2 className="text-lg font-semibold text-white">Company Information</h2>
                </div>
              </div>
              <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-night-200 mb-2">Company Name</label>
                  <div className="flex items-center space-x-2">
                    <Building2 className="w-5 h-5 text-night-500" />
                    <p className="text-lg font-semibold text-white">{applicationData.companyName}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Contact Person</label>
                  <div className="flex items-center space-x-2">
                    <User className="w-5 h-5 text-night-500" />
                    <p className="text-white font-semibold">{applicationData.name}</p>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Email Address</label>
                  <div className="flex items-center space-x-2">
                    <Mail className="w-5 h-5 text-night-500" />
                    <a href={`mailto:${applicationData.email}`} className="text-night-200 hover:text-white font-medium">
                      {applicationData.email}
                    </a>
                    {applicationData.emailVerified ? (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-brand/15 text-brand"><CheckCircle className="w-3 h-3" />Verified</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-200"><XCircle className="w-3 h-3" />Not verified</span>
                    )}
                  </div>
                  {!applicationData.emailVerified && applicationData.status === 'pending' && (
                    <p className="mt-1 text-xs text-amber-300">
                      The applicant has not entered the code sent to this email yet. If approved, they will be asked to verify it before their first login.
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Phone Number</label>
                  <div className="flex items-center space-x-2">
                    <Phone className="w-5 h-5 text-night-500" />
                    <a href={`tel:${applicationData.phone}`} className="text-white font-medium">
                      {applicationData.phone}
                    </a>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-night-200 mb-2">Website</label>
                  <div className="flex items-center space-x-2">
                    <Globe className="w-5 h-5 text-night-500" />
                    <a 
                      href={`https://${applicationData.website}`} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="text-night-200 hover:text-white font-medium"
                    >
                      {applicationData.website}
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Business Description */}
            <div className="bg-night-900 rounded-xl border border-night-800 overflow-hidden">
              <div className="bg-night-900 border border-night-800 px-6 py-4">
                <div className="flex items-center space-x-3">
                  <Building2 className="w-5 h-5 text-night-400" />
                  <h2 className="text-lg font-semibold text-white">Business Description</h2>
                </div>
              </div>
              <div className="p-6">
                <div className="prose max-w-none">
                  <p className="text-night-200 whitespace-pre-line leading-relaxed">
                    {applicationData.businessDescription}
                  </p>
                </div>
              </div>
            </div>

            {/* Application Timeline */}
            <div className="bg-night-900 rounded-xl border border-night-800 overflow-hidden">
              <div className="bg-night-900 border border-night-800 px-6 py-4">
                <div className="flex items-center space-x-3">
                  <Calendar className="w-5 h-5 text-night-400" />
                  <h2 className="text-lg font-semibold text-white">Application Timeline</h2>
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="flex items-center space-x-4">
                  <Calendar className="w-5 h-5 text-night-400" />
                  <div>
                    <p className="text-sm font-semibold text-night-200">Application Submitted</p>
                    <p className="text-lg font-semibold text-white">{new Date(applicationData.createdAt).toLocaleDateString()}</p>
                  </div>
                </div>

                {applicationData.processedAt && (
                  <div className="flex items-center space-x-4">
                    <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      applicationData.status === 'approved' ? 'bg-brand/15' : 'bg-red-500/15'
                    }`}>
                      {applicationData.status === 'approved' ? (
                        <CheckCircle className="w-6 h-6 text-brand" />
                      ) : (
                        <XCircle className="w-6 h-6 text-red-400" />
                      )}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-night-200">
                        Application {applicationData.status === 'approved' ? 'Approved' : 'Rejected'}
                      </p>
                      <p className="text-lg font-semibold text-white">{new Date(applicationData.processedAt).toLocaleDateString()}</p>
                      {applicationData.processedBy && (
                        <p className="text-sm text-night-400">by {applicationData.processedBy.email}</p>
                      )}
                    </div>
                  </div>
                )}

                {applicationData.rejectionReason && (
                  <div className="mt-4 p-4 bg-red-500/10 border border-red-500/25 rounded-xl">
                    <p className="text-sm font-semibold text-red-300 mb-1">Rejection Reason:</p>
                    <p className="text-sm text-red-400">{applicationData.rejectionReason}</p>
                  </div>
                )}
              </div>
            </div>

            {/* Action Buttons */}
            {applicationData.status === 'pending' && (
              <div className="bg-night-900 rounded-xl border border-night-800 p-6">
                <h3 className="text-lg font-semibold text-white mb-4">Review Actions</h3>
                <div className="flex flex-col sm:flex-row gap-4">
                  <button
                    onClick={() => setShowApproveModal(true)}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-brand hover:bg-brand-200 text-night-950 rounded-lg transition-colors font-semibold text-lg"
                  >
                    <CheckCircle className="w-6 h-6" />
                    <span>Approve Application</span>
                  </button>
                  <button
                    onClick={() => setShowRejectModal(true)}
                    className="flex-1 flex items-center justify-center gap-2 px-6 py-4 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors font-semibold text-lg"
                  >
                    <XCircle className="w-6 h-6" />
                    <span>Reject Application</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Approve Modal */}
      {showApproveModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-night-900 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <CheckCircle className="w-5 h-5 text-night-400" />
              <h3 className="text-xl font-semibold text-white">Approve Application</h3>
            </div>
            <p className="text-night-300 mb-6">
              Are you sure you want to approve <span className="font-semibold text-white">{applicationData.companyName}</span> as a recycler partner? 
              They will be notified via email and can start accepting devices.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowApproveModal(false)}
                className="flex-1 px-4 py-3 bg-night-800 hover:bg-night-800 text-night-50 rounded-lg font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleApprove}
                className="flex-1 px-4 py-3 bg-brand hover:bg-brand-200 text-night-950 rounded-lg font-semibold transition-colors"
              >
                Yes, Approve
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reject Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-night-900 rounded-xl max-w-md w-full p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-red-500/15 rounded-lg flex items-center justify-center">
                <XCircle className="w-6 h-6 text-red-400" />
              </div>
              <h3 className="text-xl font-semibold text-white">Reject Application</h3>
            </div>
            <p className="text-night-300 mb-4">
              Please provide a reason for rejecting <span className="font-semibold text-white">{applicationData.companyName}</span>'s application.
            </p>
            <textarea
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="Enter rejection reason..."
              className="w-full px-4 py-3 border border-night-800 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500/40 focus:border-red-400/60 transition-colors resize-none"
              rows={4}
            />
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => {
                  setShowRejectModal(false);
                  setRejectionReason('');
                }}
                className="flex-1 px-4 py-3 bg-night-800 hover:bg-night-800 text-night-50 rounded-lg font-semibold transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleReject}
                disabled={!rejectionReason.trim()}
                className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Yes, Reject
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RecyclerDetails;
