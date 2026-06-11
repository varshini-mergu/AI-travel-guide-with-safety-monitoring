import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Copy, Users, MessageSquare, ThumbsUp, ThumbsDown, Calendar, DollarSign, MapPin } from 'lucide-react';

interface CollabTripData {
  shareCode: string;
  destination: string;
  days: number;
  budget: number;
  attractions: Array<{
    name: string;
    votes: Array<{ name: string; vote: 'up' | 'down' }>;
  }>;
  notes: Array<{
    day: number;
    text: string;
    author: string;
    createdAt: string;
  }>;
  collaborators: Array<{
    name: string;
    joinedAt: string;
  }>;
}

const CollabTrip: React.FC = () => {
  const [shareCode] = useState(window.location.search.split('collab=')[1]?.split('&')[0] || '');
  const [tripData, setTripData] = useState<CollabTripData | null>(null);
  const [userName, setUserName] = useState('');
  const [hasJoined, setHasJoined] = useState(false);
  const [selectedDay, setSelectedDay] = useState(1);
  const [noteText, setNoteText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Poll for updates every 5 seconds
  useEffect(() => {
    if (!shareCode) {
      setError('No share code provided');
      setLoading(false);
      return;
    }

    const fetchTripData = async () => {
      try {
        const response = await axios.get(`http://localhost:5000/api/collab/${shareCode}`);
        setTripData(response.data);
        setError('');
      } catch (err) {
        setError('Failed to load trip data');
        console.error('Error fetching trip data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchTripData();
    const interval = setInterval(fetchTripData, 5000);

    return () => clearInterval(interval);
  }, [shareCode]);

  const handleJoin = async () => {
    if (!userName.trim()) return;
    
    try {
      await axios.post(`http://localhost:5000/api/collab/${shareCode}/join`, { name: userName });
      setHasJoined(true);
    } catch (err) {
      console.error('Error joining trip:', err);
    }
  };

  const handleVote = async (attractionName: string, vote: 'up' | 'down') => {
    if (!hasJoined && !userName.trim()) {
      alert('Please join the trip first to vote');
      return;
    }
    
    try {
      await axios.post(`http://localhost:5000/api/collab/${shareCode}/vote`, {
        attractionName,
        voterName: userName || 'Anonymous',
        vote
      });
    } catch (err) {
      console.error('Error voting:', err);
    }
  };

  const handleAddNote = async () => {
    if (!noteText.trim() || !hasJoined) return;
    
    try {
      await axios.post(`http://localhost:5000/api/collab/${shareCode}/note`, {
        day: selectedDay,
        text: noteText,
        author: userName
      });
      setNoteText('');
    } catch (err) {
      console.error('Error adding note:', err);
    }
  };

  const copyShareLink = () => {
    const link = `${window.location.origin}${window.location.pathname}?collab=${shareCode}`;
    navigator.clipboard.writeText(link);
    alert('Link copied to clipboard!');
  };

  const getVoteCount = (attraction: any, voteType: 'up' | 'down') => {
    return attraction.votes.filter(v => v.vote === voteType).length;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading collaborative trip...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600">{error}</p>
        </div>
      </div>
    );
  }

  if (!tripData) {
    return <div>No trip data found</div>;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <h1 className="text-2xl font-bold text-gray-900">Collaborative Trip Planning</h1>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <MapPin className="w-4 h-4" />
                <span>{tripData.destination}</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>{tripData.days} days</span>
              </div>
              <div className="flex items-center space-x-2 text-sm text-gray-600">
                <DollarSign className="w-4 h-4" />
                <span>${tripData.budget} budget</span>
              </div>
            </div>
            <button
              onClick={copyShareLink}
              className="flex items-center space-x-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
            >
              <Copy className="w-4 h-4" />
              <span>Copy Link</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Join Section */}
            {!hasJoined && (
              <div className="bg-white rounded-lg shadow p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Join This Trip
                </h3>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    placeholder="Enter your name"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                  <button
                    onClick={handleJoin}
                    disabled={!userName.trim()}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                  >
                    Join Trip
                  </button>
                </div>
              </div>
            )}

            {/* Attractions Voting */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Vote on Attractions</h3>
              <div className="space-y-3">
                {tripData.attractions.map((attraction, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">{attraction.name}</span>
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => handleVote(attraction.name, 'up')}
                        className={`flex items-center space-x-1 px-3 py-1 rounded-lg transition-colors ${
                          attraction.votes.some(v => v.name === userName && v.vote === 'up')
                            ? 'bg-green-100 text-green-700'
                            : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        <ThumbsUp className="w-4 h-4" />
                        <span>{getVoteCount(attraction, 'up')}</span>
                      </button>
                      <button
                        onClick={() => handleVote(attraction.name, 'down')}
                        className={`flex items-center space-x-1 px-3 py-1 rounded-lg transition-colors ${
                          attraction.votes.some(v => v.name === userName && v.vote === 'down')
                            ? 'bg-red-100 text-red-700'
                            : 'bg-gray-100 hover:bg-gray-200'
                        }`}
                      >
                        <ThumbsDown className="w-4 h-4" />
                        <span>{getVoteCount(attraction, 'down')}</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Notes Section */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <MessageSquare className="w-5 h-5 mr-2" />
                Trip Notes
              </h3>
              
              {hasJoined && (
                <div className="mb-4">
                  <div className="flex space-x-2 mb-2">
                    <select
                      value={selectedDay}
                      onChange={(e) => setSelectedDay(Number(e.target.value))}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      {Array.from({ length: tripData.days }, (_, i) => (
                        <option key={i + 1} value={i + 1}>
                          Day {i + 1}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Add a note for this day..."
                      value={noteText}
                      onChange={(e) => setNoteText(e.target.value)}
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleAddNote}
                      disabled={!noteText.trim()}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors"
                    >
                      Add Note
                    </button>
                  </div>
                </div>
              )}

              <div className="space-y-3">
                {tripData.notes
                  .filter(note => note.day === selectedDay)
                  .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                  .map((note, index) => (
                    <div key={index} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex justify-between items-start mb-1">
                        <span className="font-medium text-sm">{note.author}</span>
                        <span className="text-xs text-gray-500">
                          {new Date(note.createdAt).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-gray-700">{note.text}</p>
                    </div>
                  ))}
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Collaborators */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4 flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Collaborators ({tripData.collaborators.length + 1})
              </h3>
              <div className="space-y-2">
                <div className="flex items-center space-x-2 p-2 bg-blue-50 rounded-lg">
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-medium">
                    {tripData.owner?.name?.charAt(0) || 'O'}
                  </div>
                  <div>
                    <div className="font-medium">{tripData.owner?.name || 'Owner'}</div>
                    <div className="text-xs text-gray-500">Trip Owner</div>
                  </div>
                </div>
                {tripData.collaborators.map((collaborator, index) => (
                  <div key={index} className="flex items-center space-x-2 p-2 hover:bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white text-sm font-medium">
                      {collaborator.name.charAt(0)}
                    </div>
                    <div>
                      <div className="font-medium">{collaborator.name}</div>
                      <div className="text-xs text-gray-500">
                        Joined {new Date(collaborator.joinedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Trip Info */}
            <div className="bg-white rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold mb-4">Trip Details</h3>
              <div className="space-y-3">
                <div>
                  <div className="text-sm text-gray-500">Share Code</div>
                  <div className="font-mono font-medium">{tripData.shareCode}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Destination</div>
                  <div className="font-medium">{tripData.destination}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Duration</div>
                  <div className="font-medium">{tripData.days} days</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Budget</div>
                  <div className="font-medium">${tripData.budget}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CollabTrip;
