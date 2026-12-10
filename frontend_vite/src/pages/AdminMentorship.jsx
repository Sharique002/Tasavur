import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    UserGroupIcon,
    ClockIcon,
    CheckCircleIcon,
    MagnifyingGlassIcon,
    AcademicCapIcon,
    CalendarDaysIcon,
    ChatBubbleLeftRightIcon,
    StarIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { mentorshipAPI, handleAPIError } from '../services/api';
import AdminLayout from '../components/AdminLayout';
import RocketLoader from '../components/RocketLoader';

/**
 * Admin Mentorship Page - Staking AI Theme
 */
const AdminMentorship = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('overview');
    const [mentors, setMentors] = useState([]);
    const [requests, setRequests] = useState([]);
    const [mentorSearch, setMentorSearch] = useState('');
    const [requestFilter, setRequestFilter] = useState('all');
    const [stats, setStats] = useState({
        totalMentors: 0,
        activeMentors: 0,
        totalRequests: 0,
        pendingRequests: 0,
        matchedRequests: 0,
        completedSessions: 0
    });

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);
            console.log('🔄 fetchData: Requesting mentors and requests...');
            const [[mentorsRes, requestsRes]] = await Promise.all([
                Promise.all([
                    mentorshipAPI.getMentors({ limit: 100 }),
                    mentorshipAPI.getRequests({ limit: 100 })
                ]),
                new Promise(r => setTimeout(r, 1000))
            ]);
            console.log('✅ fetchData: Received response from mentorship API');

            const mentorsData = mentorsRes.data.data || [];
            const requestsData = requestsRes.data.data || [];

            setMentors(mentorsData);
            setRequests(requestsData);

            setStats({
                totalMentors: mentorsData.length,
                activeMentors: mentorsData.filter(m => m.isActive && m.availability !== 'Unavailable').length,
                totalRequests: requestsData.length,
                pendingRequests: requestsData.filter(r => r.status === 'Pending').length,
                matchedRequests: requestsData.filter(r => r.status === 'Matched').length,
                completedSessions: requestsData.filter(r => r.status === 'Completed').length
            });
        } catch (error) {
            console.error('❌ fetchData: Error fetching mentorship data:', error);
            if (error.response) {
                console.error('Data:', error.response.data);
                console.error('Status:', error.response.status);
            }
            toast.error(handleAPIError(error));
        } finally {
            setLoading(false);
        }
    };

    const filteredMentors = mentors.filter(mentor => {
        if (!mentorSearch) return true;
        const search = mentorSearch.toLowerCase();
        return (
            mentor.name?.toLowerCase().includes(search) ||
            mentor.expertise?.some(e => e.toLowerCase().includes(search))
        );
    });

    const filteredRequests = requests.filter(request => {
        if (requestFilter === 'all') return true;
        return request.status?.toLowerCase() === requestFilter.toLowerCase();
    });

    const getStatusBadge = (status) => {
        const styles = {
            'Pending': 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
            'Matched': 'text-blue-500 bg-blue-500/10 border-blue-500/20',
            'Scheduled': 'text-[#ff7e20] bg-[#ff7e20]/10 border-[#ff7e20]/20',
            'Completed': 'text-green-500 bg-green-500/10 border-green-500/20',
            'Cancelled': 'text-red-500 bg-red-500/10 border-red-500/20'
        };
        return styles[status] || 'text-white/40 bg-white/5 border-white/10';
    };

    const statCards = [
        { title: 'Total Mentors', value: stats.totalMentors, subtext: `${stats.activeMentors} active`, icon: UserGroupIcon },
        { title: 'Pending Requests', value: stats.pendingRequests, subtext: 'Awaiting match', icon: ClockIcon },
        { title: 'Matched Requests', value: stats.matchedRequests, subtext: 'In progress', icon: ChatBubbleLeftRightIcon },
        { title: 'Completed Sessions', value: stats.completedSessions, subtext: 'Finished', icon: CheckCircleIcon }
    ];

    if (loading) {
        return (
            <div className="admin-page flex items-center justify-center">
                <RocketLoader text="FETCHING" />
            </div>
        );
    }

    return (
        <AdminLayout>
            <div className="admin-stagger">
                {/* Header */}
                <div className="flex items-center justify-between mb-10">
                    <div>
                        <h1 className="admin-title uppercase tracking-tight">Mentorship Program</h1>
                        <p className="admin-subtitle">Manage mentors and track session requests</p>
                    </div>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
                    {statCards.map((stat, index) => (
                        <div key={index} className="admin-card group hover:scale-[1.02] transition-transform cursor-pointer">
                            <div className="flex items-start justify-between">
                                <div className="p-3 rounded-lg bg-white/5 text-[#ff7e20] group-hover:bg-[#ff7e20]/10 transition-colors">
                                    <stat.icon className="w-5 h-5" />
                                </div>
                            </div>
                            <div className="mt-4">
                                <p className="text-[10px] uppercase tracking-widest font-black text-white/20">{stat.title}</p>
                                <p className="text-2xl font-bold mt-1 text-white">{stat.value.toLocaleString()}</p>
                                <p className="text-[9px] text-[#ff7e20]/40 font-bold uppercase tracking-widest mt-1">{stat.subtext}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Tabs */}
                <div className="flex items-center gap-8 mb-8 border-b border-white/5">
                    {['overview', 'mentors', 'requests'].map((tab) => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`pb-4 text-xs font-bold uppercase tracking-widest transition-all px-2 ${activeTab === tab ? 'text-[#ff7e20] border-b-2 border-[#ff7e20]' : 'text-white/20 hover:text-white/40'
                                }`}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                {/* Overview Tab */}
                {activeTab === 'overview' && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Recent Mentors */}
                        <div className="bg-[#141414] rounded-xl overflow-hidden border border-white/5">
                            <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
                                <h2 className="text-[10px] uppercase tracking-widest text-[#ff7e20] font-bold">Recent Mentors</h2>
                                <button onClick={() => setActiveTab('mentors')} className="text-[10px] uppercase tracking-widest text-white/20 hover:text-white">View All</button>
                            </div>
                            <div className="flex flex-col">
                                {mentors.slice(0, 5).map((mentor) => (
                                    <div key={mentor._id} className="px-6 py-4 border-b border-white/5 last:border-0 flex items-center justify-between hover:bg-white/[0.02]">
                                        <div className="flex items-center gap-4">
                                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold text-white/60">
                                                {mentor.name?.charAt(0)}
                                            </div>
                                            <div>
                                                <p className="text-xs font-bold text-white">{mentor.name}</p>
                                                <p className="text-[10px] text-white/30">{mentor.expertise?.slice(0, 1)}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1 text-yellow-500">
                                            <StarIcon className="w-3 h-3 fill-current" />
                                            <span className="text-[10px] font-bold">{mentor.rating?.toFixed(1) || '0.0'}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Recent Requests */}
                        <div className="bg-[#141414] rounded-xl overflow-hidden border border-white/5">
                            <div className="px-6 py-5 border-b border-white/5 flex items-center justify-between">
                                <h2 className="text-[10px] uppercase tracking-widest text-[#ff7e20] font-bold">Incoming Requests</h2>
                                <button onClick={() => setActiveTab('requests')} className="text-[10px] uppercase tracking-widest text-white/20 hover:text-white">View All</button>
                            </div>
                            <div className="flex flex-col">
                                {requests.slice(0, 5).map((request) => (
                                    <div key={request._id} className="px-6 py-4 border-b border-white/5 last:border-0 flex items-center justify-between hover:bg-white/[0.02]">
                                        <div className="min-w-0 pr-4">
                                            <p className="text-xs font-bold text-white truncate">{request.topic}</p>
                                            <p className="text-[10px] text-white/30 truncate">{request.startup?.name}</p>
                                        </div>
                                        <span className={`text-[9px] px-2 py-0.5 rounded-full border font-bold uppercase tracking-widest ${getStatusBadge(request.status)}`}>
                                            {request.status}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* Mentors Tab */}
                {activeTab === 'mentors' && (
                    <div className="admin-stagger">
                        <div className="flex items-center mb-8">
                            <div className="relative flex-1 max-w-sm">
                                <MagnifyingGlassIcon className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                                <input
                                    type="text"
                                    placeholder="       Search mentors..."
                                    value={mentorSearch}
                                    onChange={(e) => setMentorSearch(e.target.value)}
                                    className="admin-input pl-11 py-2 text-xs"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col gap-3">
                            {filteredMentors.map((mentor) => (
                                <div key={mentor._id} className="bg-[#1c1c1c] rounded-lg p-5 flex items-center justify-between group border border-white/5">
                                    <div className="flex items-center gap-5">
                                        <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center text-sm font-bold text-white/40">
                                            {mentor.name?.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <h3 className="text-sm font-bold text-white">{mentor.name}</h3>
                                                <div className="flex items-center gap-1 text-yellow-500">
                                                    <StarIcon className="w-3 h-3 fill-current" />
                                                    <span className="text-[10px] font-bold">{mentor.rating?.toFixed(1) || '0.0'}</span>
                                                </div>
                                            </div>
                                            <div className="flex gap-2">
                                                {mentor.expertise?.slice(0, 3).map((e, i) => (
                                                    <span key={i} className="text-[10px] text-[#ff7e20] font-bold uppercase">{e}</span>
                                                ))}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-12 text-right">
                                        <div>
                                            <p className="text-[10px] text-white/20 uppercase font-bold">Sessions</p>
                                            <p className="text-xs text-white/60 font-bold">{mentor.sessionsCompleted || 0}</p>
                                        </div>
                                        <div>
                                            <p className="text-[10px] text-white/20 uppercase font-bold">Status</p>
                                            <p className={`text-xs font-bold ${mentor.availability === 'Available' ? 'text-green-500' : 'text-white/20'}`}>
                                                {mentor.availability}
                                            </p>
                                        </div>
                                        <button className="admin-btn-orange text-[10px] py-1.5 uppercase tracking-widest">Profile</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Requests Tab */}
                {activeTab === 'requests' && (
                    <div className="admin-stagger">
                        <div className="flex gap-2 mb-8">
                            {['all', 'pending', 'matched', 'scheduled', 'completed'].map((f) => (
                                <button
                                    key={f}
                                    onClick={() => setRequestFilter(f)}
                                    className={`text-[10px] px-4 py-1.5 rounded-full uppercase tracking-widest font-bold border transition-all ${requestFilter === f
                                        ? 'bg-[#ff7e20] text-black border-[#ff7e20]'
                                        : 'text-white/40 border-white/5 hover:border-white/20'
                                        }`}
                                >
                                    {f}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-col gap-3">
                            {filteredRequests.map((request) => (
                                <div key={request._id} className="bg-[#1c1c1c] rounded-lg p-5 flex items-center justify-between border border-white/5 hover:bg-[#222222] transition-colors">
                                    <div className="flex flex-1 min-w-0 pr-10">
                                        <div className="flex flex-col gap-1 min-w-0">
                                            <div className="flex items-center gap-3">
                                                <h3 className="text-sm font-bold text-white truncate">{request.topic}</h3>
                                                <span className={`text-[9px] px-2 py-0.5 rounded-full border font-bold uppercase tracking-widest ${getStatusBadge(request.status)}`}>
                                                    {request.status}
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-white/40 truncate">For {request.startup?.name}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-12 shrink-0">
                                        <div className="w-32">
                                            <p className="text-[10px] text-white/20 uppercase font-bold">Requested On</p>
                                            <p className="text-xs text-white/60 font-bold">
                                                {new Date(request.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short' })}
                                            </p>
                                        </div>
                                        <button className="admin-btn-orange text-[10px] py-1.5 uppercase tracking-widest">Match</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        </AdminLayout>
    );
};

export default AdminMentorship;

