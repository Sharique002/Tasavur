import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    RocketLaunchIcon,
    ClockIcon,
    CheckCircleIcon,
    MagnifyingGlassIcon,
    UserGroupIcon,
    CalendarDaysIcon,
    XMarkIcon,
    TrashIcon,
    ArrowTopRightOnSquareIcon,
    EnvelopeIcon,
    PhoneIcon,
    GlobeAltIcon,
    ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { startupAPI, handleAPIError } from '../services/api';
import useAuthStore from '../store/authStore';
import AdminLayout from '../components/AdminLayout';
import AdminControls from '../components/AdminControls';
import RocketLoader from '../components/RocketLoader';

/**
 * Admin Startups Management - Staking AI Theme
 */
const AdminStartups = () => {
    const navigate = useNavigate();
    const { logout } = useAuthStore();

    const [loading, setLoading] = useState(true);
    const [startups, setStartups] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [domainFilter, setDomainFilter] = useState('all');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedStartups, setSelectedStartups] = useState([]);
    const [isAllSelected, setIsAllSelected] = useState(false);



    const [stats, setStats] = useState({
        total: 0,
        pending: 0,
        approved: 0,
        active: 0
    });

    const domains = [
        'FinTech', 'HealthTech', 'EdTech', 'E-commerce', 'SaaS',
        'AI/ML', 'IoT', 'CleanTech', 'AgriTech', 'Other'
    ];

    useEffect(() => {
        fetchStartups();
    }, [currentPage, statusFilter, domainFilter]);

    useEffect(() => {
        const timer = setTimeout(() => {
            if (searchQuery) fetchStartups();
            else if (searchQuery === '' && !loading) fetchStartups();
        }, 500);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const fetchStartups = async () => {
        try {
            setLoading(true);
            const params = {
                page: currentPage,
                limit: 10,
                status: statusFilter !== 'all' ? statusFilter : undefined,
                domain: domainFilter !== 'all' ? domainFilter : undefined,
                search: searchQuery || undefined
            };

            const [response] = await Promise.all([
                startupAPI.getStartups(params),
                new Promise(r => setTimeout(r, 1000))
            ]);
            const { data, stats: apiStats, pagination } = response.data;

            setStartups(data || []);
            setStats(apiStats || { total: 0, pending: 0, approved: 0, active: 0 });
            setTotalPages(pagination?.pages || 1);
        } catch (error) {
            toast.error(handleAPIError(error));
        } finally {
            setLoading(false);
        }
    };

    const handleSelectAll = (e) => {
        const checked = e.target.checked;
        setIsAllSelected(checked);
        if (checked) {
            setSelectedStartups(startups.map(s => s._id));
        } else {
            setSelectedStartups([]);
        }
    };

    const toggleStartupSelection = (id) => {
        setSelectedStartups(prev => {
            if (prev.includes(id)) {
                return prev.filter(item => item !== id);
            } else {
                return [...prev, id];
            }
        });
    };



    const allStatuses = ['Pending', 'Approved', 'Active', 'Rejected', 'Graduated', 'Inactive'];

    const getStatusBadge = (status) => {
        const styles = {
            'Pending': 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
            'Approved': 'text-[#ff7e20] bg-[#ff7e20]/10 border-[#ff7e20]/20',
            'Active': 'text-green-500 bg-green-500/10 border-green-500/20',
            'Rejected': 'text-red-500 bg-red-500/10 border-red-500/20',
            'Graduated': 'text-blue-500 bg-blue-500/10 border-blue-500/20',
            'Inactive': 'text-gray-500 bg-gray-500/10 border-gray-500/20'
        };
        return styles[status] || 'text-white/40 bg-white/5 border-white/10';
    };

    const statCards = [
        { title: 'Total Startups', value: stats.total, icon: RocketLaunchIcon },
        { title: 'Pending Review', value: stats.pending, icon: ClockIcon },
        { title: 'Approved', value: stats.approved, icon: CheckCircleIcon },
        { title: 'Active Portfolio', value: stats.active, icon: UserGroupIcon }
    ];

    if (loading && startups.length === 0) {
        return (
            <AdminLayout>
                <div className="h-[60vh] flex items-center justify-center">
                    <RocketLoader text="FETCHING" />
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="admin-stagger">
                {/* Header */}
                <div className="flex items-center justify-between mb-10">
                    <div>
                        <h1 className="admin-title uppercase tracking-tight">Startup Portfolio</h1>
                        <p className="admin-subtitle text-xs uppercase tracking-widest font-bold text-white/20">Manage and track all registered ventures</p>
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
                            </div>
                        </div>
                    ))}
                </div>

                {/* Filters Bar */}
                <div className="admin-card mb-8">
                    <div className="flex flex-col lg:flex-row gap-6 items-start lg:items-center justify-between">
                        <div className="relative flex-1 max-w-md">
                            <MagnifyingGlassIcon className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-white/20" />
                            <input
                                type="text"
                                placeholder="       Search by name, founder or domain..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="admin-input pl-12 py-3 text-xs"
                            />
                        </div>
                        <div className="flex gap-4">
                            <select
                                value={statusFilter}
                                onChange={(e) => { setStatusFilter(e.target.value); setCurrentPage(1); }}
                                className="admin-select text-xs font-bold uppercase tracking-widest"
                            >
                                <option value="all">All Status</option>
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="Active">Active</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                            <select
                                value={domainFilter}
                                onChange={(e) => { setDomainFilter(e.target.value); setCurrentPage(1); }}
                                className="admin-select text-xs font-bold uppercase tracking-widest"
                            >
                                <option value="all">All Domains</option>
                                {domains.map(d => <option key={d} value={d}>{d}</option>)}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Bulk Actions */}
                {selectedStartups.length > 0 && (
                    <div className="mb-6 animate-in slide-in-from-top-4 duration-300">
                        <AdminControls
                            selectedCount={selectedStartups.length}
                            selectedStartups={selectedStartups}
                            onActionComplete={() => {
                                fetchStartups();
                                setSelectedStartups([]);
                                setIsAllSelected(false);
                            }}
                            onSelectAll={handleSelectAll}
                            allSelected={isAllSelected}
                        />
                    </div>
                )}

                {/* Listing */}
                <div className="flex flex-col gap-3 mb-8">
                    {startups.length > 0 ? (
                        <>
                            <div className="flex items-center px-5 py-2 text-xs uppercase tracking-widest font-black text-white/20">
                                <div className="w-10">Select</div>
                                <div className="flex-1">Startup Information</div>
                                <div className="flex items-center gap-12 px-8 border-white/5">
                                    <div className="w-32">Start Date</div>
                                    <div className="w-32">Domain</div>
                                </div>
                                <div className="w-24 text-right">Actions</div>
                            </div>
                            {startups.map((startup) => (
                                <div key={startup._id} className="bg-[#1c1c1c] rounded-lg p-5 flex items-center justify-between group hover:bg-[#222222] transition-colors border border-white/5">
                                    <div className="flex items-center gap-5 flex-1 min-w-0">
                                        <input
                                            type="checkbox"
                                            checked={selectedStartups.includes(startup._id)}
                                            onChange={() => toggleStartupSelection(startup._id)}
                                            className="w-4 h-4 rounded border-white/10 bg-transparent text-[#ff7e20] focus:ring-[#ff7e20] cursor-pointer"
                                        />
                                        <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0">
                                            <RocketLaunchIcon className="w-5 h-5 text-white/20 group-hover:text-[#ff7e20] transition-colors" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-3 mb-1">
                                                <h3 className="text-sm font-bold text-white truncate">{startup.name}</h3>
                                                <span className={`text-[9px] px-2 py-0.5 rounded-full border font-black uppercase tracking-widest ${getStatusBadge(startup.status)}`}>
                                                    {startup.status}
                                                </span>
                                            </div>
                                            <p className="text-[11px] text-white/40 truncate line-clamp-1">{startup.shortDesc}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-12 px-8 border-l border-white/5">
                                        <div className="flex flex-col gap-1 w-32">
                                            <p className="text-[10px] text-white/20 uppercase font-bold">Start Date</p>
                                            <p className="text-xs text-white/60 font-medium">
                                                {new Date(startup.createdAt).toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' })}
                                            </p>
                                        </div>
                                        <div className="flex flex-col gap-1 w-32">
                                            <p className="text-[10px] text-white/20 uppercase font-bold">Domain</p>
                                            <p className="text-xs text-[#ff7e20] font-bold">{startup.domain}</p>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-3 ml-6">
                                        <button
                                            onClick={() => navigate(`/admin/startups/${startup._id}/manage`)}
                                            className="admin-btn-orange text-[10px] uppercase tracking-widest py-1.5 px-6"
                                        >
                                            Manage
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </>
                    ) : (
                        <div className="bg-[#141414] border border-dashed border-white/10 rounded-xl py-20 flex flex-col items-center justify-center">
                            <RocketLaunchIcon className="w-12 h-12 text-white/5 mb-4" />
                            <p className="text-xs font-bold uppercase tracking-widest text-white/20">No matching ventures found</p>
                        </div>
                    )}
                </div>

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-white/5 pt-8">
                        <p className="text-[10px] uppercase tracking-widest font-black text-white/20">
                            Page {currentPage} of {totalPages}
                        </p>
                        <div className="flex gap-2">
                            <button
                                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                                disabled={currentPage === 1}
                                className="px-4 py-2 text-[10px] uppercase tracking-widest font-black text-white/40 hover:text-white disabled:opacity-20 transition-all border border-white/5 rounded-lg"
                            >
                                Previous
                            </button>
                            <button
                                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                                disabled={currentPage === totalPages}
                                className="px-4 py-2 text-[10px] uppercase tracking-widest font-black text-white/40 hover:text-white disabled:opacity-20 transition-all border border-white/5 rounded-lg"
                            >
                                Next
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* ============================================================= */}
            {/* MANAGE SLIDE-OVER PANEL                                       */}
            {/* ============================================================= */}

        </AdminLayout>
    );
};

export default AdminStartups;
