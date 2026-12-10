import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { fundingAPI } from '../services/api';
import useAuthStore from '../store/authStore';
import DashboardNav from '../components/DashboardNav';
import {
  CurrencyDollarIcon,
  RocketLaunchIcon,
  LightBulbIcon,
  StarIcon,
  ChartBarIcon,
  UserGroupIcon,
  EyeIcon,
  CheckCircleIcon,
  XCircleIcon,
} from '@heroicons/react/24/outline';

/**
 * InvestorApplications Page
 * For investors to view and review funding applications with USPs
 */
const InvestorApplications = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuthStore();

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [selectedApp, setSelectedApp] = useState(null);
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewData, setReviewData] = useState({
    interestLevel: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Please login to view applications');
      navigate('/login');
      return;
    }
    if (user?.role !== 'investor' && user?.role !== 'admin') {
      toast.error('Only investors can access this page');
      navigate('/dashboard');
      return;
    }
    fetchApplications();
  }, [isAuthenticated, user, navigate]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await fundingAPI.getInvestorApplications();
      setApplications(response.data.data);
    } catch (error) {
      console.error('Error fetching applications:', error);
      toast.error('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const openReviewModal = (app) => {
    setSelectedApp(app);
    setReviewData({
      interestLevel: app.investorInterestLevel || '',
      notes: app.investorNotes || '',
    });
    setReviewModalOpen(true);
  };

  const handleReviewSubmit = async () => {
    if (!reviewData.interestLevel) {
      toast.error('Please select an interest level');
      return;
    }

    try {
      setSubmitting(true);
      await fundingAPI.investorReview(selectedApp._id, reviewData);
      toast.success('Review submitted successfully');
      setReviewModalOpen(false);
      fetchApplications();
    } catch (error) {
      toast.error('Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Draft: 'bg-gray-500/20 text-gray-300 border-gray-500/30',
      Submitted: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
      'Under Review': 'bg-yellow-500/20 text-yellow-300 border-yellow-500/30',
      Approved: 'bg-green-500/20 text-green-300 border-green-500/30',
      Rejected: 'bg-red-500/20 text-red-300 border-red-500/30',
      Withdrawn: 'bg-purple-500/20 text-purple-300 border-purple-500/30',
    };
    return colors[status] || 'bg-gray-500/20 text-gray-300';
  };

  const getInterestColor = (level) => {
    const colors = {
      'Not Reviewed': 'bg-gray-500/20 text-gray-400',
      'Low': 'bg-red-500/20 text-red-400',
      'Medium': 'bg-yellow-500/20 text-yellow-400',
      'High': 'bg-emerald-500/20 text-emerald-400',
      'Very High': 'bg-green-500/20 text-green-400',
    };
    return colors[level] || 'bg-gray-500/20 text-gray-400';
  };

  const formatCurrency = (amount, currency = 'USD') => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const filteredApplications = applications.filter(app => {
    if (filter === 'all') return true;
    if (filter === 'reviewed') return app.investorInterestLevel && app.investorInterestLevel !== 'Not Reviewed';
    if (filter === 'not-reviewed') return !app.investorInterestLevel || app.investorInterestLevel === 'Not Reviewed';
    return app.status === filter;
  });

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      <DashboardNav />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-24 pb-12">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2 flex items-center gap-3">
              <CurrencyDollarIcon className="w-8 h-8 text-green-400" />
              Funding Applications
            </h1>
            <p className="text-gray-400">
              Review startup funding requests and their unique selling propositions
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-white">{applications.length}</p>
            <p className="text-sm text-gray-400">Total Applications</p>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="glass-card p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-lg">
                <RocketLaunchIcon className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-white">
                  {applications.filter(a => a.status === 'Submitted').length}
                </p>
                <p className="text-xs text-gray-400">New</p>
              </div>
            </div>
          </div>
          <div className="glass-card p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-500/20 rounded-lg">
                <EyeIcon className="w-5 h-5 text-yellow-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-white">
                  {applications.filter(a => a.status === 'Under Review').length}
                </p>
                <p className="text-xs text-gray-400">Under Review</p>
              </div>
            </div>
          </div>
          <div className="glass-card p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-lg">
                <StarIcon className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-white">
                  {applications.filter(a => ['High', 'Very High'].includes(a.investorInterestLevel)).length}
                </p>
                <p className="text-xs text-gray-400">High Interest</p>
              </div>
            </div>
          </div>
          <div className="glass-card p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/20 rounded-lg">
                <ChartBarIcon className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-white">
                  {formatCurrency(applications.reduce((sum, a) => sum + (a.amountRequested || 0), 0))}
                </p>
                <p className="text-xs text-gray-400">Total Requested</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {['all', 'Submitted', 'Under Review', 'reviewed', 'not-reviewed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                filter === status
                  ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white'
                  : 'bg-white/5 text-gray-400 hover:bg-white/10 hover:text-white'
              }`}
            >
              {status === 'all' ? 'All' : 
               status === 'reviewed' ? 'Reviewed' :
               status === 'not-reviewed' ? 'Not Reviewed' :
               status}
            </button>
          ))}
        </div>

        {/* Applications List */}
        {loading ? (
          <div className="flex justify-center items-center py-20">
            <div className="spinner"></div>
          </div>
        ) : filteredApplications.length === 0 ? (
          <div className="text-center py-20">
            <CurrencyDollarIcon className="w-16 h-16 text-white/20 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No applications found</h3>
            <p className="text-gray-400">
              {filter === 'all' ? 'No funding applications available.' : `No applications match this filter.`}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredApplications.map((app) => (
              <div
                key={app._id}
                className="glass-card p-6 hover:border-green-500/30 transition-all"
              >
                {/* Header */}
                <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h3 className="text-xl font-bold text-white">
                        {app.startup?.name || 'Unknown Startup'}
                      </h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(app.status)}`}>
                        {app.status}
                      </span>
                      {app.investorInterestLevel && app.investorInterestLevel !== 'Not Reviewed' && (
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getInterestColor(app.investorInterestLevel)}`}>
                          {app.investorInterestLevel} Interest
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-gray-400">
                      <span className="flex items-center gap-1">
                        <CurrencyDollarIcon className="w-4 h-4 text-green-400" />
                        {formatCurrency(app.amountRequested, app.currency)}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="text-purple-400">🎯</span>
                        {app.roundType}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="text-blue-400">📅</span>
                        {formatDate(app.createdAt)}
                      </span>
                      {app.startup?.domain && (
                        <span className="flex items-center gap-1">
                          <span className="text-orange-400">🏷️</span>
                          {app.startup.domain}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Action */}
                  <button
                    onClick={() => openReviewModal(app)}
                    className="btn btn-primary text-sm whitespace-nowrap"
                  >
                    {app.investorInterestLevel && app.investorInterestLevel !== 'Not Reviewed' 
                      ? 'Update Review' 
                      : 'Review Application'}
                  </button>
                </div>

                {/* USP Section - The main pitch */}
                {app.usp && (app.usp.headline || app.usp.description) && (
                  <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-xl p-5 border border-yellow-500/20 mb-4">
                    <div className="flex items-center gap-2 mb-3">
                      <LightBulbIcon className="w-5 h-5 text-yellow-400" />
                      <h4 className="text-white font-semibold">Unique Selling Proposition</h4>
                    </div>
                    
                    {app.usp.headline && (
                      <p className="text-lg text-white font-medium mb-2">{app.usp.headline}</p>
                    )}
                    
                    {app.usp.description && (
                      <p className="text-gray-300 text-sm mb-3">{app.usp.description}</p>
                    )}
                    
                    {app.usp.keyPoints && app.usp.keyPoints.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-3">
                        {app.usp.keyPoints.filter(p => p).map((point, idx) => (
                          <span key={idx} className="px-3 py-1 bg-yellow-500/20 text-yellow-300 rounded-full text-xs">
                            {point}
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      {app.usp.competitiveAdvantage && (
                        <div>
                          <p className="text-gray-400 text-xs mb-1">Competitive Advantage</p>
                          <p className="text-white">{app.usp.competitiveAdvantage}</p>
                        </div>
                      )}
                      {app.usp.targetMarket && (
                        <div>
                          <p className="text-gray-400 text-xs mb-1">Target Market</p>
                          <p className="text-white">{app.usp.targetMarket}</p>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Purpose */}
                {app.purpose && (
                  <div className="mb-4">
                    <p className="text-gray-400 text-xs mb-1">Purpose of Funding</p>
                    <p className="text-gray-300 text-sm">{app.purpose}</p>
                  </div>
                )}

                {/* Metrics */}
                {app.currentMetrics && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-white/10">
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Monthly Revenue</p>
                      <p className="text-white font-medium">
                        {app.currentMetrics.revenue > 0 
                          ? formatCurrency(app.currentMetrics.revenue, app.currency)
                          : 'Pre-revenue'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Burn Rate</p>
                      <p className="text-white font-medium">
                        {app.currentMetrics.monthlyBurnRate > 0 
                          ? formatCurrency(app.currentMetrics.monthlyBurnRate, app.currency)
                          : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Runway</p>
                      <p className="text-white font-medium">
                        {app.currentMetrics.runway > 0 ? `${app.currentMetrics.runway} months` : 'N/A'}
                      </p>
                    </div>
                    <div>
                      <p className="text-gray-400 text-xs mb-1">Customers</p>
                      <p className="text-white font-medium">
                        {app.currentMetrics.customers > 0 ? app.currentMetrics.customers.toLocaleString() : 'N/A'}
                      </p>
                    </div>
                  </div>
                )}

                {/* Applicant Info */}
                <div className="mt-4 pt-4 border-t border-white/10 flex items-center gap-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-pink-500 rounded-full flex items-center justify-center">
                    <span className="text-white text-xs font-bold">
                      {app.applicant?.name?.charAt(0) || 'U'}
                    </span>
                  </div>
                  <div>
                    <p className="text-white text-sm">{app.applicant?.name}</p>
                    <p className="text-gray-400 text-xs">{app.applicant?.email}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Review Modal */}
      {reviewModalOpen && selectedApp && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a1a] rounded-2xl border border-white/10 max-w-lg w-full p-6">
            <h2 className="text-xl font-bold text-white mb-4">
              Review: {selectedApp.startup?.name}
            </h2>

            {/* Quick Info */}
            <div className="bg-white/5 rounded-xl p-4 mb-6">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-400 text-sm">Amount Requested</span>
                <span className="text-green-400 font-bold">
                  {formatCurrency(selectedApp.amountRequested, selectedApp.currency)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-400 text-sm">Round Type</span>
                <span className="text-white">{selectedApp.roundType}</span>
              </div>
            </div>

            {/* Interest Level */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-3">
                Interest Level <span className="text-red-400">*</span>
              </label>
              <div className="grid grid-cols-2 gap-2">
                {['Low', 'Medium', 'High', 'Very High'].map((level) => (
                  <button
                    key={level}
                    onClick={() => setReviewData(prev => ({ ...prev, interestLevel: level }))}
                    className={`p-3 rounded-xl border-2 text-sm font-medium transition-all ${
                      reviewData.interestLevel === level
                        ? level === 'Very High' ? 'border-green-500 bg-green-500/20 text-green-400' :
                          level === 'High' ? 'border-emerald-500 bg-emerald-500/20 text-emerald-400' :
                          level === 'Medium' ? 'border-yellow-500 bg-yellow-500/20 text-yellow-400' :
                          'border-red-500 bg-red-500/20 text-red-400'
                        : 'border-white/10 bg-white/5 text-gray-400 hover:border-white/20'
                    }`}
                  >
                    {level}
                  </button>
                ))}
              </div>
            </div>

            {/* Notes */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-gray-300 mb-2">
                Notes (Internal)
              </label>
              <textarea
                value={reviewData.notes}
                onChange={(e) => setReviewData(prev => ({ ...prev, notes: e.target.value }))}
                rows={4}
                placeholder="Add any notes about this application..."
                className="input-field resize-none"
                maxLength={2000}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3">
              <button
                onClick={() => setReviewModalOpen(false)}
                className="btn btn-secondary flex-1"
              >
                Cancel
              </button>
              <button
                onClick={handleReviewSubmit}
                disabled={submitting}
                className="btn btn-primary flex-1"
              >
                {submitting ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default InvestorApplications;
