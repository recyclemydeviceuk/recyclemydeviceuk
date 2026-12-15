import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import StatusText from '../../components/StatusText';
import PanelModal from '../../components/PanelModal';
import PanelDetails from '../../components/PanelDetails';
import PanelHeader from '../../components/PanelHeader';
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

  if (loading) {
    return (
      <div className="min-h-screen bg-night-950 flex">
        <AdminSidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-night-400">Loading…</p>
          </div>
        </div>
      </div>
    );
  }

  if (!applicationData) {
    return (
      <div className="min-h-screen bg-night-950 flex">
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
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title={applicationData.companyName} backTo="/panel/recyclers">
          <StatusText status={applicationData.status} />
        </PanelHeader>

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-2xl">
            <PanelDetails
              items={[
                { label: 'Contact', value: applicationData.name },
                {
                  label: 'Email',
                  value: (
                    <>
                      <a href={`mailto:${applicationData.email}`} className="hover:text-brand">{applicationData.email}</a>
                      {applicationData.emailVerified ? (
                        <span className="text-night-400"> (verified)</span>
                      ) : (
                        <span className="text-yellow-300"> (not verified, they will be asked before their first sign in)</span>
                      )}
                    </>
                  ),
                },
                { label: 'Phone', value: applicationData.phone },
                {
                  label: 'Website',
                  value: applicationData.website && (
                    <a
                      href={/^https?:/.test(applicationData.website) ? applicationData.website : `https://${applicationData.website}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-brand"
                    >
                      {applicationData.website}
                    </a>
                  ),
                },
                { label: 'About', value: <span className="whitespace-pre-line">{applicationData.businessDescription}</span> },
                { label: 'Applied', value: new Date(applicationData.createdAt).toLocaleDateString('en-GB') },
                {
                  label: applicationData.status === 'rejected' ? 'Rejected' : 'Approved',
                  value: applicationData.processedAt && new Date(applicationData.processedAt).toLocaleDateString('en-GB'),
                },
                { label: 'Reason', value: applicationData.rejectionReason },
              ]}
            />

            {applicationData.status === 'pending' && (
              <div className="mt-8 flex gap-3">
                <button type="button" onClick={() => setShowApproveModal(true)} className="btn-accent">Approve</button>
                <button type="button" onClick={() => setShowRejectModal(true)} className="btn-outline">Reject</button>
              </div>
            )}
          </div>
        </main>
      </div>

      {showApproveModal && (
        <PanelModal
          title={`Approve ${applicationData.companyName}?`}
          onClose={() => setShowApproveModal(false)}
          actions={<button type="button" onClick={handleApprove} className="btn-accent !px-5 !py-2">Approve</button>}
        >
          <p className="text-night-300">They will be emailed and can start buying devices.</p>
        </PanelModal>
      )}

      {showRejectModal && (
        <PanelModal
          title={`Reject ${applicationData.companyName}?`}
          onClose={() => {
            setShowRejectModal(false);
            setRejectionReason('');
          }}
          actions={
            <button type="button" onClick={handleReject} disabled={!rejectionReason.trim()} className="btn-accent !px-5 !py-2">
              Reject
            </button>
          }
        >
          <div>
            <label htmlFor="rejection" className="field-label">Reason</label>
            <textarea
              id="rejection"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="field resize-none"
              rows={4}
            />
          </div>
        </PanelModal>
      )}
    </div>
  );
};

export default RecyclerDetails;
