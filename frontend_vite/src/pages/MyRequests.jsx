import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import api, { handleAPIError } from '../services/api';
import useAuthStore from '../store/authStore';
import { format } from 'date-fns';

/**
 * MyRequests Page
 * Displays user's mentorship requests and their status
 */
const MyRequests = () => {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // all, pending, matched, scheduled, completed

  useEffect(() => {
    fetchRequests();
  }, [filter]);

  const fetchRequests = async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await api.get('/mentorship/requests', { params });
      setRequests(response.data.data);
    } catch (error) {
      const errorMsg = handleAPIError(error);
      toast.error(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  const statusColors = {
    Pending: 'bg-amber-500/20 text-amber-300',
    Matched: 'bg-[#C4A8D4]/20 text-[#DAC2E2]',
    Scheduled: 'bg-violet-500/20 text-violet-300',
    Completed: 'bg-emerald-500/20 text-emerald-300',
    Cancelled: 'bg-rose-500/20 text-rose-300',
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#1a1225] via-[#231a30] to-[#1a1225] py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">My Mentorship Requests</h1>
            <p className="text-[#B8A8C8] mt-1">Track and manage your mentorship sessions</p>
          </div>
          <button
            onClick={() => navigate('/mentor-request')}
            className="btn btn-primary"
          >
            + New Request
          </button>
        </div>

        {/* Filter Tabs */}
        <div className="bg-[#231a30]/60 backdrop-blur-xl border border-[#DAC2E2]/10 rounded-lg shadow-sm mb-6 p-2 flex space-x-2">
          {['all', 'Pending', 'Matched', 'Scheduled', 'Completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status === 'all' ? 'all' : status)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition ${filter === (status === 'all' ? 'all' : status)
                ? 'bg-[#C4A8D4] text-white'
                : 'text-[#B8A8C8] hover:bg-[#2a1e38]'
                }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Loading State */}
        {loading && (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#C4A8D4]"></div>
          </div>
        )}

        {/* Requests List */}
        {!loading && requests.length > 0 && (
          <div className="space-y-4">
            {requests.map((request) => (
              <div
                key={request._id}
                className="bg-[#231a30]/60 backdrop-blur-xl rounded-lg border border-[#DAC2E2]/10 p-6 hover:border-[#DAC2E2]/30 transition cursor-pointer"
                onClick={() => navigate(`/mentorship/requests/${request._id}`)}
              >
                <div className="flex justify-between items-start mb-4">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h3 className="text-xl font-bold text-white">{request.topic}</h3>
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${statusColors[request.status]}`}>
                        {request.status}
                      </span>
                    </div>
                    <p className="text-[#B8A8C8] text-sm mb-2">{request.description}</p>
                    <div className="flex items-center space-x-4 text-sm text-[#B8A8C8]/60">
                      <span>🏢 {request.startup?.name}</span>
                      <span>📅 {format(new Date(request.createdAt), 'MMM dd, yyyy')}</span>
                      {request.urgency && (
                        <span className={`px-2 py-1 rounded ${request.urgency === 'Critical' ? 'bg-red-500/20 text-red-300' :
                          request.urgency === 'High' ? 'bg-amber-500/20 text-amber-300' :
                            'bg-[#231a30] text-[#B8A8C8]'
                          }`}>
                          {request.urgency}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Skills Tags */}
                {request.skills && request.skills.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {request.skills.slice(0, 5).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-1 bg-[#2a1e38] text-[#DAC2E2] text-xs rounded-full border border-[#DAC2E2]/15"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                )}

                {/* Matched Mentors */}
                {request.matchedMentors && request.matchedMentors.length > 0 && (
                  <div className="flex items-center space-x-2 mb-4">
                    <span className="text-sm text-[#B8A8C8]">Matched Mentors:</span>
                    <div className="flex -space-x-2">
                      {request.matchedMentors.slice(0, 5).map((match) => (
                        <img
                          key={match.mentor._id}
                          src={match.mentor.avatar || 'https://via.placeholder.com/32'}
                          alt={match.mentor.name}
                          className="w-8 h-8 rounded-full border-2 border-[#231a30]"
                          title={`${match.mentor.name} - ${match.score}% match`}
                        />
                      ))}
                      {request.matchedMentors.length > 5 && (
                        <div className="w-8 h-8 rounded-full border-2 border-[#231a30] bg-[#2a1e38] flex items-center justify-center text-xs font-semibold text-[#B8A8C8]">
                          +{request.matchedMentors.length - 5}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Sessions */}
                {request.sessions && request.sessions.length > 0 && (
                  <div className="bg-[#2a1e38] rounded-lg p-3">
                    <span className="text-sm font-medium text-[#D8CCE5]">
                      {request.sessions.length} Session{request.sessions.length !== 1 ? 's' : ''} Scheduled
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!loading && requests.length === 0 && (
          <div className="text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-white mb-2">
              No requests found
            </h3>
            <p className="text-[#B8A8C8] mb-6">
              Start by creating a mentorship request
            </p>
            <button
              onClick={() => navigate('/mentor-request')}
              className="btn btn-primary"
            >
              Create Request
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyRequests;
