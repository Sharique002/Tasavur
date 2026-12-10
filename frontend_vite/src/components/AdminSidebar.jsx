import { Link, useLocation } from 'react-router-dom';
import {
    Squares2X2Icon,
    RocketLaunchIcon,
    AcademicCapIcon,
    UserIcon,
    HomeIcon,
    ArrowLeftOnRectangleIcon,
    Bars3Icon
} from '@heroicons/react/24/outline';
import useAuthStore from '../store/authStore';
import tasavurLogo from '../assets/logo.jpg';

const AdminSidebar = () => {
    const location = useLocation();
    const { logout, user } = useAuthStore();

    const menuItems = [
        { name: 'Dashboard', icon: Squares2X2Icon, path: '/admin/dashboard' },
        { name: 'Startups', icon: RocketLaunchIcon, path: '/admin/startups' },
        { name: 'Mentorship', icon: AcademicCapIcon, path: '/admin/mentorship' },
        { name: 'My Profile', icon: UserIcon, path: '/admin/profile' },
    ];

    const additionalItems = [
        { name: 'Go to Home', icon: HomeIcon, path: '/' },
    ];

    return (
        <aside className="admin-sidebar">
            <div className="p-6 mb-8 flex items-center gap-3">
                <img src={tasavurLogo} alt="Logo" className="w-10 h-10 rounded-full shadow-lg shadow-purple-500/30 object-cover" />
                <span className="font-aref text-3xl font-bold gradient-text-colorful">Tasavur</span>
            </div>

            <div className="px-4 mb-2">
                <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold px-2 mb-4">Main Menu</p>
                <div className="flex flex-col gap-1">
                    {menuItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`admin-sidebar-link ${location.pathname === item.path ? 'active' : ''}`}
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="text-sm font-medium">{item.name}</span>
                        </Link>
                    ))}
                </div>
            </div>

            <div className="px-4 mt-8">
                <p className="text-[10px] uppercase tracking-widest text-white/30 font-bold px-2 mb-4">Additional</p>
                <div className="flex flex-col gap-1">
                    {additionalItems.map((item) => (
                        <Link
                            key={item.path}
                            to={item.path}
                            className="admin-sidebar-link"
                        >
                            <item.icon className="w-5 h-5" />
                            <span className="text-sm font-medium">{item.name}</span>
                        </Link>
                    ))}
                </div>
            </div>

            <div className="mt-auto p-4 border-t border-white/5 bg-black/20">
                <div className="flex items-center gap-3 px-2 py-3 mb-2">
                    <div className="w-8 h-8 rounded-full bg-[#ff7e20]/20 flex items-center justify-center text-[#ff7e20] text-xs font-bold">
                        {user?.name?.charAt(0) || 'A'}
                    </div>
                    <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-white truncate">{user?.name}</p>
                        <p className="text-[10px] text-white/40 truncate">Admin</p>
                    </div>
                </div>
                <button
                    onClick={logout}
                    className="w-full flex items-center gap-2 px-2 py-2 text-white/40 hover:text-white transition-colors text-xs font-semibold"
                >
                    <ArrowLeftOnRectangleIcon className="w-4 h-4" />
                    Logout
                </button>
            </div>
        </aside>
    );
};

export default AdminSidebar;
