import { useState, useEffect } from 'react';
import {
    UserGroupIcon,
    RocketLaunchIcon,
    AcademicCapIcon,
    DocumentChartBarIcon,
    ArrowUpIcon,
    ArrowDownIcon,
    XMarkIcon,
    ArrowDownTrayIcon,
    ClipboardDocumentListIcon,
    UserIcon,
    ArrowPathIcon,
    CheckCircleIcon
} from '@heroicons/react/24/outline';
import { adminAPI, handleAPIError } from '../services/api';
import AdminLayout from '../components/AdminLayout';
import RocketLoader from '../components/RocketLoader';
import toast from 'react-hot-toast';

// =========================================================================
// NETWORK GROWTH CHART COMPONENT
// =========================================================================
const NetworkGrowthChart = () => {
    const [hoveredPoint, setHoveredPoint] = useState(null);
    const [animProgress, setAnimProgress] = useState(0);
    const [chartData, setChartData] = useState(null);
    const [chartLoading, setChartLoading] = useState(true);
    const [viewMode, setViewMode] = useState('cumulative'); // 'cumulative' or 'monthly'
    const [timeRange, setTimeRange] = useState(6); // 6 or 12 months

    const fetchGrowthData = async (months, isRefresh = false) => {
        try {
            if (!isRefresh) setChartLoading(true);
            const response = await adminAPI.getGrowthChart(months);
            const { labels, series } = response.data;
            setChartData({
                labels,
                series: [
                    { name: 'Users', monthly: series.users.monthly, cumulative: series.users.cumulative, color: '#3b82f6', gradientId: 'gradUsers' },
                    { name: 'Startups', monthly: series.startups.monthly, cumulative: series.startups.cumulative, color: '#ff7e20', gradientId: 'gradStartups' },
                    { name: 'Mentors', monthly: series.mentors.monthly, cumulative: series.mentors.cumulative, color: '#a855f7', gradientId: 'gradMentors' },
                    { name: 'Investors', monthly: series.investors.monthly, cumulative: series.investors.cumulative, color: '#06b6d4', gradientId: 'gradInvestors' },
                ]
            });
        } catch (error) {
            console.error('Growth chart error:', error);
        } finally {
            setChartLoading(false);
        }
    };

    // Fetch on mount and when time range changes
    useEffect(() => {
        fetchGrowthData(timeRange);
    }, [timeRange]);

    // Auto-refresh every 30 seconds
    useEffect(() => {
        const interval = setInterval(() => {
            fetchGrowthData(timeRange, true);
        }, 30000);
        return () => clearInterval(interval);
    }, [timeRange]);

    useEffect(() => {
        if (!chartData) return;
        setAnimProgress(0);
        let start = null;
        const duration = 800;
        const animate = (ts) => {
            if (!start) start = ts;
            const progress = Math.min((ts - start) / duration, 1);
            setAnimProgress(progress);
            if (progress < 1) requestAnimationFrame(animate);
        };
        requestAnimationFrame(animate);
    }, [chartData, viewMode]);

    if (chartLoading || !chartData) {
        return (
            <div className="admin-card min-h-[400px] flex flex-col">
                <h3 className="text-xs font-black uppercase tracking-widest text-[#ff7e20] mb-6">Network Growth</h3>
                <div className="flex-1 flex items-center justify-center border border-white/5 rounded bg-black/20">
                    <div className="flex flex-col items-center gap-3">
                        <div className="w-6 h-6 border-2 border-[#ff7e20]/30 border-t-[#ff7e20] rounded-full animate-spin"></div>
                        <p className="text-[10px] uppercase tracking-widest font-bold text-white/20">Loading chart data...</p>
                    </div>
                </div>
            </div>
        );
    }

    const activeSeries = chartData.series.map(s => ({
        ...s,
        data: viewMode === 'cumulative' ? s.cumulative : s.monthly
    }));

    const padding = { top: 20, right: 20, bottom: 40, left: 50 };
    const width = 700;
    const height = 320;
    const chartW = width - padding.left - padding.right;
    const chartH = height - padding.top - padding.bottom;

    const allValues = activeSeries.flatMap(s => s.data);
    const maxVal = Math.max(...allValues, 1);
    const niceMax = Math.ceil(maxVal / 5) * 5 || 5;
    const yTicks = 5;

    const getX = (i) => padding.left + (i / (chartData.labels.length - 1)) * chartW;
    const getY = (v) => padding.top + chartH - (v / niceMax) * chartH;

    const buildPath = (data) => {
        return data.map((v, i) => {
            const x = getX(i);
            const y = getY(v);
            const animY = getY(0) + (y - getY(0)) * animProgress;
            return `${i === 0 ? 'M' : 'L'}${x},${animY}`;
        }).join(' ');
    };

    const buildAreaPath = (data) => {
        const line = buildPath(data);
        const lastX = getX(data.length - 1);
        const firstX = getX(0);
        const bottomY = getY(0);
        return `${line} L${lastX},${bottomY} L${firstX},${bottomY} Z`;
    };

    return (
        <div className="admin-card min-h-[400px] flex flex-col">
            <div className="flex items-center justify-between mb-6 flex-wrap gap-3">
                <div className="flex items-center gap-3">
                    <h3 className="text-xs font-black uppercase tracking-widest text-[#ff7e20]">Network Growth</h3>
                    <div className="flex items-center gap-1.5">
                        <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                        <span className="text-[8px] uppercase tracking-widest font-bold text-green-500/60">Live</span>
                    </div>
                    <div className="flex bg-white/5 rounded-lg overflow-hidden">
                        <button
                            onClick={() => setViewMode('cumulative')}
                            className={`px-3 py-1 text-[9px] uppercase tracking-widest font-bold transition-colors ${viewMode === 'cumulative' ? 'bg-[#ff7e20]/20 text-[#ff7e20]' : 'text-white/30 hover:text-white/50'}`}
                        >Total</button>
                        <button
                            onClick={() => setViewMode('monthly')}
                            className={`px-3 py-1 text-[9px] uppercase tracking-widest font-bold transition-colors ${viewMode === 'monthly' ? 'bg-[#ff7e20]/20 text-[#ff7e20]' : 'text-white/30 hover:text-white/50'}`}
                        >Monthly</button>
                    </div>
                    <div className="flex bg-white/5 rounded-lg overflow-hidden">
                        <button
                            onClick={() => setTimeRange(6)}
                            className={`px-3 py-1 text-[9px] uppercase tracking-widest font-bold transition-colors ${timeRange === 6 ? 'bg-[#ff7e20]/20 text-[#ff7e20]' : 'text-white/30 hover:text-white/50'}`}
                        >6M</button>
                        <button
                            onClick={() => setTimeRange(12)}
                            className={`px-3 py-1 text-[9px] uppercase tracking-widest font-bold transition-colors ${timeRange === 12 ? 'bg-[#ff7e20]/20 text-[#ff7e20]' : 'text-white/30 hover:text-white/50'}`}
                        >1Y</button>
                    </div>
                </div>
                <div className="flex items-center gap-4">
                    {activeSeries.map(s => (
                        <div key={s.name} className="flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }}></span>
                            <span className="text-[10px] uppercase tracking-widest font-bold text-white/40">{s.name}</span>
                        </div>
                    ))}
                </div>
            </div>
            <div className="flex-1 border border-white/5 rounded bg-black/20 relative overflow-hidden p-2">
                <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full" preserveAspectRatio="xMidYMid meet">
                    <defs>
                        {activeSeries.map(s => (
                            <linearGradient key={s.gradientId} id={s.gradientId} x1="0" y1="0" x2="0" y2="1">
                                <stop offset="0%" stopColor={s.color} stopOpacity="0.3" />
                                <stop offset="100%" stopColor={s.color} stopOpacity="0" />
                            </linearGradient>
                        ))}
                    </defs>

                    {/* Horizontal grid lines */}
                    {Array.from({ length: yTicks + 1 }, (_, i) => {
                        const val = Math.round((niceMax / yTicks) * i);
                        const y = getY(val);
                        return (
                            <g key={`grid-${i}`}>
                                <line x1={padding.left} y1={y} x2={width - padding.right} y2={y} stroke="rgba(255,255,255,0.05)" strokeWidth="1" />
                                <text x={padding.left - 10} y={y + 4} textAnchor="end" fill="rgba(255,255,255,0.25)" fontSize="10" fontWeight="700">{val}</text>
                            </g>
                        );
                    })}

                    {/* X-axis labels */}
                    {chartData.labels.map((label, i) => (
                        <text key={`${label}-${i}`} x={getX(i)} y={height - 8} textAnchor="middle" fill="rgba(255,255,255,0.25)" fontSize="10" fontWeight="700" style={{ textTransform: 'uppercase', letterSpacing: '0.1em' }}>{label}</text>
                    ))}

                    {/* Area fills */}
                    {activeSeries.map(s => (
                        <path key={`area-${s.name}`} d={buildAreaPath(s.data)} fill={`url(#${s.gradientId})`} />
                    ))}

                    {/* Lines */}
                    {activeSeries.map(s => (
                        <path key={`line-${s.name}`} d={buildPath(s.data)} fill="none" stroke={s.color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                    ))}

                    {/* Data points & hover zones */}
                    {activeSeries.map((s, si) =>
                        s.data.map((v, i) => {
                            const x = getX(i);
                            const y = getY(0) + (getY(v) - getY(0)) * animProgress;
                            const isHovered = hoveredPoint?.si === si && hoveredPoint?.i === i;
                            return (
                                <g key={`pt-${si}-${i}`}
                                    onMouseEnter={() => setHoveredPoint({ si, i, x, y, value: v, name: s.name, color: s.color, month: chartData.labels[i] })}
                                    onMouseLeave={() => setHoveredPoint(null)}
                                    style={{ cursor: 'pointer' }}
                                >
                                    <circle cx={x} cy={y} r="12" fill="transparent" />
                                    <circle cx={x} cy={y} r={isHovered ? 5 : 3.5} fill={s.color} stroke="#141414" strokeWidth="2"
                                        style={{ transition: 'r 0.15s ease' }} />
                                    {isHovered && <circle cx={x} cy={y} r="10" fill={s.color} opacity="0.15" />}
                                </g>
                            );
                        })
                    )}

                    {/* Tooltip */}
                    {hoveredPoint && (
                        <g>
                            <rect x={hoveredPoint.x - 45} y={hoveredPoint.y - 42} width="90" height="30" rx="6" fill="#1c1c1c" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                            <text x={hoveredPoint.x} y={hoveredPoint.y - 27} textAnchor="middle" fill="rgba(255,255,255,0.5)" fontSize="9" fontWeight="700">{hoveredPoint.month}</text>
                            <text x={hoveredPoint.x} y={hoveredPoint.y - 16} textAnchor="middle" fill={hoveredPoint.color} fontSize="12" fontWeight="800">{hoveredPoint.name}: {hoveredPoint.value}</text>
                        </g>
                    )}
                </svg>
            </div>
        </div>
    );
};

const AdminDashboard = () => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    // Audit Logs state
    const [showAuditLogs, setShowAuditLogs] = useState(false);
    const [auditLogs, setAuditLogs] = useState([]);
    const [auditLoading, setAuditLoading] = useState(false);

    // Export state
    const [exporting, setExporting] = useState(false);

    useEffect(() => {
        fetchStats();
    }, []);

    const fetchStats = async () => {
        try {
            setLoading(true);
            const [response] = await Promise.all([
                adminAPI.getSystemStats(),
                new Promise(r => setTimeout(r, 1000))
            ]);
            setStats(response.data);
        } catch (error) {
            toast.error(handleAPIError(error));
        } finally {
            setLoading(false);
        }
    };

    // =========================================================================
    // AUDIT LOGS
    // =========================================================================

    const openAuditLogs = async () => {
        setShowAuditLogs(true);
        setAuditLoading(true);
        try {
            const response = await adminAPI.getAuditLogs({ limit: 50 });
            setAuditLogs(response.data.data || []);
        } catch (error) {
            toast.error(handleAPIError(error));
        } finally {
            setAuditLoading(false);
        }
    };

    const getLogTypeStyles = (type) => {
        const map = {
            user: { bg: 'bg-blue-500/10', text: 'text-blue-400', icon: UserIcon },
            startup: { bg: 'bg-orange-500/10', text: 'text-[#ff7e20]', icon: RocketLaunchIcon },
            mentorship: { bg: 'bg-purple-500/10', text: 'text-purple-400', icon: AcademicCapIcon },
        };
        return map[type] || { bg: 'bg-white/5', text: 'text-white/40', icon: ClipboardDocumentListIcon };
    };

    const getLogStatusBadge = (status) => {
        const map = {
            active: 'text-green-400 bg-green-500/10',
            inactive: 'text-red-400 bg-red-500/10',
            pending: 'text-yellow-400 bg-yellow-500/10',
            approved: 'text-green-400 bg-green-500/10',
            matched: 'text-blue-400 bg-blue-500/10',
            completed: 'text-green-400 bg-green-500/10',
            cancelled: 'text-red-400 bg-red-500/10',
        };
        return map[status] || 'text-white/40 bg-white/5';
    };

    const formatTimestamp = (ts) => {
        if (!ts) return '—';
        const d = new Date(ts);
        const now = new Date();
        const diffMs = now - d;
        const diffMins = Math.floor(diffMs / 60000);
        const diffHrs = Math.floor(diffMs / 3600000);
        const diffDays = Math.floor(diffMs / 86400000);

        if (diffMins < 1) return 'just now';
        if (diffMins < 60) return `${diffMins}m ago`;
        if (diffHrs < 24) return `${diffHrs}h ago`;
        if (diffDays < 7) return `${diffDays}d ago`;
        return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    };

    // =========================================================================
    // EXPORT DATA
    // =========================================================================

    const handleExport = async () => {
        setExporting(true);
        try {
            const response = await adminAPI.exportData('all');
            const blob = new Blob([JSON.stringify(response.data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `tasavur-export-${new Date().toISOString().split('T')[0]}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            toast.success('Data exported successfully');
        } catch (error) {
            toast.error(handleAPIError(error));
        } finally {
            setExporting(false);
        }
    };

    // =========================================================================
    // RENDER
    // =========================================================================

    if (loading) {
        return (
            <AdminLayout>
                <div className="flex items-center justify-center min-h-[60vh]">
                    <RocketLoader text="FETCHING" />
                </div>
            </AdminLayout>
        );
    }

    const statCards = [
        {
            name: 'Total Users',
            value: stats?.users?.total || 0,
            change: '+12.5%',
            positive: true,
            icon: UserGroupIcon,
            color: 'text-blue-500'
        },
        {
            name: 'Active Startups',
            value: stats?.startups?.total || 0,
            change: '+5.2%',
            positive: true,
            icon: RocketLaunchIcon,
            color: 'text-orange-500'
        },
        {
            name: 'Expert Mentors',
            value: stats?.mentors?.total || 0,
            change: '+2.1%',
            positive: true,
            icon: AcademicCapIcon,
            color: 'text-purple-500'
        },
        {
            name: 'Applications',
            value: stats?.applications?.total || 0,
            change: '-0.4%',
            positive: false,
            icon: DocumentChartBarIcon,
            color: 'text-cyan-500'
        }
    ];

    return (
        <AdminLayout>
            <div className="space-y-8">
                {/* Header */}
                <div className="border-b border-white/5 pb-8">
                    <h1 className="admin-title uppercase tracking-tight">System Overview</h1>
                    <p className="admin-subtitle text-xs uppercase tracking-widest font-bold text-white/20">Real-time performance and user statistics</p>
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {statCards.map((stat) => (
                        <div key={stat.name} className="admin-card group hover:scale-[1.02] transition-transform cursor-pointer">
                            <div className="flex items-start justify-between">
                                <div className={`p-3 rounded-lg bg-white/5 ${stat.color} group-hover:bg-[#ff7e20]/10 group-hover:text-[#ff7e20] transition-colors`}>
                                    <stat.icon className="w-6 h-6" />
                                </div>
                                <div className={`flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${stat.positive ? 'bg-green-500/10 text-green-500' : 'bg-red-500/10 text-red-500'}`}>
                                    {stat.positive ? <ArrowUpIcon className="w-2.5 h-2.5" /> : <ArrowDownIcon className="w-2.5 h-2.5" />}
                                    {stat.change}
                                </div>
                            </div>
                            <div className="mt-4">
                                <p className="text-[10px] uppercase tracking-widest font-black text-white/20">{stat.name}</p>
                                <p className="text-3xl font-bold mt-1 text-white">{stat.value.toLocaleString()}</p>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Main Content Area */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <div className="lg:col-span-2 space-y-8">
                        <NetworkGrowthChart />
                    </div>

                    <div className="space-y-8">
                        {/* Status Breakdown */}
                        <div className="admin-card">
                            <h3 className="text-xs font-black uppercase tracking-widest text-[#ff7e20] mb-6">User Distribution</h3>
                            <div className="space-y-4">
                                {[
                                    { label: 'Founders', value: 65, color: 'bg-[#ff7e20]' },
                                    { label: 'Mentors', value: 20, color: 'bg-purple-500' },
                                    { label: 'Investors', value: 15, color: 'bg-cyan-500' }
                                ].map((item) => (
                                    <div key={item.label} className="space-y-2">
                                        <div className="flex justify-between items-center text-[10px] uppercase font-bold tracking-widest">
                                            <span className="text-white/40">{item.label}</span>
                                            <span className="text-white">{item.value}%</span>
                                        </div>
                                        <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                                            <div className={`h-full ${item.color}`} style={{ width: `${item.value}%` }}></div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Administrative Control */}
                        <div className="admin-card border border-[#ff7e20]/20">
                            <h3 className="text-xs font-black uppercase tracking-widest text-[#ff7e20] mb-6">Administrative Control</h3>
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    onClick={openAuditLogs}
                                    className="admin-btn-orange text-[9px] uppercase tracking-widest py-3 flex items-center justify-center gap-2"
                                >
                                    <ClipboardDocumentListIcon className="w-4 h-4" />
                                    Audit Logs
                                </button>
                                <button
                                    onClick={handleExport}
                                    disabled={exporting}
                                    className="px-4 py-3 bg-white/5 text-white/60 text-[9px] uppercase tracking-widest rounded hover:bg-white/10 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                                >
                                    {exporting ? (
                                        <ArrowPathIcon className="w-4 h-4 animate-spin" />
                                    ) : (
                                        <ArrowDownTrayIcon className="w-4 h-4" />
                                    )}
                                    {exporting ? 'Exporting...' : 'Export Data'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* ================================================================= */}
            {/* AUDIT LOGS MODAL                                                  */}
            {/* ================================================================= */}
            {showAuditLogs && (
                <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] animate-in fade-in duration-300">
                    <div className="bg-[#141414] border border-white/5 rounded-2xl w-full max-w-3xl mx-4 shadow-2xl animate-in zoom-in-95 duration-300 max-h-[85vh] flex flex-col">

                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b border-white/5 shrink-0">
                            <div>
                                <h2 className="text-sm font-black text-white uppercase tracking-widest">Audit Logs</h2>
                                <p className="text-[10px] uppercase tracking-widest text-white/30 mt-1">Recent system activity</p>
                            </div>
                            <button
                                onClick={() => setShowAuditLogs(false)}
                                className="p-2 hover:bg-white/5 rounded-lg transition-colors text-white/40 hover:text-white"
                            >
                                <XMarkIcon className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="flex-1 overflow-y-auto p-6">
                            {auditLoading ? (
                                <div className="flex items-center justify-center py-20">
                                    <RocketLoader text="FETCHING" />
                                </div>
                            ) : auditLogs.length === 0 ? (
                                <div className="flex flex-col items-center justify-center py-20 text-white/20">
                                    <ClipboardDocumentListIcon className="w-12 h-12 mb-4" />
                                    <p className="text-xs uppercase tracking-widest font-bold">No activity found</p>
                                </div>
                            ) : (
                                <div className="space-y-2">
                                    {auditLogs.map((log, index) => {
                                        const typeStyle = getLogTypeStyles(log.type);
                                        const TypeIcon = typeStyle.icon;
                                        return (
                                            <div
                                                key={`${log.id}-${index}`}
                                                className="flex items-center gap-4 p-4 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 transition-colors group"
                                            >
                                                {/* Icon */}
                                                <div className={`p-2.5 rounded-lg ${typeStyle.bg} ${typeStyle.text} shrink-0`}>
                                                    <TypeIcon className="w-4 h-4" />
                                                </div>

                                                {/* Content */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-xs font-bold text-white truncate">{log.action}</span>
                                                        <span className={`text-[8px] uppercase tracking-widest font-black px-2 py-0.5 rounded-full ${getLogStatusBadge(log.status)}`}>
                                                            {log.status}
                                                        </span>
                                                    </div>
                                                    <p className="text-[10px] text-white/40 mt-0.5 truncate">
                                                        <span className="text-white/60 font-semibold">{log.target}</span>
                                                        {log.detail && <span className="ml-1">— {log.detail}</span>}
                                                    </p>
                                                </div>

                                                {/* Timestamp */}
                                                <span className="text-[10px] text-white/20 font-mono shrink-0">
                                                    {formatTimestamp(log.timestamp)}
                                                </span>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t border-white/5 shrink-0 flex items-center justify-between">
                            <span className="text-[10px] uppercase tracking-widest text-white/20 font-bold">
                                {auditLogs.length} entries
                            </span>
                            <button
                                onClick={() => setShowAuditLogs(false)}
                                className="px-5 py-2 text-[10px] uppercase tracking-widest font-black text-white/40 hover:text-white transition-colors border border-white/5 rounded-lg"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
};

export default AdminDashboard;
