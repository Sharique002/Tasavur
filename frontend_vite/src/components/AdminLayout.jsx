import AdminSidebar from './AdminSidebar';
import './AdminBackground.css';

const floatingIcons = [
    // Rockets
    { icon: '🚀', size: 28, x: 8, y: 12, delay: 0, dur: 22, path: 1 },
    { icon: '🚀', size: 18, x: 75, y: 65, delay: 8, dur: 28, path: 3 },
    { icon: '🚀', size: 22, x: 52, y: 45, delay: 18, dur: 24, path: 2 },
    // Charts / data
    { icon: '📊', size: 22, x: 20, y: 78, delay: 3, dur: 26, path: 2 },
    { icon: '📈', size: 20, x: 88, y: 25, delay: 14, dur: 24, path: 4 },
    { icon: '📊', size: 16, x: 35, y: 92, delay: 20, dur: 22, path: 1 },
    // Code / tech
    { icon: '⚡', size: 18, x: 45, y: 8, delay: 6, dur: 20, path: 1 },
    { icon: '💡', size: 22, x: 65, y: 90, delay: 10, dur: 30, path: 3 },
    { icon: '💻', size: 20, x: 78, y: 15, delay: 15, dur: 26, path: 4 },
    { icon: '🔗', size: 16, x: 10, y: 45, delay: 22, dur: 20, path: 2 },
    { icon: '⚡', size: 14, x: 90, y: 55, delay: 19, dur: 18, path: 3 },
    // Stars / abstract
    { icon: '✦', size: 14, x: 30, y: 40, delay: 2, dur: 18, path: 2 },
    { icon: '✦', size: 12, x: 82, y: 50, delay: 12, dur: 22, path: 4 },
    { icon: '✦', size: 16, x: 55, y: 20, delay: 5, dur: 25, path: 1 },
    { icon: '✦', size: 10, x: 42, y: 58, delay: 17, dur: 20, path: 3 },
    { icon: '✦', size: 14, x: 95, y: 70, delay: 24, dur: 22, path: 2 },
    { icon: '✧', size: 16, x: 5, y: 88, delay: 21, dur: 19, path: 4 },
    { icon: '✧', size: 12, x: 68, y: 8, delay: 9, dur: 23, path: 1 },
    // Diamonds
    { icon: '◈', size: 18, x: 15, y: 55, delay: 9, dur: 20, path: 3 },
    { icon: '◈', size: 14, x: 70, y: 35, delay: 16, dur: 24, path: 2 },
    { icon: '◈', size: 12, x: 48, y: 75, delay: 25, dur: 18, path: 1 },
    // Gears / targets / shields
    { icon: '⚙', size: 22, x: 40, y: 70, delay: 7, dur: 26, path: 4 },
    { icon: '🎯', size: 20, x: 92, y: 80, delay: 4, dur: 22, path: 1 },
    { icon: '🛡️', size: 18, x: 28, y: 18, delay: 13, dur: 28, path: 3 },
    { icon: '🌐', size: 20, x: 58, y: 35, delay: 11, dur: 24, path: 4 },
    { icon: '⚙', size: 16, x: 85, y: 42, delay: 23, dur: 20, path: 2 },
    // Dots
    { icon: '●', size: 10, x: 25, y: 30, delay: 1, dur: 16, path: 2 },
    { icon: '●', size: 8, x: 60, y: 50, delay: 11, dur: 18, path: 3 },
    { icon: '●', size: 12, x: 50, y: 85, delay: 13, dur: 20, path: 4 },
    { icon: '●', size: 6, x: 38, y: 15, delay: 7, dur: 14, path: 1 },
    { icon: '●', size: 8, x: 72, y: 78, delay: 20, dur: 16, path: 2 },
    { icon: '●', size: 10, x: 18, y: 65, delay: 26, dur: 18, path: 3 },
    { icon: '●', size: 7, x: 85, y: 10, delay: 15, dur: 15, path: 4 },
];

const AdminLayout = ({ children }) => {
    return (
        <div className="admin-page">
            {/* Floating Background Icons */}
            <div className="admin-bg-icons" aria-hidden="true">
                {floatingIcons.map((item, i) => (
                    <span
                        key={i}
                        className="admin-bg-icon"
                        style={{
                            fontSize: `${item.size}px`,
                            left: `${item.x}%`,
                            top: `${item.y}%`,
                            animation: `driftPath${item.path} ${item.dur}s ease-in-out ${item.delay}s infinite`,
                        }}
                    >
                        {item.icon}
                    </span>
                ))}
            </div>

            <AdminSidebar />
            <main className="flex-1 min-h-screen overflow-y-auto relative z-10 px-8 py-10">
                <div className="max-w-7xl mx-auto">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
