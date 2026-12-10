import { useState } from 'react';
import {
    UserIcon,
    KeyIcon,
    EnvelopeIcon,
    ShieldCheckIcon,
    CameraIcon
} from '@heroicons/react/24/outline';
import useAuthStore from '../store/authStore';
import { authAPI, handleAPIError } from '../services/api';
import AdminLayout from '../components/AdminLayout';
import toast from 'react-hot-toast';

const AdminProfile = () => {
    const { user, setUser } = useAuthStore();
    const [loading, setLoading] = useState(false);

    const [profileData, setProfileData] = useState({
        name: user?.name || '',
        email: user?.email || '',
    });

    const [passwordData, setPasswordData] = useState({
        currentPassword: '',
        newPassword: '',
        confirmPassword: ''
    });

    const handleProfileUpdate = async (e) => {
        e.preventDefault();
        try {
            setLoading(true);
            const response = await authAPI.updateProfile(profileData);
            setUser(response.data.data);
            toast.success('Profile updated successfully');
        } catch (error) {
            toast.error(handleAPIError(error));
        } finally {
            setLoading(false);
        }
    };

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return toast.error('Passwords do not match');
        }
        try {
            setLoading(true);
            await authAPI.changePassword({
                currentPassword: passwordData.currentPassword,
                newPassword: passwordData.newPassword
            });
            toast.success('Password changed successfully');
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
        } catch (error) {
            toast.error(handleAPIError(error));
        } finally {
            setLoading(false);
        }
    };

    return (
        <AdminLayout>
            <div className="max-w-4xl mx-auto space-y-8">
                {/* Header */}
                <div className="border-b border-white/5 pb-8">
                    <h1 className="admin-title uppercase tracking-tight">Administrative Profile</h1>
                    <p className="admin-subtitle text-xs uppercase tracking-widest font-bold text-white/20">Manage your account settings and security</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {/* Left Column: Avatar & Quick Info */}
                    <div className="space-y-6">
                        <div className="admin-card text-center">
                            <div className="relative inline-block mb-4">
                                <div className="w-24 h-24 rounded-full bg-[#ff7e20]/10 flex items-center justify-center text-[#ff7e20] text-3xl font-bold border-2 border-[#ff7e20]/20">
                                    {user?.name?.charAt(0) || 'A'}
                                </div>
                                <button className="absolute bottom-0 right-0 p-1.5 bg-[#ff7e20] text-black rounded-full hover:bg-[#ff9447] transition-colors shadow-lg">
                                    <CameraIcon className="w-4 h-4" />
                                </button>
                            </div>
                            <h3 className="text-sm font-bold text-white">{user?.name}</h3>
                            <p className="text-[10px] text-white/20 uppercase font-black tracking-widest mt-1">Super Admin</p>

                            <div className="mt-6 pt-6 border-t border-white/5 space-y-3">
                                <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest">
                                    <ShieldCheckIcon className="w-4 h-4 text-[#ff7e20]" />
                                    <span>Verified Account</span>
                                </div>
                                <div className="flex items-center gap-2 text-[10px] text-white/40 uppercase tracking-widest">
                                    <EnvelopeIcon className="w-4 h-4 text-[#ff7e20]" />
                                    <span className="truncate">{user?.email}</span>
                                </div>
                            </div>
                        </div>

                        <div className="admin-card bg-[#ff7e20]/5 border-[#ff7e20]/10">
                            <h4 className="text-[10px] uppercase tracking-widest font-black text-[#ff7e20] mb-2">Access Level</h4>
                            <p className="text-xs text-white/60 leading-relaxed">
                                You have full administrative access over the Tasavur AI ecosystem including startup vetting, mentor matching, and platform analytics.
                            </p>
                        </div>
                    </div>

                    {/* Right Column: Forms */}
                    <div className="md:col-span-2 space-y-8">
                        {/* Profile Settings */}
                        <div className="admin-card">
                            <div className="flex items-center gap-2 mb-6">
                                <UserIcon className="w-4 h-4 text-[#ff7e20]" />
                                <h3 className="text-xs font-black uppercase tracking-widest text-white">General Information</h3>
                            </div>

                            <form onSubmit={handleProfileUpdate} className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="space-y-1.5 md:col-span-2">
                                    <label className="text-[10px] uppercase tracking-widest font-black text-white/20">Display Name</label>
                                    <input
                                        type="text"
                                        value={profileData.name}
                                        onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                                        className="w-full bg-white/5 border border-white/5 rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#ff7e20]/50 transition-colors"
                                    />
                                </div>
                                <div className="space-y-1.5 md:col-span-2 opacity-50">
                                    <label className="text-[10px] uppercase tracking-widest font-black text-white/20">Email Address (Read-only)</label>
                                    <input
                                        type="email"
                                        value={profileData.email}
                                        readOnly
                                        className="w-full bg-white/5 border border-white/5 rounded px-4 py-2.5 text-sm text-white focus:outline-none cursor-not-allowed"
                                    />
                                </div>
                                <div className="md:col-span-2 pt-2">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="admin-btn-orange text-[10px] uppercase tracking-widest py-2.5 px-8"
                                    >
                                        Update Profile
                                    </button>
                                </div>
                            </form>
                        </div>

                        {/* Password Settings */}
                        <div className="admin-card">
                            <div className="flex items-center gap-2 mb-6">
                                <KeyIcon className="w-4 h-4 text-[#ff7e20]" />
                                <h3 className="text-xs font-black uppercase tracking-widest text-white">Security & Password</h3>
                            </div>

                            <form onSubmit={handlePasswordChange} className="space-y-4">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1.5 md:col-span-2">
                                        <label className="text-[10px] uppercase tracking-widest font-black text-white/20">Current Password</label>
                                        <input
                                            type="password"
                                            value={passwordData.currentPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                            className="w-full bg-white/5 border border-white/5 rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#ff7e20]/50 transition-colors"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase tracking-widest font-black text-white/20">New Password</label>
                                        <input
                                            type="password"
                                            value={passwordData.newPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                            className="w-full bg-white/5 border border-white/5 rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#ff7e20]/50 transition-colors"
                                        />
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-[10px] uppercase tracking-widest font-black text-white/20">Confirm Password</label>
                                        <input
                                            type="password"
                                            value={passwordData.confirmPassword}
                                            onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                            className="w-full bg-white/5 border border-white/5 rounded px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#ff7e20]/50 transition-colors"
                                        />
                                    </div>
                                </div>
                                <div className="pt-2">
                                    <button
                                        type="submit"
                                        disabled={loading}
                                        className="bg-white/10 hover:bg-white/20 text-white text-[10px] uppercase tracking-widest font-bold py-2.5 px-8 rounded transition-colors"
                                    >
                                        Change Password
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default AdminProfile;
