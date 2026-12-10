import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  RocketLaunchIcon,
  DocumentTextIcon,
  UserGroupIcon,
  ChartBarIcon,
  PlusIcon,
  CurrencyDollarIcon,
  ClipboardDocumentListIcon,
  LightBulbIcon,
  EyeIcon,
  ArrowRightIcon,
  SparklesIcon,
  StarIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { startupAPI, fundingAPI, mentorshipAPI, handleAPIError } from '../services/api';
import useAuthStore from '../store/authStore';
import DashboardNav from '../components/DashboardNav';

/* ── Decorative SVG Components ── */
const FloralCorner = ({ className = '' }) => (
  <svg className={className} viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="30" cy="30" r="28" stroke="rgba(151,157,170,0.2)" strokeWidth="1" fill="none" />
    <circle cx="30" cy="30" r="18" stroke="rgba(193,196,205,0.15)" strokeWidth="0.5" fill="none" />
    <path d="M30 2 C35 15, 45 20, 58 30 C45 40, 35 45, 30 58 C25 45, 15 40, 2 30 C15 20, 25 15, 30 2Z" 
          fill="rgba(47,58,85,0.1)" stroke="rgba(151,157,170,0.18)" strokeWidth="0.5"/>
    <circle cx="30" cy="30" r="4" fill="rgba(151,157,170,0.25)" />
    <circle cx="30" cy="30" r="1.5" fill="rgba(209,131,169,0.3)" />
  </svg>
);

const StarField = () => (
  <div className="founder-stars-container">
    {[...Array(20)].map((_, i) => (
      <div
        key={i}
        className="founder-star"
        style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 4}s`,
          animationDuration: `${2 + Math.random() * 3}s`,
          width: `${1 + Math.random() * 2}px`,
          height: `${1 + Math.random() * 2}px`,
        }}
      />
    ))}
  </div>
);

/**
 * Founder Dashboard
 * For startup founders to manage their startups and resources
 * Theme: Blueberry Skin + White — with Middle Purple & Gold accents
 */
const FounderDashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [myStartups, setMyStartups] = useState([]);
  const [fundingApplications, setFundingApplications] = useState([]);
  const [mentorshipRequests, setMentorshipRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyStartups();
    fetchFundingApplications();
    fetchMentorshipRequests();
  }, []);

  const fetchMyStartups = async () => {
    try {
      setLoading(true);
      // Pass founder ID to filter server-side
      const userId = user?.id || user?._id;
      const response = await startupAPI.getStartups({ page: 1, limit: 10, founder: userId });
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
    } catch (error) {
      toast.error(handleAPIError(error));
    } finally {
      setLoading(false);
    }
  };

  const fetchFundingApplications = async () => {
    try {
      const response = await fundingAPI.getAll();
      setFundingApplications(response.data.data || []);
    } catch (error) {
      console.error('Error fetching funding applications:', error);
    }
  };

  const fetchMentorshipRequests = async () => {
    try {
      const response = await mentorshipAPI.getRequests({ limit: 5 });
      setMentorshipRequests(response.data.data || []);
    } catch (error) {
      console.error('Error fetching mentorship requests:', error);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      Draft: 'bg-slate-500/20 text-slate-300 border-slate-400/30',
      Submitted: 'bg-sky-500/20 text-sky-300 border-sky-400/30',
      'Under Review': 'bg-amber-500/20 text-amber-300 border-amber-400/30',
      Approved: 'bg-emerald-500/20 text-emerald-300 border-emerald-400/30',
      Rejected: 'bg-rose-500/20 text-rose-300 border-rose-400/30',
      Withdrawn: 'bg-violet-500/20 text-violet-300 border-violet-400/30',
    };
    return colors[status] || 'bg-slate-500/20 text-slate-300';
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
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center founder-bg">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-2 border-[#4A567A]/40 border-t-[#979DAA] rounded-full animate-spin" />
          <p className="text-[#B5B9C3] text-sm animate-pulse">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen founder-bg relative overflow-hidden">
      {/* Background Decorations */}
      <StarField />
      <div className="founder-gradient-orb founder-orb-1" />
      <div className="founder-gradient-orb founder-orb-2" />
      <div className="founder-gradient-orb founder-orb-3" />
      <div className="founder-gradient-orb founder-orb-4" />
      
      {/* Subtle pattern overlay */}
      <div className="founder-pattern-overlay" />

      <DashboardNav />
      
      <div className="container mx-auto px-4 pt-24 pb-12 relative z-10">
        {/* ── Header ── */}
        <div className="mb-10 animate-fade-in">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2F3A55]/40 to-[#4A567A]/20 border border-[#4A567A]/30 flex items-center justify-center">
              <SparklesIcon className="w-5 h-5 text-[#C1C4CD]" />
            </div>
            <span className="text-[#979DAA] text-sm font-medium tracking-wider uppercase">Founder Portal</span>
          </div>
          <h1 className="text-4xl md:text-5xl font-bold mb-3 font-display founder-title-gradient">
            Welcome back, {user?.name}
          </h1>
          <p className="text-[#B5B9C3]/80 text-lg">Navigate your startup journey with clarity and purpose.</p>
        </div>

        {/* ── Quick Stats ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          <div className="founder-card group relative overflow-hidden">
            <FloralCorner className="absolute -top-2 -right-2 w-16 h-16 opacity-40 group-hover:opacity-70 transition-opacity" />
            <div className="p-6 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-[#2F3A55] border border-[#4A567A]/40 flex items-center justify-center mb-4 group-hover:border-[#979DAA]/40 transition-colors">
                <RocketLaunchIcon className="w-6 h-6 text-[#7B8AA8]" />
              </div>
              <h3 className="text-[#979DAA] text-sm mb-1 font-medium">My Startups</h3>
              <p className="text-4xl font-bold text-white tracking-tight">{myStartups.length}</p>
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#4A567A]/30 to-transparent" />
          </div>
          
          <div className="founder-card group relative overflow-hidden">
            <FloralCorner className="absolute -top-2 -right-2 w-16 h-16 opacity-40 group-hover:opacity-70 transition-opacity" />
            <div className="p-6 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-[#2a3450] border border-[#4A567A]/40 flex items-center justify-center mb-4 group-hover:border-[#979DAA]/40 transition-colors">
                <UserGroupIcon className="w-6 h-6 text-[#D183A9]" />
              </div>
              <h3 className="text-[#B5B9C3] text-sm mb-1 font-medium">Mentorship Sessions</h3>
              <p className="text-4xl font-bold text-white tracking-tight">{mentorshipRequests.length}</p>
              {mentorshipRequests.filter(r => r.status === 'Matched').length > 0 && (
                <p className="text-sm text-[#D183A9] mt-1 flex items-center gap-1">
                  <StarIcon className="w-3 h-3" />
                  {mentorshipRequests.filter(r => r.status === 'Matched').length} matched
                </p>
              )}
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#4A567A]/30 to-transparent" />
          </div>
          
          <div className="founder-card group relative overflow-hidden">
            <FloralCorner className="absolute -top-2 -right-2 w-16 h-16 opacity-40 group-hover:opacity-70 transition-opacity" />
            <div className="p-6 relative z-10">
              <div className="w-12 h-12 rounded-xl bg-[#1a3a2a] border border-[#2d8659]/30 flex items-center justify-center mb-4 group-hover:border-[#d4af37]/30 transition-colors">
                <CurrencyDollarIcon className="w-6 h-6 text-[#4ade80]" />
              </div>
              <h3 className="text-[#979DAA] text-sm mb-1 font-medium">Funding Applications</h3>
              <p className="text-4xl font-bold text-white tracking-tight">{fundingApplications.length}</p>
              {fundingApplications.filter(a => a.status === 'Approved').length > 0 && (
                <p className="text-sm text-[#4ade80] mt-1 flex items-center gap-1">
                  <StarIcon className="w-3 h-3" />
                  {fundingApplications.filter(a => a.status === 'Approved').length} approved
                </p>
              )}
            </div>
            <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#4ade80]/30 to-transparent" />
          </div>
        </div>

        {/* ── Quick Actions ── */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-10">
          {[
            { to: '/onboard', icon: PlusIcon, label: 'Register Startup', desc: 'Add your startup to the platform', gradient: 'from-[#4A567A] to-[#2F3A55]', glow: '#4A567A' },
            { to: '/mentor-request', icon: UserGroupIcon, label: 'Find Mentor', desc: 'Get matched with experienced mentors', gradient: 'from-[#7B8AA8] to-[#4A567A]', glow: '#7B8AA8' },
            { to: '/funding-application', icon: CurrencyDollarIcon, label: 'Apply for Funding', desc: 'Submit funding applications', gradient: 'from-[#d4af37] to-[#b8962e]', glow: '#d4af37' },
            { to: '/my-applications', icon: ClipboardDocumentListIcon, label: 'My Applications', desc: 'Track funding applications', gradient: 'from-[#2563eb] to-[#3b82f6]', glow: '#3b82f6' },
            { to: '/resources', icon: DocumentTextIcon, label: 'Resources', desc: 'Access learning materials', gradient: 'from-[#0891b2] to-[#06b6d4]', glow: '#06b6d4' },
          ].map((action) => (
            <Link
              key={action.to}
              to={action.to}
              className="founder-action-card group"
            >
              <div className={`bg-gradient-to-br ${action.gradient} p-3 rounded-xl w-fit mb-4 shadow-lg group-hover:shadow-xl transition-all duration-300`}
                   style={{ boxShadow: `0 4px 15px ${action.glow}20` }}>
                <action.icon className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-base font-semibold text-white mb-1 group-hover:text-[#C1C4CD] transition-colors">{action.label}</h3>
              <p className="text-[#979DAA]/60 text-xs leading-relaxed">{action.desc}</p>
              <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity">
                <ArrowRightIcon className="w-4 h-4 text-[#979DAA]" />
              </div>
            </Link>
          ))}
        </div>

        {/* ── Funding Applications Section ── */}
        <div className="founder-section-card mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#1a3a2a] border border-[#2d8659]/30 flex items-center justify-center">
                <CurrencyDollarIcon className="w-4 h-4 text-[#4ade80]" />
              </div>
              My Funding Applications
            </h2>
            <Link to="/my-applications" className="text-[#979DAA] hover:text-[#C1C4CD] text-sm flex items-center gap-1 transition-colors">
              View All
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>

          {fundingApplications.length === 0 ? (
            <div className="text-center py-16 relative">
              <div className="w-20 h-20 rounded-2xl bg-[#1a2236] border border-[#2F3A55]/50 flex items-center justify-center mx-auto mb-5">
                <CurrencyDollarIcon className="w-10 h-10 text-[#4A567A]/50" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No Applications Yet</h3>
              <p className="text-[#979DAA]/60 mb-6">Apply for funding to grow your startup</p>
              <Link to="/funding-application" className="founder-btn-primary">
                Apply for Funding
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {fundingApplications.slice(0, 5).map((app) => (
                <div
                  key={app._id}
                  className="founder-list-item group"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-white font-semibold">{app.startup?.name || 'Unknown Startup'}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(app.status)}`}>
                          {app.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm">
                        <span className="text-[#d4af37] font-medium">
                          {formatCurrency(app.amountRequested, app.currency)}
                        </span>
                        <span className="text-[#979DAA]/60">{app.roundType}</span>
                        <span className="text-[#979DAA]/40">{formatDate(app.createdAt)}</span>
                      </div>
                    </div>

                    {/* USP Preview */}
                    {app.usp?.headline && (
                      <div className="bg-[#2F3A55]/10 rounded-lg px-3 py-2 border border-[#4A567A]/20 max-w-xs">
                        <div className="flex items-center gap-1 mb-1">
                          <LightBulbIcon className="w-4 h-4 text-[#7B8AA8]" />
                          <span className="text-xs text-[#979DAA]/80">Your Pitch</span>
                        </div>
                        <p className="text-white text-sm line-clamp-1">{app.usp.headline}</p>
                      </div>
                    )}

                    {/* Investor Interest */}
                    {app.investorInterestLevel && app.investorInterestLevel !== 'Not Reviewed' && (
                      <div className={`px-3 py-2 rounded-lg text-center border ${
                        app.investorInterestLevel === 'Very High' ? 'bg-emerald-500/10 border-emerald-500/20' :
                        app.investorInterestLevel === 'High' ? 'bg-emerald-500/8 border-emerald-500/15' :
                        app.investorInterestLevel === 'Medium' ? 'bg-amber-500/10 border-amber-500/20' :
                        'bg-slate-500/10 border-slate-500/20'
                      }`}>
                        <p className="text-xs text-[#979DAA]/50">Interest</p>
                        <p className={`text-sm font-medium ${
                          app.investorInterestLevel === 'Very High' ? 'text-emerald-400' :
                          app.investorInterestLevel === 'High' ? 'text-emerald-400' :
                          app.investorInterestLevel === 'Medium' ? 'text-amber-400' :
                          'text-slate-400'
                        }`}>{app.investorInterestLevel}</p>
                      </div>
                    )}

                    <Link
                      to="/my-applications"
                      className="text-[#979DAA] hover:text-[#C1C4CD] flex items-center gap-1 text-sm transition-colors"
                    >
                      <EyeIcon className="w-4 h-4" />
                      Details
                    </Link>
                  </div>

                  {/* Progress bar for under review */}
                  {app.status === 'Under Review' && (
                    <div className="mt-4 pt-4 border-t border-[#2F3A55]/40">
                      <div className="flex justify-between text-xs text-[#979DAA]/50 mb-2">
                        <span>Under review by investors</span>
                        <span>Est. 5-7 business days</span>
                      </div>
                      <div className="h-1.5 bg-[#1a2236] rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-[#4A567A] to-[#7B8AA8] rounded-full founder-progress-glow"
                          style={{ width: '60%' }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* ── AI Mentorship Section ── */}
        <div className="founder-section-card mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#2a3450] border border-[#4A567A]/30 flex items-center justify-center">
                <UserGroupIcon className="w-4 h-4 text-[#C1C4CD]" />
              </div>
              AI Mentor Matching
            </h2>
            <Link to="/mentorship/my-requests" className="text-[#979DAA] hover:text-[#C1C4CD] text-sm flex items-center gap-1 transition-colors">
              View All
              <ArrowRightIcon className="w-4 h-4" />
            </Link>
          </div>

          {mentorshipRequests.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 rounded-2xl bg-[#1e2640] border border-[#2F3A55]/40 flex items-center justify-center mx-auto mb-5">
                <UserGroupIcon className="w-10 h-10 text-[#4A567A]/50" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No Mentorship Requests</h3>
              <p className="text-[#979DAA]/60 mb-3">Our AI engine matches you with the perfect mentor based on:</p>
              <div className="flex flex-wrap justify-center gap-2 mb-6">
                {['Skill Matching', 'Domain Expertise', 'Stage Fit', 'Availability', 'Past Success'].map(tag => (
                  <span key={tag} className="px-3 py-1.5 rounded-full text-xs bg-[#1e2640] text-[#B5B9C3] border border-[#2F3A55]/30 font-medium">
                    {tag}
                  </span>
                ))}
              </div>
              <Link to="/mentor-request" className="founder-btn-secondary">
                <SparklesIcon className="w-4 h-4" />
                Find AI-Matched Mentor
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {mentorshipRequests.slice(0, 3).map((req) => (
                <div
                  key={req._id}
                  className="founder-list-item group"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-white font-semibold">{req.topic}</h3>
                        <span className={`px-3 py-1 rounded-full text-xs font-medium border ${
                          req.status === 'Matched' ? 'bg-[#2F3A55]/25 text-[#C1C4CD] border-[#4A567A]/30' :
                          req.status === 'Scheduled' ? 'bg-violet-500/15 text-violet-300 border-violet-400/25' :
                          req.status === 'Completed' ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/25' :
                          req.status === 'Pending' ? 'bg-amber-500/15 text-amber-300 border-amber-400/25' :
                          'bg-slate-500/15 text-slate-300 border-slate-400/25'
                        }`}>
                          {req.status}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-2 text-sm">
                        {req.skills?.slice(0, 3).map(skill => (
                          <span key={skill} className="text-[#B5B9C3] bg-[#1e2640] px-2.5 py-0.5 rounded-md text-xs border border-[#2F3A55]/30">
                            {skill}
                          </span>
                        ))}
                        {req.matchedMentors?.length > 0 && (
                          <span className="text-[#4ade80] text-xs flex items-center gap-1">
                            <StarIcon className="w-3 h-3" />
                            {req.matchedMentors.length} mentors matched
                          </span>
                        )}
                      </div>
                    </div>

                    {/* AI Score Preview */}
                    {req.matchedMentors?.length > 0 && req.matchedMentors[0]?.score && (
                      <div className="bg-[#1e2640] rounded-xl px-4 py-3 border border-[#2F3A55]/30 text-center">
                        <p className="text-2xl font-bold text-[#C1C4CD]">{Math.round(req.matchedMentors[0].score)}%</p>
                        <p className="text-xs text-[#979DAA]/50">Top Match</p>
                      </div>
                    )}

                    {/* Top Mentor Preview */}
                    {req.matchedMentors?.length > 0 && req.matchedMentors[0]?.mentor && (
                      <div className="text-sm">
                        <p className="text-white font-medium">{req.matchedMentors[0].mentor.name || 'Mentor'}</p>
                        <p className="text-[#979DAA]/40 text-xs">
                          {req.matchedMentors[0].mentor.expertise?.slice(0, 2).join(', ')}
                        </p>
                      </div>
                    )}

                    <Link
                      to="/mentorship/my-requests"
                      className="text-[#979DAA] hover:text-[#C1C4CD] flex items-center gap-1 text-sm transition-colors"
                    >
                      <EyeIcon className="w-4 h-4" />
                      View
                    </Link>
                  </div>

                  {/* Notes (AI Summary) */}
                  {req.notes && (
                    <div className="mt-3 pt-3 border-t border-[#2F3A55]/30">
                      <p className="text-xs text-[#979DAA]/40 flex items-center gap-1 mb-1">
                        <SparklesIcon className="w-3 h-3 text-[#979DAA]/50" /> AI Insight
                      </p>
                      <p className="text-[#979DAA]/70 text-sm line-clamp-2">{req.notes}</p>
                    </div>
                  )}
                </div>
              ))}

              <div className="text-center pt-4">
                <Link to="/mentor-request" className="text-[#979DAA] hover:text-[#C1C4CD] text-sm inline-flex items-center gap-2 transition-colors">
                  <PlusIcon className="w-4 h-4" />
                  Request New AI Mentor Match
                  <ArrowRightIcon className="w-3 h-3" />
                </Link>
              </div>
            </div>
          )}
        </div>

        {/* ── My Startups ── */}
        <div className="founder-section-card">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-[#2F3A55] border border-[#4A567A]/30 flex items-center justify-center">
                <RocketLaunchIcon className="w-4 h-4 text-[#7B8AA8]" />
              </div>
              My Startups
            </h2>
            <Link to="/onboard" className="founder-btn-primary text-sm flex items-center gap-2">
              <PlusIcon className="w-4 h-4" />
              Add Startup
            </Link>
          </div>

          {myStartups.length === 0 ? (
            <div className="text-center py-16">
              <div className="w-20 h-20 rounded-2xl bg-[#1a2236] border border-[#2F3A55]/50 flex items-center justify-center mx-auto mb-5">
                <RocketLaunchIcon className="w-10 h-10 text-[#4A567A]/40" />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No Startups Yet</h3>
              <p className="text-[#979DAA]/60 mb-6">Start your journey by registering your first startup</p>
              <Link to="/onboard" className="founder-btn-primary">
                Register Your Startup
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {myStartups.map((startup) => (
                <div
                  key={startup._id}
                  className="founder-startup-card group"
                  onClick={() => navigate(`/startups/${startup._id}`)}
                >
                  {/* Decorative corner */}
                  <FloralCorner className="absolute -top-1 -right-1 w-14 h-14 opacity-30 group-hover:opacity-60 transition-opacity" />
                  
                  <div className="relative z-10">
                    <div className="flex items-start justify-between mb-4">
                      <h3 className="text-white font-bold text-lg group-hover:text-[#C1C4CD] transition-colors">{startup.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        startup.status === 'Approved' ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' :
                        startup.status === 'Pending' ? 'bg-amber-500/15 text-amber-400 border border-amber-500/20' :
                        'bg-rose-500/15 text-rose-400 border border-rose-500/20'
                      }`}>
                        {startup.status}
                      </span>
                    </div>
                    <p className="text-[#979DAA]/60 text-sm mb-4 line-clamp-2">{startup.shortDesc}</p>
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-[#7B8AA8] bg-[#2F3A55]/20 px-2.5 py-1 rounded-md border border-[#4A567A]/20">{startup.domain}</span>
                      <span className="text-[#979DAA]/50">{startup.stage}</span>
                    </div>
                  </div>
                  
                  {/* Bottom glow line */}
                  <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-[#4A567A]/35 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default FounderDashboard;
