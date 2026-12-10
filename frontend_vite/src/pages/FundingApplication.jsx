import { useState, useEffect } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { fundingAPI, startupAPI } from '../services/api';
import useAuthStore from '../store/authStore';
import DashboardNav from '../components/DashboardNav';
import {
  CurrencyDollarIcon,
  RocketLaunchIcon,
  CheckCircleIcon,
  ChartBarIcon,
  ArrowLeftIcon,
  ArrowRightIcon,
  DocumentTextIcon,
  SparklesIcon,
  LightBulbIcon,
  StarIcon,
  EyeIcon,
  ChevronDownIcon,
} from '@heroicons/react/24/outline';

/**
 * FundingApplication Page
 * Simple, clean form to apply for startup funding
 */
const FundingApplication = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, isAuthenticated } = useAuthStore();

  // Check if startup was passed via navigation
  const passedStartup = location.state?.startup;

  const [loading, setLoading] = useState(false);
  const [loadingStartups, setLoadingStartups] = useState(!passedStartup);
  const [myStartups, setMyStartups] = useState([]);
  const [selectedStartup, setSelectedStartup] = useState(passedStartup || null);
  const [step, setStep] = useState(passedStartup ? 1 : 0); // Step 0 = select startup
  const totalSteps = 4;

  // Existing applications
  const [existingApplications, setExistingApplications] = useState([]);
  const [showExisting, setShowExisting] = useState(true);

  const [formData, setFormData] = useState({
    roundType: 'Seed',
    amountRequested: '',
    currency: 'USD',
    purpose: '',
    useOfFunds: [
      { category: 'Product Development', amount: '', description: '' },
    ],
    currentMetrics: {
      revenue: '',
      monthlyBurnRate: '',
      runway: '',
      customers: '',
    },
    expectedCloseDate: '',
    // USP - Unique Selling Proposition for investors
    usp: {
      headline: '',
      description: '',
      keyPoints: ['', '', ''],
      competitiveAdvantage: '',
      targetMarket: '',
    },
  });

  const roundTypes = ['Pre-Seed', 'Seed', 'Series A', 'Series B', 'Series C', 'Bridge', 'Grant'];
  const currencies = ['USD', 'EUR', 'GBP', 'INR'];
  const fundCategories = ['Product Development', 'Marketing', 'Operations', 'Hiring', 'Infrastructure', 'R&D', 'Other'];

  // Fetch user's startups if no startup was passed
  useEffect(() => {
    if (!isAuthenticated) {
      toast.error('Please login to apply for funding');
      navigate('/login');
      return;
    }

    if (!passedStartup) {
      fetchMyStartups();
    }
    fetchExistingApplications();
  }, [isAuthenticated, passedStartup, navigate]);

  const fetchExistingApplications = async () => {
    try {
      const response = await fundingAPI.getAll();
      setExistingApplications(response.data.data || []);
    } catch (error) {
      console.error('Error fetching existing applications:', error);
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

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const fetchMyStartups = async () => {
    try {
      setLoadingStartups(true);
      // Fetch startups owned by the current user
      const userId = user?.id || user?._id;
      const response = await startupAPI.getStartups({ page: 1, limit: 50, founder: userId });
      let userStartups = response.data.data || [];

      // Client-side filter as additional safety measure
      userStartups = userStartups.filter(
        s => s.founder === userId ||
          s.founder?._id === userId ||
          String(s.founder) === String(userId) ||
          String(s.founder?._id) === String(userId) ||
          s.founders?.some(f => f.email === user?.email)
      );

      setMyStartups(userStartups);

      // Auto-select if only one startup
      if (userStartups.length === 1) {
        setSelectedStartup(userStartups[0]);
        setStep(1);
      }
    } catch (error) {
      console.error('Error fetching startups:', error);
      toast.error('Failed to load startups');
    } finally {
      setLoadingStartups(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleMetricsChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      currentMetrics: { ...prev.currentMetrics, [name]: value },
    }));
  };

  const handleUSPChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      usp: { ...prev.usp, [field]: value },
    }));
  };

  const handleKeyPointChange = (index, value) => {
    const newKeyPoints = [...formData.usp.keyPoints];
    newKeyPoints[index] = value;
    setFormData(prev => ({
      ...prev,
      usp: { ...prev.usp, keyPoints: newKeyPoints },
    }));
  };

  const handleFundsChange = (index, field, value) => {
    const newFunds = [...formData.useOfFunds];
    newFunds[index] = { ...newFunds[index], [field]: value };
    setFormData(prev => ({ ...prev, useOfFunds: newFunds }));
  };

  const addFundsCategory = () => {
    setFormData(prev => ({
      ...prev,
      useOfFunds: [...prev.useOfFunds, { category: 'Other', amount: '', description: '' }],
    }));
  };

  const removeFundsCategory = (index) => {
    if (formData.useOfFunds.length > 1) {
      setFormData(prev => ({
        ...prev,
        useOfFunds: prev.useOfFunds.filter((_, i) => i !== index),
      }));
    }
  };

  const validateCurrentStep = () => {
    if (step === 0 && !selectedStartup) {
      toast.error('Please select a startup');
      return false;
    }
    if (step === 1) {
      if (!formData.amountRequested || parseFloat(formData.amountRequested) <= 0) {
        toast.error('Please enter a valid funding amount');
        return false;
      }
      if (!formData.purpose.trim()) {
        toast.error('Please describe the purpose of funding');
        return false;
      }
    }
    return true;
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      setStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const handleBack = () => {
    setStep(prev => Math.max(prev - 1, passedStartup ? 1 : 0));
  };

  const handleSelectStartup = (startup) => {
    setSelectedStartup(startup);
    setStep(1);
  };

  const calculateTotal = () => {
    return formData.useOfFunds.reduce((sum, item) => sum + (parseFloat(item.amount) || 0), 0);
  };

  const formatCurrency = (amount) => {
    if (!amount) return '';
    const symbols = { USD: '$', EUR: '€', GBP: '£', INR: '₹' };
    return `${symbols[formData.currency] || '$'}${Number(amount).toLocaleString()}`;
  };

  const handleSubmit = async (isDraft = false) => {
    if (!isDraft && !validateCurrentStep()) return;

    try {
      setLoading(true);

      const submitData = {
        startupId: selectedStartup._id,
        roundType: formData.roundType,
        amountRequested: parseFloat(formData.amountRequested),
        currency: formData.currency,
        purpose: formData.purpose,
        usp: {
          headline: formData.usp.headline,
          description: formData.usp.description,
          keyPoints: formData.usp.keyPoints.filter(p => p.trim()),
          competitiveAdvantage: formData.usp.competitiveAdvantage,
          targetMarket: formData.usp.targetMarket,
        },
        useOfFunds: {
          breakdown: formData.useOfFunds
            .filter(item => item.amount)
            .map(item => ({
              category: item.category,
              amount: parseFloat(item.amount),
              percentage: Math.round((parseFloat(item.amount) / parseFloat(formData.amountRequested)) * 100),
              description: item.description,
            })),
          totalAllocated: calculateTotal(),
        },
        currentMetrics: {
          revenue: parseFloat(formData.currentMetrics.revenue) || 0,
          monthlyBurnRate: parseFloat(formData.currentMetrics.monthlyBurnRate) || 0,
          runway: parseFloat(formData.currentMetrics.runway) || 0,
          customers: parseInt(formData.currentMetrics.customers) || 0,
        },
        timeline: {
          expectedCloseDate: formData.expectedCloseDate || undefined,
          useOfFundsTimeline: '12',
        },
      };

      const response = await fundingAPI.create(submitData);

      if (!isDraft) {
        await fundingAPI.submit(response.data.data._id);
        toast.success('🎉 Funding application submitted successfully!');
      } else {
        toast.success('Application saved as draft');
      }

      navigate('/my-applications');
    } catch (error) {
      console.error('Submit error:', error);
      toast.error(error.response?.data?.message || 'Failed to submit application');
    } finally {
      setLoading(false);
    }
  };

  // Loading state
  if (loadingStartups) {
    return (
      <div className="min-h-screen bg-[#1a1225]">
        <DashboardNav />
        <div className="flex items-center justify-center h-[80vh]">
          <div className="text-center">
            <div className="spinner mb-4"></div>
            <p className="text-gray-400">Loading your startups...</p>
          </div>
        </div>
      </div>
    );
  }

  // No startups - redirect to create one
  if (!passedStartup && myStartups.length === 0) {
    return (
      <div className="min-h-screen bg-[#1a1225] relative overflow-hidden">
        <DashboardNav />

        {/* Ambient background effects */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-purple-600/8 rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-orange-500/6 rounded-full blur-[100px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-500/5 rounded-full blur-[150px]" />
        </div>

        <div className="flex items-center justify-center min-h-[calc(100vh-4rem)] pt-16 relative z-10">
          <div className="max-w-2xl mx-auto px-6 py-12 w-full">
            
            {/* Main Card */}
            <div className="relative">
              {/* Glow border effect */}
              <div className="absolute -inset-[1px] bg-gradient-to-r from-purple-500/30 via-orange-400/20 to-cyan-400/30 rounded-3xl blur-sm" />
              
              <div className="relative bg-[#1e1530]/90 backdrop-blur-2xl rounded-3xl border border-white/10 overflow-hidden">
                
                {/* Top decorative bar */}
                <div className="h-1 bg-gradient-to-r from-purple-500 via-orange-400 to-cyan-400" />
                
                <div className="p-8 sm:p-12">
                  {/* Animated Icon */}
                  <div className="flex justify-center mb-8">
                    <div className="relative">
                      <div className="absolute inset-0 bg-gradient-to-br from-orange-400/20 to-purple-500/20 rounded-3xl blur-xl animate-pulse" />
                      <div className="relative w-24 h-24 bg-gradient-to-br from-[#2a1f3d] to-[#1e1530] rounded-3xl border border-white/10 flex items-center justify-center shadow-2xl">
                        <div className="absolute inset-0 bg-gradient-to-br from-orange-400/10 to-purple-600/10 rounded-3xl" />
                        <RocketLaunchIcon className="w-12 h-12 text-orange-400 relative z-10" />
                        {/* Orbiting dot */}
                        <div className="absolute w-3 h-3 bg-cyan-400 rounded-full shadow-lg shadow-cyan-400/50" style={{ animation: 'spin 4s linear infinite', top: '-4px', right: '-4px' }} />
                      </div>
                    </div>
                  </div>

                  {/* Text Content */}
                  <div className="text-center mb-8">
                    <h2 className="text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight">
                      Launch Your Funding Journey
                    </h2>
                    <p className="text-gray-400 text-lg max-w-md mx-auto leading-relaxed">
                      Register your startup first, then unlock access to funding opportunities and investor connections.
                    </p>
                  </div>

                  {/* Feature Cards */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
                    {[
                      { 
                        icon: <CurrencyDollarIcon className="w-6 h-6" />,
                        title: 'Secure Funding',
                        desc: 'Pre-Seed to Series C',
                        color: 'from-green-400/20 to-emerald-500/10',
                        iconColor: 'text-green-400',
                        borderColor: 'border-green-500/20',
                      },
                      {
                        icon: <ChartBarIcon className="w-6 h-6" />,
                        title: 'Track Progress',
                        desc: 'Real-time analytics',
                        color: 'from-blue-400/20 to-indigo-500/10',
                        iconColor: 'text-blue-400',
                        borderColor: 'border-blue-500/20',
                      },
                      {
                        icon: <SparklesIcon className="w-6 h-6" />,
                        title: 'AI Matching',
                        desc: 'Smart investor pairing',
                        color: 'from-purple-400/20 to-pink-500/10',
                        iconColor: 'text-purple-400',
                        borderColor: 'border-purple-500/20',
                      },
                    ].map((feature) => (
                      <div
                        key={feature.title}
                        className={`bg-gradient-to-br ${feature.color} rounded-2xl p-5 border ${feature.borderColor} text-center group hover:scale-[1.03] transition-all duration-300`}
                      >
                        <div className={`${feature.iconColor} mb-3 flex justify-center group-hover:scale-110 transition-transform`}>
                          {feature.icon}
                        </div>
                        <h4 className="text-white text-sm font-semibold mb-1">{feature.title}</h4>
                        <p className="text-gray-500 text-xs">{feature.desc}</p>
                      </div>
                    ))}
                  </div>

                  {/* Steps indicator */}
                  <div className="flex items-center justify-center gap-3 mb-8">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-orange-400 text-white flex items-center justify-center text-sm font-bold shadow-lg shadow-orange-400/30">1</div>
                      <span className="text-white text-sm font-medium">Register</span>
                    </div>
                    <div className="w-8 h-[2px] bg-gradient-to-r from-orange-400/50 to-white/10" />
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 text-gray-400 flex items-center justify-center text-sm font-bold">2</div>
                      <span className="text-gray-500 text-sm">Apply</span>
                    </div>
                    <div className="w-8 h-[2px] bg-white/10" />
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-white/10 border border-white/20 text-gray-400 flex items-center justify-center text-sm font-bold">3</div>
                      <span className="text-gray-500 text-sm">Fund</span>
                    </div>
                  </div>

                  {/* CTA */}
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <Link
                      to="/onboard"
                      className="group relative inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-semibold rounded-2xl shadow-xl shadow-orange-500/25 hover:shadow-orange-500/40 hover:scale-105 active:scale-95 transition-all duration-300 w-full sm:w-auto justify-center"
                    >
                      <RocketLaunchIcon className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
                      Register Your Startup
                      <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                    <Link
                      to="/dashboard"
                      className="inline-flex items-center gap-2 px-6 py-4 text-gray-400 hover:text-white font-medium rounded-2xl border border-white/10 hover:border-white/20 hover:bg-white/5 transition-all duration-300 w-full sm:w-auto justify-center"
                    >
                      <ArrowLeftIcon className="w-4 h-4" />
                      Back to Dashboard
                    </Link>
                  </div>
                </div>

                {/* Bottom decorative bar */}
                <div className="h-[2px] bg-gradient-to-r from-transparent via-white/5 to-transparent" />
              </div>
            </div>

            {/* Help text */}
            <p className="text-center text-gray-600 text-sm mt-6">
              Already have a startup? Make sure you're logged in with the same account you used to register it.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#1a1225]">
      <DashboardNav />

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-24 pb-12">

        {/* Existing Applications Section */}
        {existingApplications.length > 0 && (
          <div className="glass-card p-4 sm:p-6 mb-8">
            <button
              onClick={() => setShowExisting(!showExisting)}
              className="w-full flex items-center justify-between text-left"
            >
              <h2 className="text-lg font-semibold text-white flex items-center gap-2">
                <DocumentTextIcon className="w-5 h-5 text-blue-400" />
                Your Existing Applications ({existingApplications.length})
              </h2>
              <ChevronDownIcon className={`w-5 h-5 text-gray-400 transition-transform ${showExisting ? 'rotate-180' : ''}`} />
            </button>

            {showExisting && (
              <div className="mt-4 space-y-4">
                {existingApplications.map((app) => (
                  <div key={app._id} className="bg-white/5 rounded-xl p-4 border border-white/10">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3">
                      <div>
                        <h3 className="text-white font-medium">{app.startup?.name || 'Unknown Startup'}</h3>
                        <div className="flex flex-wrap gap-2 text-sm text-gray-400 mt-1">
                          <span>{formatCurrency(app.amountRequested)}</span>
                          <span>•</span>
                          <span>{app.roundType}</span>
                          <span>•</span>
                          <span>{formatDate(app.createdAt)}</span>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border self-start ${getStatusColor(app.status)}`}>
                        {app.status}
                      </span>
                    </div>

                    {/* USP Display */}
                    {app.usp?.headline && (
                      <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-lg p-3 border border-yellow-500/20 mb-3">
                        <div className="flex items-center gap-2 mb-1">
                          <LightBulbIcon className="w-4 h-4 text-yellow-400" />
                          <span className="text-xs text-yellow-400 font-medium">Your USP Pitch</span>
                        </div>
                        <p className="text-white text-sm font-medium">{app.usp.headline}</p>
                        {app.usp.description && (
                          <p className="text-gray-400 text-xs mt-1 line-clamp-2">{app.usp.description}</p>
                        )}
                        {app.usp.keyPoints && app.usp.keyPoints.filter(p => p).length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {app.usp.keyPoints.filter(p => p).map((point, idx) => (
                              <span key={idx} className="px-2 py-0.5 bg-yellow-500/20 text-yellow-300 rounded-full text-xs">
                                {point}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Investor Info */}
                    {app.assignedInvestor && (
                      <div className="flex items-center gap-3 bg-purple-500/10 rounded-lg p-3 border border-purple-500/20">
                        <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-bold">
                            {app.assignedInvestor.name?.charAt(0) || 'I'}
                          </span>
                        </div>
                        <div className="flex-1">
                          <p className="text-white text-sm font-medium">Investor: {app.assignedInvestor.name}</p>
                          {app.investorInterestLevel && app.investorInterestLevel !== 'Not Reviewed' && (
                            <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium ${app.investorInterestLevel === 'Very High' ? 'bg-green-500/20 text-green-400' :
                              app.investorInterestLevel === 'High' ? 'bg-emerald-500/20 text-emerald-400' :
                                app.investorInterestLevel === 'Medium' ? 'bg-yellow-500/20 text-yellow-400' :
                                  'bg-gray-500/20 text-gray-400'
                              }`}>
                              Interest: {app.investorInterestLevel}
                            </span>
                          )}
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end mt-3">
                      <Link
                        to="/my-applications"
                        className="text-sm text-[#DAC2E2] hover:text-[#E8D8F0] flex items-center gap-1"
                      >
                        <EyeIcon className="w-4 h-4" />
                        View Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* New Application Form */}
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-[#C4A8D4] to-[#A88BC0] rounded-2xl mb-4 shadow-lg shadow-[#C4A8D4]/30">
            <CurrencyDollarIcon className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">Apply for Funding</h1>
          <p className="text-gray-400">
            {selectedStartup
              ? `Funding application for ${selectedStartup.name}`
              : 'Submit your funding application in a few simple steps'}
          </p>
        </div>

        {/* Progress Steps */}
        {step >= 1 && (
          <div className="mb-8">
            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3, 4].map((s) => (
                <div key={s} className="flex items-center">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center font-semibold text-sm transition-all ${s === step
                      ? 'bg-gradient-to-r from-[#C4A8D4] to-[#DAC2E2] text-white shadow-lg shadow-[#C4A8D4]/30'
                      : s < step
                        ? 'bg-[#C4A8D4]/20 text-[#DAC2E2] border-2 border-[#C4A8D4]/50'
                        : 'bg-white/5 text-gray-500 border-2 border-white/10'
                      }`}
                  >
                    {s < step ? <CheckCircleIcon className="w-5 h-5" /> : s}
                  </div>
                  {s < 4 && (
                    <div className={`w-8 sm:w-14 h-1 mx-1 rounded ${s < step ? 'bg-[#C4A8D4]/50' : 'bg-white/10'}`} />
                  )}
                </div>
              ))}
            </div>
            <div className="flex justify-center mt-3">
              <span className="text-sm text-gray-400 bg-white/5 px-4 py-1 rounded-full">
                {step === 1 && '💰 Funding Details'}
                {step === 2 && '📊 Use of Funds'}
                {step === 3 && '💡 Your USP (Pitch)'}
                {step === 4 && '📈 Business Metrics'}
              </span>
            </div>
          </div>
        )}

        {/* Form Card */}
        <div className="glass-card p-6 sm:p-8">
          {/* Step 0: Select Startup */}
          {step === 0 && (
            <div className="animate-fade-in">
              <h2 className="text-xl font-semibold text-white mb-2">Select Your Startup</h2>
              <p className="text-gray-400 text-sm mb-6">Choose the startup you want to apply for funding</p>

              <div className="grid gap-4">
                {myStartups.map((startup) => (
                  <button
                    key={startup._id}
                    onClick={() => handleSelectStartup(startup)}
                    className={`w-full p-4 rounded-xl border-2 text-left transition-all hover:scale-[1.02] ${selectedStartup?._id === startup._id
                      ? 'border-[#C4A8D4] bg-[#C4A8D4]/10'
                      : 'border-white/10 bg-white/5 hover:border-white/30'
                      }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 bg-gradient-to-br from-[#C4A8D4] to-[#A88BC0] rounded-xl flex items-center justify-center flex-shrink-0">
                        <RocketLaunchIcon className="w-6 h-6 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-white truncate">{startup.name}</h3>
                        <p className="text-sm text-gray-400 truncate">{startup.domain || startup.industry}</p>
                      </div>
                      <div className={`px-3 py-1 rounded-full text-xs font-medium ${startup.stage === 'Idea' ? 'bg-blue-500/20 text-blue-300' :
                        startup.stage === 'MVP' ? 'bg-purple-500/20 text-purple-300' :
                          startup.stage === 'Growth' ? 'bg-green-500/20 text-green-300' :
                            'bg-gray-500/20 text-gray-300'
                        }`}>
                        {startup.stage}
                      </div>
                    </div>
                  </button>
                ))}
              </div>

              <div className="mt-6 pt-6 border-t border-white/10 text-center">
                <Link to="/onboard" className="text-[#DAC2E2] hover:text-white text-sm inline-flex items-center gap-2">
                  <RocketLaunchIcon className="w-4 h-4" />
                  Register a new startup
                </Link>
              </div>
            </div>
          )}

          {/* Step 1: Funding Details */}
          {step === 1 && (
            <div className="space-y-6 animate-fade-in">
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <CurrencyDollarIcon className="w-6 h-6 text-[#DAC2E2]" />
                Funding Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">
                    Funding Round <span className="text-red-400">*</span>
                  </label>
                  <select
                    name="roundType"
                    value={formData.roundType}
                    onChange={handleChange}
                    className="input-field"
                  >
                    {roundTypes.map(type => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500">Select the funding stage</p>
                </div>

                <div className="space-y-2">
                  <label className="block text-sm font-medium text-gray-300">Currency</label>
                  <select
                    name="currency"
                    value={formData.currency}
                    onChange={handleChange}
                    className="input-field"
                  >
                    {currencies.map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                  <p className="text-xs text-gray-500">Choose your preferred currency</p>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Amount Requested <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-[#DAC2E2] font-bold text-lg">
                    {formData.currency === 'USD' ? '$' : formData.currency === 'EUR' ? '€' : formData.currency === 'GBP' ? '£' : '₹'}
                  </span>
                  <input
                    type="number"
                    name="amountRequested"
                    value={formData.amountRequested}
                    onChange={handleChange}
                    placeholder="500000"
                    className="input-field pl-12 text-lg font-semibold"
                    min="0"
                  />
                </div>
                {formData.amountRequested && (
                  <p className="text-sm text-green-400 mt-2 font-medium">
                    💰 {formatCurrency(formData.amountRequested)}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Purpose of Funding <span className="text-red-400">*</span>
                </label>
                <textarea
                  name="purpose"
                  value={formData.purpose}
                  onChange={handleChange}
                  rows={4}
                  placeholder="Describe how you plan to use this funding and what goals you aim to achieve..."
                  className="input-field resize-none"
                  maxLength={2000}
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Be specific about your funding goals</span>
                  <span className={formData.purpose.length > 1800 ? 'text-yellow-400' : ''}>{formData.purpose.length}/2000</span>
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-300">
                  Expected Close Date
                </label>
                <input
                  type="date"
                  name="expectedCloseDate"
                  value={formData.expectedCloseDate}
                  onChange={handleChange}
                  className="input-field"
                />
                <p className="text-xs text-gray-500">When do you expect to close this funding round?</p>
              </div>
            </div>
          )}

          {/* Step 2: Use of Funds */}
          {step === 2 && (
            <div className="space-y-6 animate-fade-in">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                  <ChartBarIcon className="w-6 h-6 text-green-400" />
                  How Will You Use the Funds?
                </h2>
                <button
                  type="button"
                  onClick={addFundsCategory}
                  className="text-green-400 hover:text-green-300 text-sm font-medium"
                >
                  + Add Category
                </button>
              </div>

              <div className="space-y-4">
                {formData.useOfFunds.map((item, index) => (
                  <div key={index} className="bg-white/5 rounded-xl p-4 border border-white/10">
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-sm text-gray-400">Category {index + 1}</span>
                      {formData.useOfFunds.length > 1 && (
                        <button
                          onClick={() => removeFundsCategory(index)}
                          className="text-red-400 hover:text-red-300 text-xs"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <select
                        value={item.category}
                        onChange={(e) => handleFundsChange(index, 'category', e.target.value)}
                        className="input-field text-sm"
                      >
                        {fundCategories.map(cat => (
                          <option key={cat} value={cat}>{cat}</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        value={item.amount}
                        onChange={(e) => handleFundsChange(index, 'amount', e.target.value)}
                        placeholder="Amount"
                        className="input-field text-sm"
                        min="0"
                      />
                    </div>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => handleFundsChange(index, 'description', e.target.value)}
                      placeholder="Brief description (optional)"
                      className="input-field text-sm mt-3"
                    />
                  </div>
                ))}
              </div>

              {/* Summary */}
              <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl p-4 border border-green-500/20">
                <div className="flex justify-between items-center">
                  <span className="text-gray-300">Total Allocated</span>
                  <span className="text-xl font-bold text-white">{formatCurrency(calculateTotal())}</span>
                </div>
                {formData.amountRequested && (
                  <div className="flex justify-between items-center mt-2">
                    <span className="text-sm text-gray-400">Remaining</span>
                    <span className={`text-sm font-medium ${parseFloat(formData.amountRequested) - calculateTotal() >= 0 ? 'text-green-400' : 'text-red-400'
                      }`}>
                      {formatCurrency(parseFloat(formData.amountRequested) - calculateTotal())}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Step 3: USP - Pitch to Investors */}
          {step === 3 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-2">
                  <LightBulbIcon className="w-6 h-6 text-yellow-400" />
                  Your Unique Selling Proposition
                </h2>
                <p className="text-gray-400 text-sm">This is your pitch to investors. Make it compelling!</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Headline <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={formData.usp.headline}
                  onChange={(e) => handleUSPChange('headline', e.target.value)}
                  placeholder="e.g., Revolutionizing healthcare with AI-powered diagnostics"
                  className="input-field"
                  maxLength={200}
                />
                <p className="text-xs text-gray-500 mt-1 text-right">{formData.usp.headline.length}/200</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  What makes you unique? <span className="text-red-400">*</span>
                </label>
                <textarea
                  value={formData.usp.description}
                  onChange={(e) => handleUSPChange('description', e.target.value)}
                  rows={4}
                  placeholder="Describe what sets your startup apart from competitors and why investors should be excited..."
                  className="input-field resize-none"
                  maxLength={1000}
                />
                <p className="text-xs text-gray-500 mt-1 text-right">{formData.usp.description.length}/1000</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Key Selling Points (Top 3)
                </label>
                <div className="space-y-3">
                  {formData.usp.keyPoints.map((point, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-gradient-to-r from-yellow-500/20 to-orange-500/20 rounded-full flex items-center justify-center text-yellow-400 text-sm font-bold">
                        {index + 1}
                      </div>
                      <input
                        type="text"
                        value={point}
                        onChange={(e) => handleKeyPointChange(index, e.target.value)}
                        placeholder={`Key point ${index + 1}`}
                        className="input-field flex-1"
                        maxLength={200}
                      />
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Competitive Advantage
                </label>
                <textarea
                  value={formData.usp.competitiveAdvantage}
                  onChange={(e) => handleUSPChange('competitiveAdvantage', e.target.value)}
                  rows={3}
                  placeholder="What's your unfair advantage? (Technology, team, market position, patents, etc.)"
                  className="input-field resize-none"
                  maxLength={500}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Target Market
                </label>
                <input
                  type="text"
                  value={formData.usp.targetMarket}
                  onChange={(e) => handleUSPChange('targetMarket', e.target.value)}
                  placeholder="e.g., B2B SaaS for mid-market healthcare providers ($5B market)"
                  className="input-field"
                  maxLength={300}
                />
              </div>

              {/* USP Preview */}
              {formData.usp.headline && (
                <div className="bg-gradient-to-r from-yellow-500/10 to-orange-500/10 rounded-xl p-5 border border-yellow-500/20">
                  <h3 className="text-white font-semibold mb-2 flex items-center gap-2">
                    <StarIcon className="w-5 h-5 text-yellow-400" />
                    Investor Preview
                  </h3>
                  <p className="text-lg text-white font-medium mb-2">{formData.usp.headline}</p>
                  {formData.usp.description && (
                    <p className="text-gray-400 text-sm">{formData.usp.description.substring(0, 150)}...</p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Step 4: Business Metrics */}
          {step === 4 && (
            <div className="space-y-6 animate-fade-in">
              <div>
                <h2 className="text-xl font-semibold text-white flex items-center gap-2 mb-2">
                  <DocumentTextIcon className="w-6 h-6 text-green-400" />
                  Current Business Metrics
                </h2>
                <p className="text-gray-400 text-sm">Help investors understand your traction (all fields optional)</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm text-gray-300 mb-2">Monthly Revenue ({formData.currency})</label>
                  <input
                    type="number"
                    name="revenue"
                    value={formData.currentMetrics.revenue}
                    onChange={handleMetricsChange}
                    placeholder="0"
                    className="input-field"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">Monthly Burn Rate ({formData.currency})</label>
                  <input
                    type="number"
                    name="monthlyBurnRate"
                    value={formData.currentMetrics.monthlyBurnRate}
                    onChange={handleMetricsChange}
                    placeholder="0"
                    className="input-field"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">Current Runway (months)</label>
                  <input
                    type="number"
                    name="runway"
                    value={formData.currentMetrics.runway}
                    onChange={handleMetricsChange}
                    placeholder="0"
                    className="input-field"
                    min="0"
                  />
                </div>

                <div>
                  <label className="block text-sm text-gray-300 mb-2">Number of Customers</label>
                  <input
                    type="number"
                    name="customers"
                    value={formData.currentMetrics.customers}
                    onChange={handleMetricsChange}
                    placeholder="0"
                    className="input-field"
                    min="0"
                  />
                </div>
              </div>

              {/* Review Summary */}
              <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 rounded-xl p-5 border border-green-500/20 mt-6">
                <h3 className="text-white font-semibold mb-4 flex items-center gap-2">
                  <SparklesIcon className="w-5 h-5 text-green-400" />
                  Application Summary
                </h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-400">Startup</span>
                    <span className="text-white font-medium">{selectedStartup?.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Round Type</span>
                    <span className="text-white">{formData.roundType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-400">Amount Requested</span>
                    <span className="text-green-400 font-semibold">{formatCurrency(formData.amountRequested)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="flex justify-between items-center mt-8 pt-6 border-t border-white/10">
            <div>
              {step > (passedStartup ? 1 : 0) && (
                <button onClick={handleBack} className="btn btn-secondary inline-flex items-center gap-2">
                  <ArrowLeftIcon className="w-4 h-4" />
                  Back
                </button>
              )}
            </div>

            <div className="flex gap-3">
              {step >= 1 && (
                <button
                  onClick={() => handleSubmit(true)}
                  disabled={loading}
                  className="btn btn-secondary"
                >
                  Save Draft
                </button>
              )}

              {step < totalSteps ? (
                <button onClick={handleNext} className="btn btn-primary inline-flex items-center gap-2">
                  Next
                  <ArrowRightIcon className="w-4 h-4" />
                </button>
              ) : (
                <button
                  onClick={() => handleSubmit(false)}
                  disabled={loading}
                  className="btn btn-primary inline-flex items-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Submitting...
                    </>
                  ) : (
                    <>
                      Submit Application
                      <CheckCircleIcon className="w-4 h-4" />
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Help Text */}
        <p className="text-center text-gray-500 text-sm mt-6">
          Need help? <Link to="/contact" className="text-[#DAC2E2] hover:underline">Contact our team</Link>
        </p>
      </main>
    </div>
  );
};

export default FundingApplication;
