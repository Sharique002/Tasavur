import '../components/AdminBackground.css';

const floatingIcons = [
    // Rockets
    { icon: '🚀', size: 26, x: 10, y: 10, delay: 0, dur: 24, path: 1 },
    { icon: '🚀', size: 18, x: 72, y: 60, delay: 10, dur: 28, path: 3 },
    { icon: '🚀', size: 20, x: 48, y: 40, delay: 20, dur: 22, path: 2 },
    // Charts / data
    { icon: '📊', size: 22, x: 22, y: 75, delay: 4, dur: 26, path: 2 },
    { icon: '📈', size: 18, x: 85, y: 20, delay: 15, dur: 24, path: 4 },
    { icon: '📊', size: 16, x: 38, y: 90, delay: 22, dur: 20, path: 1 },
    // Code / tech
    { icon: '⚡', size: 18, x: 42, y: 6, delay: 6, dur: 20, path: 1 },
    { icon: '💡', size: 20, x: 62, y: 88, delay: 12, dur: 28, path: 3 },
    { icon: '💻', size: 18, x: 80, y: 12, delay: 16, dur: 24, path: 4 },
    { icon: '🔗', size: 14, x: 12, y: 48, delay: 24, dur: 18, path: 2 },
    { icon: '⚡', size: 14, x: 88, y: 52, delay: 19, dur: 20, path: 3 },
    // Stars / abstract
    { icon: '✦', size: 14, x: 28, y: 38, delay: 2, dur: 18, path: 2 },
    { icon: '✦', size: 12, x: 78, y: 48, delay: 14, dur: 22, path: 4 },
    { icon: '✦', size: 16, x: 52, y: 18, delay: 5, dur: 25, path: 1 },
    { icon: '✦', size: 10, x: 40, y: 55, delay: 18, dur: 20, path: 3 },
    { icon: '✦', size: 12, x: 92, y: 68, delay: 26, dur: 22, path: 2 },
    { icon: '✧', size: 14, x: 6, y: 85, delay: 23, dur: 19, path: 4 },
    { icon: '✧', size: 12, x: 65, y: 8, delay: 9, dur: 23, path: 1 },
    // Diamonds
    { icon: '◈', size: 16, x: 18, y: 58, delay: 8, dur: 20, path: 3 },
    { icon: '◈', size: 14, x: 68, y: 32, delay: 17, dur: 24, path: 2 },
    { icon: '◈', size: 12, x: 45, y: 72, delay: 27, dur: 18, path: 1 },
    // Gears / targets / shields
    { icon: '⚙', size: 20, x: 35, y: 68, delay: 7, dur: 26, path: 4 },
    { icon: '🎯', size: 18, x: 90, y: 78, delay: 3, dur: 22, path: 1 },
    { icon: '🛡️', size: 16, x: 25, y: 15, delay: 13, dur: 28, path: 3 },
    { icon: '🌐', size: 18, x: 55, y: 32, delay: 11, dur: 24, path: 4 },
    { icon: '⚙', size: 14, x: 82, y: 40, delay: 25, dur: 20, path: 2 },
    // Dots
    { icon: '●', size: 10, x: 22, y: 28, delay: 1, dur: 16, path: 2 },
    { icon: '●', size: 8, x: 58, y: 48, delay: 11, dur: 18, path: 3 },
    { icon: '●', size: 10, x: 48, y: 82, delay: 14, dur: 20, path: 4 },
    { icon: '●', size: 6, x: 35, y: 12, delay: 7, dur: 14, path: 1 },
    { icon: '●', size: 8, x: 70, y: 75, delay: 21, dur: 16, path: 2 },
    { icon: '●', size: 10, x: 15, y: 62, delay: 28, dur: 18, path: 3 },
    { icon: '●', size: 7, x: 82, y: 8, delay: 16, dur: 15, path: 4 },
];

const FloatingBackground = () => {
    return (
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
    );
};

export default FloatingBackground;
