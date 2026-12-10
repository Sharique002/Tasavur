import { useState } from 'react';
import toast from 'react-hot-toast';
import { startupAPI, handleAPIError } from '../services/api';
import {
  CheckCircleIcon,
  RocketLaunchIcon,
  XCircleIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';

/**
 * AdminControls Component - Staking AI Styled
 * Bulk action controls for admin users
 */
const AdminControls = ({
  selectedCount,
  selectedStartups,
  onActionComplete,
  onSelectAll,
  allSelected,
}) => {
  const [loading, setLoading] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);

  const actions = [
    { id: 'approve', label: 'Approve', icon: CheckCircleIcon, color: 'text-green-500', bgColor: 'bg-green-500/10', borderColor: 'border-green-500/20' },
    { id: 'activate', label: 'Activate', icon: RocketLaunchIcon, color: 'text-[#ff7e20]', bgColor: 'bg-[#ff7e20]/10', borderColor: 'border-[#ff7e20]/20' },
    { id: 'reject', label: 'Reject', icon: XCircleIcon, color: 'text-red-500', bgColor: 'bg-red-500/10', borderColor: 'border-red-500/20' },
    { id: 'flag', label: 'Flag', icon: ExclamationCircleIcon, color: 'text-yellow-500', bgColor: 'bg-yellow-500/10', borderColor: 'border-yellow-500/20' },
  ];

  const handleAction = (actionId) => {
    setPendingAction(actionId);
    setShowConfirm(true);
  };

  const confirmAction = async () => {
    if (!pendingAction) return;

    setLoading(true);
    try {
      const response = await startupAPI.bulkAction({
        action: pendingAction,
        startupIds: selectedStartups,
      });

      toast.success(response.data.message);
      onActionComplete();
      setShowConfirm(false);
      setPendingAction(null);
    } catch (error) {
      toast.error(handleAPIError(error));
    } finally {
      setLoading(false);
    }
  };

  const cancelAction = () => {
    setShowConfirm(false);
    setPendingAction(null);
  };

  return (
    <>
      <div className="bg-[#141414] border border-white/5 p-4 rounded-xl flex items-center justify-between shadow-2xl">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={onSelectAll}
              className="w-4 h-4 rounded border-white/10 bg-transparent text-[#ff7e20] focus:ring-[#ff7e20] cursor-pointer"
            />
            <span className="text-[10px] uppercase tracking-widest font-black text-white/40">Select All</span>
          </div>
          <div className="h-4 w-px bg-white/5"></div>
          <span className="text-[10px] uppercase tracking-widest font-black text-[#ff7e20]">
            {selectedCount} Selected
          </span>
        </div>

        <div className="flex items-center gap-2">
          {actions.map((action) => (
            <button
              key={action.id}
              onClick={() => handleAction(action.id)}
              disabled={loading}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg border text-[10px] font-black uppercase tracking-widest transition-all ${action.bgColor} ${action.color} ${action.borderColor} hover:bg-opacity-20`}
            >
              <action.icon className="w-4 h-4" />
              {action.label}
            </button>
          ))}
        </div>
      </div>

      {/* Confirmation Modal */}
      {showConfirm && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[100] animate-in fade-in duration-300">
          <div className="bg-[#141414] border border-white/5 rounded-2xl p-8 max-w-sm w-full mx-4 shadow-2xl animate-in zoom-in-95 duration-300">
            <h3 className="text-sm font-black text-white uppercase tracking-widest mb-2">
              Confirm Action
            </h3>
            <p className="text-xs text-white/40 mb-8 leading-relaxed">
              Are you sure you want to <span className="text-white font-bold">{pendingAction}</span> {selectedCount} selected venture{selectedCount !== 1 ? 's' : ''}? This action may be irreversible.
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={cancelAction}
                disabled={loading}
                className="px-4 py-3 text-[10px] uppercase tracking-widest font-black text-white/40 hover:text-white transition-all border border-white/5 rounded-lg"
              >
                Cancel
              </button>
              <button
                onClick={confirmAction}
                disabled={loading}
                className="admin-btn-orange py-3 text-[10px] uppercase tracking-widest"
              >
                {loading ? 'Processing...' : 'Confirm'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default AdminControls;
