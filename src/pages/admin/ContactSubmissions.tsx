import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import AdminSidebar from '../../components/AdminSidebar';
import PanelModal from '../../components/PanelModal';
import StatusText from '../../components/StatusText';
import PanelStats from '../../components/PanelStats';
import PanelHeader from '../../components/PanelHeader';
import Pagination from '../../components/Pagination';
import { adminAPI } from '../../services/api';

interface ContactSubmission {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  subject?: string;
  message: string;
  category?: string;
  status: 'new' | 'in_progress' | 'resolved' | 'closed';
  isRead?: boolean;
  readAt?: string;
  response?: string;
  respondedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface ContactStats {
  totalContacts: number;
  unreadContacts: number;
  pendingContacts: number;
  repliedContacts: number;
}

const ContactSubmissions: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedSubmission, setSelectedSubmission] = useState<ContactSubmission | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [showReplyModal, setShowReplyModal] = useState(false);
  const [replyMessage, setReplyMessage] = useState('');
  const [replySending, setReplySending] = useState(false);
  const [submissions, setSubmissions] = useState<ContactSubmission[]>([]);
  const [stats, setStats] = useState<ContactStats>({
    totalContacts: 0,
    unreadContacts: 0,
    pendingContacts: 0,
    repliedContacts: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  });

  const handleLogout = () => {
    sessionStorage.removeItem('adminAuth');
    sessionStorage.removeItem('adminEmail');
    sessionStorage.removeItem('adminToken');
    navigate('/panel/login');
  };

  // Fetch contact submissions
  const fetchSubmissions = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const params: any = {
        page: pagination.page,
        limit: pagination.limit,
      };
      if (statusFilter !== 'all') {
        params.status = statusFilter;
      }
      if (searchQuery) {
        params.search = searchQuery;
      }
      
      const response: any = await adminAPI.contacts.getAll(params);
      
      if (response.success) {
        setSubmissions(response.data || []);
        if (response.pagination) {
          setPagination(prev => ({
            ...prev,
            total: response.pagination.total,
            pages: response.pagination.pages,
          }));
        }
      } else {
        setError('Failed to fetch submissions');
      }
    } catch (err: any) {
      console.error('Error fetching submissions:', err);
      setError(err.message || 'Failed to load contact submissions');
    } finally {
      setLoading(false);
    }
  };

  // Fetch statistics
  const fetchStats = async () => {
    try {
      const response: any = await adminAPI.contacts.getStats();
      
      if (response.success) {
        setStats(response.data);
      }
    } catch (err: any) {
      console.error('Error fetching stats:', err);
    }
  };

  // Initial load
  useEffect(() => {
    fetchSubmissions();
    fetchStats();
  }, []);

  // Refetch when filters change
  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      if (!loading) {
        fetchSubmissions();
      }
    }, 500);

    return () => clearTimeout(delayDebounce);
  }, [searchQuery, statusFilter]);


  const filteredSubmissions = submissions;

  const newSubmissions = stats.unreadContacts;
  const pendingSubmissions = stats.pendingContacts;
  const respondedSubmissions = stats.repliedContacts;

  const getStatusLabel = (status: string, isRead?: boolean) => {
    if (!isRead) return 'New';
    switch (status) {
      case 'new': return 'Read';
      case 'in_progress': return 'In Progress';
      case 'resolved': return 'Resolved';
      case 'closed': return 'Closed';
      default: return status;
    }
  };

  const handleViewDetails = async (submission: ContactSubmission) => {
    setSelectedSubmission(submission);
    setShowDetailModal(true);
    
    // Mark as read if it wasn't read
    if (!submission.isRead) {
      try {
        await adminAPI.contacts.markAsRead(submission._id);
        // Update local state
        setSubmissions(submissions.map(s => 
          s._id === submission._id ? { ...s, isRead: true, readAt: new Date().toISOString() } : s
        ));
        // Refresh stats
        fetchStats();
      } catch (err: any) {
        console.error('Error marking as read:', err);
      }
    }
  };

  const handleMarkAsResponded = async (id: string) => {
    try {
      setActionLoading(true);
      await adminAPI.contacts.updateStatus(id, 'resolved');
      
      // Update local state
      setSubmissions(submissions.map(s => 
        s._id === id ? { ...s, status: 'resolved' as const } : s
      ));
      
      // Refresh stats
      await fetchStats();
      setShowDetailModal(false);
    } catch (err: any) {
      console.error('Error updating status:', err);
      alert(err.message || 'Failed to update status');
    } finally {
      setActionLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('en-GB', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleReply = (submission: ContactSubmission) => {
    setSelectedSubmission(submission);
    setReplyMessage('');
    setShowReplyModal(true);
  };

  const handleSendReply = async () => {
    if (!selectedSubmission || !replyMessage.trim()) {
      alert('Please enter a message');
      return;
    }

    try {
      setReplySending(true);
      await adminAPI.contacts.reply(selectedSubmission._id, replyMessage);
      
      // Update local state to mark as resolved
      setSubmissions(submissions.map(s => 
        s._id === selectedSubmission._id ? { ...s, status: 'resolved' as const } : s
      ));
      
      // Refresh stats
      await fetchStats();
      
      alert('Reply sent successfully!');
      setShowReplyModal(false);
      setShowDetailModal(false);
      setReplyMessage('');
    } catch (err: any) {
      console.error('Error sending reply:', err);
      alert(err.message || 'Failed to send reply');
    } finally {
      setReplySending(false);
    }
  };

  return (
    <div className="min-h-screen bg-night-950 flex">
      <AdminSidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <PanelHeader title="Contact forms" onLogout={handleLogout} />

        {/* Main Content */}
        <main className="flex-1 px-4 py-6 md:p-8">
          <div className="max-w-5xl">
            <PanelStats
              items={[
                { label: 'New', value: newSubmissions },
                { label: 'Pending', value: pendingSubmissions },
                { label: 'Responded', value: respondedSubmissions },
              ]}
            />

            <div className="flex flex-col gap-3 md:flex-row">
              <input
                type="text"
                placeholder="Search messages"
                aria-label="Search messages"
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
                <option value="new">New</option>
                <option value="in_progress">In progress</option>
                <option value="resolved">Resolved</option>
                <option value="closed">Closed</option>
              </select>
            </div>

            {loading && <p className="py-16 text-center text-night-400">Loading messages…</p>}

            {error && !loading && (
              <div role="alert" className="py-16 text-center">
                <p className="text-red-300">{error}</p>
                <button type="button" onClick={() => fetchSubmissions()} className="btn-outline mt-5">Try again</button>
              </div>
            )}

            {!loading && !error && filteredSubmissions.length === 0 && <p className="py-16 text-center text-night-400">No messages found.</p>}

            {!loading && !error && (
              <ul className="mt-4 divide-y divide-white/[0.06]">
                {filteredSubmissions.map((submission) => (
                  <li key={submission._id} className="flex flex-wrap items-center gap-x-5 gap-y-1.5 py-4 sm:flex-nowrap">
                    <div className="min-w-[80%] flex-1 sm:min-w-0">
                      <p className={`truncate ${submission.isRead ? 'text-night-200' : 'font-medium text-white'}`}>
                        {submission.subject || submission.message}
                      </p>
                      <p className="mt-0.5 truncate text-sm text-night-400">
                        {submission.name}, {formatDate(submission.createdAt)}
                      </p>
                    </div>
                    <StatusText
                      status={submission.isRead ? submission.status : 'new'}
                      label={getStatusLabel(submission.status, submission.isRead)}
                    />
                    <button
                      type="button"
                      onClick={() => handleViewDetails(submission)}
                      className="text-sm text-brand hover:text-brand-200"
                    >
                      View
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

      {showDetailModal && selectedSubmission && (
        <PanelModal
          title={selectedSubmission.subject || 'Message'}
          onClose={() => setShowDetailModal(false)}
          closeLabel="Close"
          actions={
            <>
              {selectedSubmission.status !== 'resolved' && selectedSubmission.status !== 'closed' && (
                <button
                  type="button"
                  onClick={() => handleMarkAsResponded(selectedSubmission._id)}
                  disabled={actionLoading}
                  className="btn-outline !px-5 !py-2"
                >
                  {actionLoading ? 'Saving…' : 'Mark resolved'}
                </button>
              )}
              <button
                type="button"
                onClick={() => handleReply(selectedSubmission)}
                disabled={actionLoading}
                className="btn-accent !px-5 !py-2"
              >
                Reply
              </button>
            </>
          }
        >
          <p className="text-sm text-night-400">
            {[
              selectedSubmission.name,
              selectedSubmission.email,
              selectedSubmission.phone,
              selectedSubmission.category,
              formatDate(selectedSubmission.createdAt),
            ]
              .filter(Boolean)
              .join(', ')}
          </p>
          <p className="whitespace-pre-line text-white">{selectedSubmission.message}</p>
        </PanelModal>
      )}

      {showReplyModal && selectedSubmission && (
        <PanelModal
          title={`Reply to ${selectedSubmission.name}`}
          onClose={() => setShowReplyModal(false)}
          closeDisabled={replySending}
          actions={
            <button
              type="button"
              onClick={handleSendReply}
              disabled={replySending || !replyMessage.trim()}
              className="btn-accent !px-5 !py-2"
            >
              {replySending ? 'Sending…' : 'Send'}
            </button>
          }
        >
          <p className="max-h-32 overflow-y-auto whitespace-pre-line text-sm text-night-300">{selectedSubmission.message}</p>
          <div>
            <label htmlFor="reply" className="field-label">Email to {selectedSubmission.email}</label>
            <textarea
              id="reply"
              value={replyMessage}
              onChange={(e) => setReplyMessage(e.target.value)}
              rows={7}
              className="field resize-none"
              disabled={replySending}
            />
          </div>
        </PanelModal>
      )}
    </div>
  );
};

export default ContactSubmissions;
