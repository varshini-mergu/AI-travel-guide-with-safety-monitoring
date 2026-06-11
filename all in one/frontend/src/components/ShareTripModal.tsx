import React, { useState } from 'react';
import axios from 'axios';
import { X, Share2, Plus, Copy, MapPin, Calendar, DollarSign } from 'lucide-react';

interface ShareTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  tripPlan?: {
    destination: string;
    days: number;
    budget: number;
  };
}

const ShareTripModal: React.FC<ShareTripModalProps> = ({ isOpen, onClose, tripPlan }) => {
  const [destination, setDestination] = useState(tripPlan?.destination || '');
  const [days, setDays] = useState(tripPlan?.days || 3);
  const [budget, setBudget] = useState(tripPlan?.budget || 1000);
  const [attractions, setAttractions] = useState<string[]>([]);
  const [newAttraction, setNewAttraction] = useState('');
  const [shareCode, setShareCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleAddAttraction = () => {
    if (newAttraction.trim() && !attractions.includes(newAttraction.trim())) {
      setAttractions([...attractions, newAttraction.trim()]);
      setNewAttraction('');
    }
  };

  const handleRemoveAttraction = (index: number) => {
    setAttractions(attractions.filter((_, i) => i !== index));
  };

  const handleCreateShare = async () => {
    if (!destination.trim() || attractions.length === 0) {
      setError('Please add destination and at least one attraction');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post(
        'http://localhost:5000/api/collab',
        {
          destination: destination.trim(),
          days,
          budget,
          attractions
        },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setShareCode(response.data.shareCode);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create share link');
    } finally {
      setLoading(false);
    }
  };

  const copyShareLink = () => {
    const link = `${window.location.origin}${window.location.pathname}?collab=${shareCode}`;
    navigator.clipboard.writeText(link);
    alert('Share link copied to clipboard!');
  };

  const resetForm = () => {
    setDestination(tripPlan?.destination || '');
    setDays(tripPlan?.days || 3);
    setBudget(tripPlan?.budget || 1000);
    setAttractions([]);
    setNewAttraction('');
    setShareCode('');
    setError('');
  };

  const handleClose = () => {
    resetForm();
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b">
          <h2 className="text-2xl font-bold flex items-center">
            <Share2 className="w-6 h-6 mr-2" />
            Share Trip for Collaboration
          </h2>
          <button
            onClick={handleClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6">
          {shareCode ? (
            // Success state
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Share2 className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">Trip Shared Successfully!</h3>
              <p className="text-gray-600 mb-6">
                Share this link with friends to collaborate on trip planning
              </p>
              
              <div className="bg-gray-50 p-4 rounded-lg mb-6">
                <div className="text-sm text-gray-500 mb-2">Share Link:</div>
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={`${window.location.origin}${window.location.pathname}?collab=${shareCode}`}
                    readOnly
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg bg-white font-mono text-sm"
                  />
                  <button
                    onClick={copyShareLink}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors flex items-center space-x-2"
                  >
                    <Copy className="w-4 h-4" />
                    <span>Copy</span>
                  </button>
                </div>
              </div>

              <div className="bg-blue-50 p-4 rounded-lg text-left">
                <h4 className="font-medium mb-2">What your friends can do:</h4>
                <ul className="text-sm text-gray-700 space-y-1">
                  <li>• Vote on attractions (👍/👎)</li>
                  <li>• Add notes for specific days</li>
                  <li>• See who else is collaborating</li>
                  <li>• No login required!</li>
                </ul>
              </div>

              <button
                onClick={handleClose}
                className="mt-6 bg-gray-600 text-white px-6 py-2 rounded-lg hover:bg-gray-700 transition-colors"
              >
                Done
              </button>
            </div>
          ) : (
            // Form state
            <div className="space-y-6">
              {/* Trip Basics */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Trip Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <MapPin className="w-4 h-4 inline mr-1" />
                      Destination
                    </label>
                    <input
                      type="text"
                      value={destination}
                      onChange={(e) => setDestination(e.target.value)}
                      placeholder="e.g., Paris, Bali, Tokyo"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <Calendar className="w-4 h-4 inline mr-1" />
                      Days
                    </label>
                    <input
                      type="number"
                      min="1"
                      max="30"
                      value={days}
                      onChange={(e) => setDays(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      <DollarSign className="w-4 h-4 inline mr-1" />
                      Budget ($)
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={budget}
                      onChange={(e) => setBudget(Number(e.target.value))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Attractions */}
              <div>
                <h3 className="text-lg font-semibold mb-4">Attractions to Vote On</h3>
                <div className="space-y-3">
                  <div className="flex space-x-2">
                    <input
                      type="text"
                      value={newAttraction}
                      onChange={(e) => setNewAttraction(e.target.value)}
                      onKeyPress={(e) => e.key === 'Enter' && handleAddAttraction()}
                      placeholder="Add an attraction (e.g., Eiffel Tower, Beach Tour)"
                      className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      onClick={handleAddAttraction}
                      disabled={!newAttraction.trim()}
                      className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors flex items-center space-x-1"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Add</span>
                    </button>
                  </div>

                  {attractions.length > 0 && (
                    <div className="space-y-2">
                      {attractions.map((attraction, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <span className="font-medium">{attraction}</span>
                          <button
                            onClick={() => handleRemoveAttraction(index)}
                            className="text-red-600 hover:text-red-700 p-1"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                  {error}
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end space-x-3">
                <button
                  onClick={handleClose}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateShare}
                  disabled={loading || !destination.trim() || attractions.length === 0}
                  className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors flex items-center space-x-2"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <Share2 className="w-4 h-4" />
                      <span>Create Share Link</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ShareTripModal;
