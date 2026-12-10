import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

/**
 * StartupCard Component
 * Dark themed card with glassmorphism, animated shimmer border, floating orb, and hover effects
 */
const StartupCard = ({ startup, isSelected, onSelect, showActions }) => {
  const navigate = useNavigate();
  const [imageError, setImageError] = useState(false);
  const [mousePos, setMousePos] = useState({ x: 50, y: 50 });

  // Status badge styles for dark theme
  const statusStyles = {
    Pending: 'bg-yellow-500/20 text-yellow-400 border-yellow-500/30',
    Approved: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
    Active: 'bg-green-500/20 text-green-400 border-green-500/30',
    Rejected: 'bg-red-500/20 text-red-400 border-red-500/30',
    Graduated: 'bg-purple-500/20 text-purple-400 border-purple-500/30',
  };

  // Stage emoji and colors
  const stageConfig = {
    Idea: { emoji: '💡', color: 'text-yellow-400' },
    MVP: { emoji: '🛠️', color: 'text-blue-400' },
    'Early-Stage': { emoji: '🌱', color: 'text-green-400' },
    Growth: { emoji: '📈', color: 'text-cyan-400' },
    'Scale-up': { emoji: '🚀', color: 'text-purple-400' },
  };

  const stage = stageConfig[startup.stage] || { emoji: '🔹', color: 'text-white' };

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    });
  };

  return (
    <div
      className={`startup-card group relative bg-gradient-to-br from-[#231a30]/80 to-[#1e1528]/60 backdrop-blur-xl rounded-2xl overflow-hidden border transition-all duration-500 ease-out hover:shadow-2xl hover:shadow-[#DAC2E2]/10 ${isSelected
        ? 'border-[#C4A8D4] shadow-[#C4A8D4]/20 shadow-lg'
        : 'border-[#DAC2E2]/12 hover:border-[#DAC2E2]/30'
        }`}
      onMouseMove={handleMouseMove}
      style={{
        '--mouse-x': `${mousePos.x}%`,
        '--mouse-y': `${mousePos.y}%`,
      }}
    >
      {/* Animated shimmer border — travels around the card edge */}
      <div className="startup-card-shimmer" />

      {/* Mouse-follow radial glow */}
      <div
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none"
        style={{
          background: `radial-gradient(400px circle at var(--mouse-x) var(--mouse-y), rgba(218,194,226,0.08), transparent 60%)`,
        }}
      />

      {/* Floating lilac orb — slowly drifts across the card bg */}
      <div className="startup-card-orb" />

      {/* Bottom accent bar that glows on hover */}
      <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#DAC2E2]/0 to-transparent group-hover:via-[#DAC2E2]/40 transition-all duration-700" />

      {/* Selection Checkbox (Admin only) */}
      {onSelect && (
        <div className="absolute top-4 right-4 z-10">
          <label className="relative flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onSelect}
              className="sr-only peer"
            />
            <div className={`w-5 h-5 rounded border-2 flex items-center justify-center transition-all duration-300 ${isSelected
              ? 'bg-[#C4A8D4] border-[#C4A8D4] scale-110'
              : 'bg-white/5 border-[#DAC2E2]/30 hover:border-[#DAC2E2]/50 hover:scale-110'
              }`}>
              {isSelected && (
                <svg className="w-3 h-3 text-white animate-[checkPop_0.3s_ease-out]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                </svg>
              )}
            </div>
          </label>
        </div>
      )}

      {/* Card Content */}
      <div className="relative p-6 z-[1]">
        {/* Header */}
        <div className="mb-4">
          <h3
            className="text-xl font-bold text-white mb-2 group-hover:text-[#DAC2E2] transition-colors duration-400 cursor-pointer"
            onClick={() => navigate(`/startups/${startup._id}`)}
          >
            {startup.name}
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <span className={`px-2.5 py-1 text-xs font-medium rounded-full border transition-transform duration-300 group-hover:scale-105 ${statusStyles[startup.status]}`}>
              {startup.status}
            </span>
            <span className={`text-sm ${stage.color} flex items-center gap-1`}>
              <span className="group-hover:animate-bounce inline-block">{stage.emoji}</span> {startup.stage}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-white/60 text-sm mb-4 line-clamp-2 leading-relaxed">
          {startup.shortDesc}
        </p>

        {/* Domain & Tags */}
        <div className="flex flex-wrap gap-2 mb-5">
          <span className="px-3 py-1 bg-[#DAC2E2]/10 text-[#DAC2E2] text-xs font-medium rounded-full border border-[#DAC2E2]/20 transition-all duration-300 group-hover:bg-[#DAC2E2]/15 group-hover:border-[#DAC2E2]/30">
            {startup.domain}
          </span>
          {startup.tags?.slice(0, 2).map((tag, index) => (
            <span
              key={index}
              className="px-3 py-1 bg-[#DAC2E2]/5 text-white/60 text-xs font-medium rounded-full border border-[#DAC2E2]/10 transition-all duration-300 group-hover:bg-[#DAC2E2]/8"
              style={{ transitionDelay: `${index * 50}ms` }}
            >
              {tag}
            </span>
          ))}
        </div>

        {/* KPIs Grid — staggered entrance on hover */}
        <div className="grid grid-cols-2 gap-3 mb-5">
          {[
            { label: 'Revenue', value: `$${(startup.kpis?.revenue || 0).toLocaleString()}`, color: 'text-white' },
            { label: 'Users', value: (startup.kpis?.users || 0).toLocaleString(), color: 'text-white' },
            { label: 'Growth', value: `+${startup.kpis?.growth || 0}%`, color: 'text-green-400' },
            { label: 'Funding', value: `$${(startup.kpis?.funding || 0).toLocaleString()}`, color: 'text-white' },
          ].map((kpi, i) => (
            <div
              key={kpi.label}
              className="bg-[#DAC2E2]/5 rounded-xl p-3 border border-[#DAC2E2]/8 transition-all duration-500 group-hover:bg-[#DAC2E2]/8 group-hover:border-[#DAC2E2]/15 group-hover:translate-y-[-2px]"
              style={{ transitionDelay: `${i * 60}ms` }}
            >
              <p className="text-xs text-[#DAC2E2]/50 mb-1">{kpi.label}</p>
              <p className={`text-lg font-bold ${kpi.color}`}>
                {kpi.value}
              </p>
            </div>
          ))}
        </div>

        {/* Mentors */}
        {startup.mentors && startup.mentors.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-white/40 mb-2">Mentors</p>
            <div className="flex -space-x-2">
              {startup.mentors.slice(0, 3).map((mentor, index) => (
                <div
                  key={mentor._id || index}
                  className="w-8 h-8 rounded-full bg-gradient-to-br from-[#C4A8D4]/30 to-[#DAC2E2]/30 border-2 border-[#1a1225] flex items-center justify-center transition-all duration-300 group-hover:scale-110 group-hover:-translate-y-0.5"
                  title={mentor.name}
                  style={{ transitionDelay: `${index * 80}ms` }}
                >
                  <span className="text-xs font-semibold text-white">
                    {mentor.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              ))}
              {startup.mentors.length > 3 && (
                <div className="w-8 h-8 rounded-full border-2 border-[#1a1225] bg-[#DAC2E2]/10 flex items-center justify-center text-xs font-semibold text-white/60 transition-all duration-300 group-hover:scale-110"
                  style={{ transitionDelay: '240ms' }}
                >
                  +{startup.mentors.length - 3}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Founders */}
        <div className="text-xs text-white/40 mb-4 flex items-center">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          {startup.founders?.map((f) => f.name).join(', ')}
        </div>

        {/* Action Buttons */}
        {showActions && (
          <div className="grid grid-cols-2 gap-3 pt-4 border-t border-[#DAC2E2]/10">
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/startups/${startup._id}`);
              }}
              className="px-4 py-2.5 text-sm font-medium text-white bg-[#DAC2E2]/8 border border-[#DAC2E2]/15 rounded-xl hover:bg-[#DAC2E2]/15 hover:border-[#DAC2E2]/25 transition-all duration-300 hover:translate-y-[-1px] hover:shadow-lg hover:shadow-[#DAC2E2]/10 active:translate-y-0 active:shadow-none"
            >
              View Details
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/mentor-request?startup=${startup._id}`);
              }}
              className="px-4 py-2.5 text-sm font-medium text-[#DAC2E2] bg-[#C4A8D4]/15 border border-[#C4A8D4]/25 rounded-xl hover:bg-[#C4A8D4]/25 transition-all duration-300 hover:translate-y-[-1px] hover:shadow-lg hover:shadow-[#C4A8D4]/10 active:translate-y-0 active:shadow-none"
            >
              Request Mentor
            </button>
          </div>
        )}
      </div>

      {/* Pitch Deck Link */}
      {startup.pitchDeckUrl && (
        <div className="px-6 pb-5 relative z-[1]">
          <a
            href={startup.pitchDeckUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="text-xs text-[#DAC2E2] hover:text-white flex items-center gap-1 transition-all duration-300 hover:gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            View Pitch Deck
            <svg className="w-3 h-3 transition-transform duration-300 group-hover:translate-x-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
          </a>
        </div>
      )}
    </div>
  );
};

export default StartupCard;
