import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ArrowLeftIcon,
    RocketLaunchIcon,
    GlobeAltIcon,
    EnvelopeIcon,
    PhoneIcon,
    MapPinIcon,
    UserGroupIcon,
    CurrencyDollarIcon,
    ChartBarIcon,
    FireIcon,
    ClockIcon,
    TrashIcon,
    PlusIcon,
    XMarkIcon,
    CheckCircleIcon,
    ExclamationTriangleIcon,
    ArrowPathIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { startupAPI, handleAPIError } from '../services/api';
import AdminLayout from '../components/AdminLayout';
import RocketLoader from '../components/RocketLoader';

const AdminStartupManage = () => {
    const { id } = useParams();
    const navigate = useNavigate();

    // State
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [startup, setStartup] = useState(null);
    const [formData, setFormData] = useState({});
    const [isDirty, setIsDirty] = useState(false);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [lastUpdated, setLastUpdated] = useState(new Date());

    // Polling ref to prevent updates when dirty
    const isDirtyRef = useRef(false);
    isDirtyRef.current = isDirty;

    // Initial Fetch
    useEffect(() => {
        fetchStartup();
    }, [id]);

    // Polling for Real-time Data (every 30s)
    useEffect(() => {
        const interval = setInterval(() => {
            if (!isDirtyRef.current) {
                fetchStartup(true); // silent refresh
            }
        }, 30000);
        return () => clearInterval(interval);
    }, []);

    const fetchStartup = async (silent = false) => {
        if (!silent) setLoading(true);
        try {
            const response = await startupAPI.getById(id);
            const data = response.data.data || response.data;

            setStartup(data);
            setLastUpdated(new Date());

            // Only update form data if not dirty to prevent overwriting user input
            if (!isDirtyRef.current) {
                initializeForm(data);
            }
        } catch (error) {
            console.error(error);
            if (!silent) toast.error(handleAPIError(error));
        } finally {
            if (!silent) setLoading(false);
        }
    };

    const initializeForm = (data) => {
        setFormData({
            name: data.name || '',
            shortDesc: data.shortDesc || '',
            domain: data.domain || '',
            stage: data.stage || 'Idea',
            website: data.website || '',
            cohort: data.cohort || '',
            tags: data.tags ? data.tags.join(', ') : '',
            status: data.status || 'Pending',
            notes: data.notes || '',
            contact: {
                email: data.contact?.email || '',
                phone: data.contact?.phone || '',
                address: data.contact?.address || ''
            },
            founders: data.founders ? data.founders.map(f => ({ ...f })) : [],
            kpis: {
                revenue: data.kpis?.revenue || 0,
                users: data.kpis?.users || 0,
                growth: data.kpis?.growth || 0,
                funding: data.kpis?.funding || 0,
                monthlyBurnRate: data.kpis?.monthlyBurnRate || 0,
                runway: data.kpis?.runway || 0
            }
        });
        setIsDirty(false);
    };

    const handleInputChange = (field, value) => {
        setFormData(prev => ({ ...prev, [field]: value }));
        setIsDirty(true);
    };

    const handleContactChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            contact: { ...prev.contact, [field]: value }
        }));
        setIsDirty(true);
    };

    const handleKpiChange = (field, value) => {
        setFormData(prev => ({
            ...prev,
            kpis: { ...prev.kpis, [field]: parseFloat(value) || 0 }
        }));
        setIsDirty(true);
    };

    const handleFounderChange = (index, field, value) => {
        const newFounders = [...formData.founders];
        newFounders[index] = { ...newFounders[index], [field]: value };
        setFormData(prev => ({ ...prev, founders: newFounders }));
        setIsDirty(true);
    };

    const addFounder = () => {
        setFormData(prev => ({
            ...prev,
            founders: [...prev.founders, { name: '', email: '', role: 'Co-Founder', linkedin: '' }]
        }));
        setIsDirty(true);
    };

    const removeFounder = (index) => {
        setFormData(prev => ({
            ...prev,
            founders: prev.founders.filter((_, i) => i !== index)
        }));
        setIsDirty(true);
    };

    const handleSave = async () => {
        setSaving(true);
        try {
            // Prepare data
            const submitData = {
                ...formData,
                tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean)
            };

            // 1. Update general info
            await startupAPI.update(id, submitData);

            // 2. Update status separately if changed (backend requirement)
            if (startup && formData.status !== startup.status) {
                await startupAPI.updateStatus(id, formData.status);
            }

            toast.success('Startup updated successfully');
            setIsDirty(false);
            fetchStartup(); // Refresh to get server state
        } catch (error) {
            toast.error(handleAPIError(error));
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = async () => {
        if (!window.confirm(`Are you sure you want to delete ${formData.name}? This cannot be undone.`)) return;

        try {
            await startupAPI.delete(id);
            toast.success('Startup deleted successfully');
            navigate('/admin/startups');
        } catch (error) {
            toast.error(handleAPIError(error));
        }
    };

    const getStatusColor = (status) => {
        const colors = {
            'Pending': 'text-yellow-500 bg-yellow-500/10 border-yellow-500/20',
            'Approved': 'text-[#ff7e20] bg-[#ff7e20]/10 border-[#ff7e20]/20',
            'Active': 'text-green-500 bg-green-500/10 border-green-500/20',
            'Rejected': 'text-red-500 bg-red-500/10 border-red-500/20',
            'Graduated': 'text-blue-500 bg-blue-500/10 border-blue-500/20',
            'Inactive': 'text-gray-500 bg-gray-500/10 border-gray-500/20'
        };
        return colors[status] || 'text-white/40 bg-white/5 border-white/10';
    };

    if (loading) {
        return (
            <AdminLayout>
                <div className="h-[60vh] flex items-center justify-center">
                    <RocketLoader text="LOADING STARTUP" />
                </div>
            </AdminLayout>
        );
    }

    if (!startup) {
        return (
            <AdminLayout>
                <div className="flex flex-col items-center justify-center h-[60vh] text-center">
                    <ExclamationTriangleIcon className="w-16 h-16 text-red-500/50 mb-4" />
                    <h2 className="text-xl font-bold text-white mb-2">Startup Not Found</h2>
                    <p className="text-white/40 mb-6">The startup you requested could not be found or has been deleted.</p>
                    <button onClick={() => navigate('/admin/startups')} className="btn btn-secondary">
                        Return to List
                    </button>
                </div>
            </AdminLayout>
        );
    }

    return (
        <AdminLayout>
            <div className="admin-stagger max-w-6xl mx-auto pb-20">
                {/* Header */}
                <div className="flex items-center justify-between mb-8 sticky top-0 z-20 bg-[#0a0a0a]/80 backdrop-blur-xl py-4 border-b border-white/5 -mx-4 px-4 lg:-mx-8 lg:px-8">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => navigate('/admin/startups')}
                            className="p-2 rounded-lg hover:bg-white/5 text-white/40 hover:text-white transition-colors"
                        >
                            <ArrowLeftIcon className="w-5 h-5" />
                        </button>
                        <div>
                            <div className="flex items-center gap-3">
                                <h1 className="text-xl font-black uppercase tracking-tight text-white">{formData.name}</h1>
                                <span className={`text-[10px] px-2 py-0.5 rounded-full border font-black uppercase tracking-widest ${getStatusColor(formData.status)}`}>
                                    {formData.status}
                                </span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                                <p className="text-[10px] uppercase tracking-widest font-bold text-green-500/60">
                                    Real-time Data • Last updated {lastUpdated.toLocaleTimeString()}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={handleDelete}
                            className="p-2 rounded-lg border border-red-500/20 text-red-500/50 hover:text-red-500 hover:bg-red-500/10 transition-colors"
                            title="Delete Startup"
                        >
                            <TrashIcon className="w-5 h-5" />
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!isDirty || saving}
                            className="admin-btn-orange flex items-center gap-2 px-6 py-2 disabled:opacity-50"
                        >
                            {saving ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    <span>Saving...</span>
                                </>
                            ) : (
                                <>
                                    <CheckCircleIcon className="w-5 h-5" />
                                    <span>Save Changes</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Left Column - Main Info */}
                    <div className="lg:col-span-2 space-y-6">

                        {/* Basic Information */}
                        <div className="admin-card">
                            <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                                <RocketLaunchIcon className="w-5 h-5 text-[#ff7e20]" />
                                <h2 className="text-sm font-black uppercase tracking-widest text-white">Basic Information</h2>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div className="col-span-2">
                                    <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">Startup Name</label>
                                    <input
                                        type="text"
                                        value={formData.name}
                                        onChange={(e) => handleInputChange('name', e.target.value)}
                                        className="admin-input w-full"
                                    />
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">Short Description</label>
                                    <textarea
                                        value={formData.shortDesc}
                                        onChange={(e) => handleInputChange('shortDesc', e.target.value)}
                                        className="admin-input w-full h-24 resize-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">Domain</label>
                                    <select
                                        value={formData.domain}
                                        onChange={(e) => handleInputChange('domain', e.target.value)}
                                        className="admin-select w-full"
                                    >
                                        {['FinTech', 'HealthTech', 'EdTech', 'E-commerce', 'SaaS', 'AI/ML', 'IoT', 'CleanTech', 'AgriTech', 'Other'].map(d => (
                                            <option key={d} value={d}>{d}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">Stage</label>
                                    <select
                                        value={formData.stage}
                                        onChange={(e) => handleInputChange('stage', e.target.value)}
                                        className="admin-select w-full"
                                    >
                                        {['Idea', 'MVP', 'Early-Stage', 'Growth', 'Scale-up'].map(s => (
                                            <option key={s} value={s}>{s}</option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">Cohort</label>
                                    <input
                                        type="text"
                                        value={formData.cohort}
                                        onChange={(e) => handleInputChange('cohort', e.target.value)}
                                        className="admin-input w-full"
                                        placeholder="e.g., Summer 2024"
                                    />
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">Website</label>
                                    <div className="relative">
                                        <GlobeAltIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
                                        <input
                                            type="text"
                                            value={formData.website}
                                            onChange={(e) => handleInputChange('website', e.target.value)}
                                            className="admin-input w-full pl-10"
                                            placeholder="https://..."
                                        />
                                    </div>
                                </div>
                                <div className="col-span-2">
                                    <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">Tags (comma separated)</label>
                                    <input
                                        type="text"
                                        value={formData.tags}
                                        onChange={(e) => handleInputChange('tags', e.target.value)}
                                        className="admin-input w-full"
                                        placeholder="AI, B2B, Mobile App..."
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Founders */}
                        <div className="admin-card">
                            <div className="flex items-center justify-between mb-6 border-b border-white/5 pb-4">
                                <div className="flex items-center gap-3">
                                    <UserGroupIcon className="w-5 h-5 text-[#ff7e20]" />
                                    <h2 className="text-sm font-black uppercase tracking-widest text-white">Founders</h2>
                                </div>
                                <button
                                    onClick={addFounder}
                                    className="text-[10px] font-bold uppercase tracking-widest text-[#ff7e20] hover:text-white transition-colors flex items-center gap-1"
                                >
                                    <PlusIcon className="w-4 h-4" /> Add Founder
                                </button>
                            </div>
                            <div className="space-y-4">
                                {formData.founders.map((founder, index) => (
                                    <div key={index} className="bg-white/5 rounded-lg p-4 border border-white/5 animate-in slide-in-from-top-2">
                                        <div className="flex justify-end mb-2">
                                            <button onClick={() => removeFounder(index)} className="text-white/20 hover:text-red-500 transition-colors">
                                                <XMarkIcon className="w-4 h-4" />
                                            </button>
                                        </div>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <input
                                                    type="text"
                                                    value={founder.name}
                                                    onChange={(e) => handleFounderChange(index, 'name', e.target.value)}
                                                    className="admin-input w-full"
                                                    placeholder="Founder Name"
                                                />
                                            </div>
                                            <div>
                                                <input
                                                    type="text"
                                                    value={founder.role}
                                                    onChange={(e) => handleFounderChange(index, 'role', e.target.value)}
                                                    className="admin-input w-full"
                                                    placeholder="Role (e.g. CEO)"
                                                />
                                            </div>
                                            <div>
                                                <input
                                                    type="email"
                                                    value={founder.email}
                                                    onChange={(e) => handleFounderChange(index, 'email', e.target.value)}
                                                    className="admin-input w-full"
                                                    placeholder="Email"
                                                />
                                            </div>
                                            <div>
                                                <input
                                                    type="text"
                                                    value={founder.linkedin}
                                                    onChange={(e) => handleFounderChange(index, 'linkedin', e.target.value)}
                                                    className="admin-input w-full"
                                                    placeholder="LinkedIn URL"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                                {formData.founders.length === 0 && (
                                    <div className="text-center py-8 border border-dashed border-white/10 rounded-lg">
                                        <UserGroupIcon className="w-8 h-8 text-white/10 mx-auto mb-2" />
                                        <p className="text-xs text-white/30">No founders added yet</p>
                                    </div>
                                )}
                            </div>
                        </div>

                    </div>

                    {/* Right Column - Status, KPIs, Contact */}
                    <div className="space-y-6">

                        {/* Status Management */}
                        <div className="admin-card border-[#ff7e20]/20 bg-[#ff7e20]/5">
                            <h2 className="text-[10px] font-black uppercase tracking-widest text-[#ff7e20] mb-4">Application Status</h2>
                            <select
                                value={formData.status}
                                onChange={(e) => handleInputChange('status', e.target.value)}
                                className="admin-select w-full mb-4 bg-black/40 border-[#ff7e20]/30 text-white font-bold"
                            >
                                {['Pending', 'Approved', 'Active', 'Rejected', 'Graduated', 'Inactive'].map(s => (
                                    <option key={s} value={s}>{s}</option>
                                ))}
                            </select>
                            <p className="text-[10px] text-white/40 leading-relaxed">
                                Changing status will trigger email notifications to founders for significant updates (e.g., Approval).
                            </p>
                        </div>

                        {/* KPIs (Live Editable) */}
                        <div className="admin-card">
                            <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                                <ChartBarIcon className="w-5 h-5 text-green-500" />
                                <h2 className="text-sm font-black uppercase tracking-widest text-white">Live KPIs</h2>
                            </div>
                            <div className="space-y-4">
                                <div>
                                    <label className="flex items-center justify-between text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">
                                        <span>Revenue (USD)</span>
                                        <CurrencyDollarIcon className="w-3 h-3 text-white/20" />
                                    </label>
                                    <input
                                        type="number"
                                        value={formData.kpis.revenue}
                                        onChange={(e) => handleKpiChange('revenue', e.target.value)}
                                        className="admin-input w-full font-mono text-green-400"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">Users</label>
                                        <input
                                            type="number"
                                            value={formData.kpis.users}
                                            onChange={(e) => handleKpiChange('users', e.target.value)}
                                            className="admin-input w-full font-mono"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">Growth %</label>
                                        <input
                                            type="number"
                                            value={formData.kpis.growth}
                                            onChange={(e) => handleKpiChange('growth', e.target.value)}
                                            className="admin-input w-full font-mono"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">Funding Raised</label>
                                    <input
                                        type="number"
                                        value={formData.kpis.funding}
                                        onChange={(e) => handleKpiChange('funding', e.target.value)}
                                        className="admin-input w-full font-mono text-[#ff7e20]"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">Burn Rate/mo</label>
                                        <input
                                            type="number"
                                            value={formData.kpis.monthlyBurnRate}
                                            onChange={(e) => handleKpiChange('monthlyBurnRate', e.target.value)}
                                            className="admin-input w-full font-mono text-red-400"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-2">Runway (mo)</label>
                                        <input
                                            type="number"
                                            value={formData.kpis.runway}
                                            onChange={(e) => handleKpiChange('runway', e.target.value)}
                                            className="admin-input w-full font-mono"
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Contact Info */}
                        <div className="admin-card">
                            <div className="flex items-center gap-3 mb-6 border-b border-white/5 pb-4">
                                <MapPinIcon className="w-5 h-5 text-[#ff7e20]" />
                                <h2 className="text-sm font-black uppercase tracking-widest text-white">Contact</h2>
                            </div>
                            <div className="space-y-4">
                                <div className="relative">
                                    <EnvelopeIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
                                    <input
                                        type="email"
                                        value={formData.contact.email}
                                        onChange={(e) => handleContactChange('email', e.target.value)}
                                        className="admin-input w-full pl-10"
                                        placeholder="Contact Email"
                                    />
                                </div>
                                <div className="relative">
                                    <PhoneIcon className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-white/20" />
                                    <input
                                        type="text"
                                        value={formData.contact.phone}
                                        onChange={(e) => handleContactChange('phone', e.target.value)}
                                        className="admin-input w-full pl-10"
                                        placeholder="Phone Number"
                                    />
                                </div>
                                <div className="relative">
                                    <MapPinIcon className="w-4 h-4 absolute left-3 top-3 text-white/20" />
                                    <textarea
                                        value={formData.contact.address}
                                        onChange={(e) => handleContactChange('address', e.target.value)}
                                        className="admin-input w-full pl-10 h-20 resize-none pt-2"
                                        placeholder="Physical Address"
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Admin Notes */}
                        <div className="admin-card">
                            <label className="block text-[10px] uppercase tracking-widest font-bold text-white/30 mb-4">Admin Private Notes</label>
                            <textarea
                                value={formData.notes}
                                onChange={(e) => handleInputChange('notes', e.target.value)}
                                className="admin-input w-full h-32 resize-none bg-yellow-500/5 border-yellow-500/10 focus:border-yellow-500/30 text-yellow-500/80"
                                placeholder="Internal notes visible only to admins..."
                            />
                        </div>

                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminStartupManage;
