import { useState, useEffect } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../services/AuthContext';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

const INTERESTS = [
  'Coffee & Tea', 'Walking', 'Hiking', 'Reading', 'Sports', 'Fitness',
  'Cooking', 'Art & Museums', 'Music', 'Gaming', 'Tech', 'Photography',
  'Food & Dining', 'Movies', 'Board Games', 'Studying', 'Languages', 'Volunteering'
];

const ACTIVITY_TYPES = [
  { id: 'coffee', label: 'Coffee/Tea' },
  { id: 'walk', label: 'Walking' },
  { id: 'meal', label: 'Meal' },
  { id: 'sports', label: 'Sports/Exercise' },
  { id: 'study', label: 'Study Session' },
  { id: 'creative', label: 'Creative Activity' },
  { id: 'outdoor', label: 'Outdoor Activity' },
  { id: 'entertainment', label: 'Entertainment' }
];

const AVAILABILITY = [
  'Weekday Mornings', 'Weekday Afternoons', 'Weekday Evenings',
  'Weekend Mornings', 'Weekend Afternoons', 'Weekend Evenings'
];

export default function Profile() {
  const { user, userProfile, setUserProfile } = useAuth();
  const [formData, setFormData] = useState({
    interests: [],
    activityTypes: [],
    availability: [],
    city: '',
    zipCode: '',
    bio: '',
    maxDistance: 10,
    isActive: true
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setFormData({
        interests: userProfile.interests || [],
        activityTypes: userProfile.activityTypes || [],
        availability: userProfile.availability || [],
        city: userProfile.city || '',
        zipCode: userProfile.zipCode || '',
        bio: userProfile.bio || '',
        maxDistance: userProfile.matchPreferences?.maxDistance || 10,
        isActive: userProfile.isActive !== false
      });
    }
  }, [userProfile]);

  const toggleArrayItem = (field, item) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(i => i !== item)
        : [...prev[field], item]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const updateData = {
        ...formData,
        matchPreferences: {
          maxDistance: formData.maxDistance
        }
      };

      await updateDoc(doc(db, 'users', user.uid), updateData);
      setUserProfile({ ...userProfile, ...updateData });
      toast.success('Profile updated successfully');
    } catch (error) {
      console.error('Error updating profile:', error);
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">Your Profile</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Account Status</h2>
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={formData.isActive}
                onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                className="checkbox-field"
              />
              <span>Active (visible to other users)</span>
            </label>
            <p className="text-sm text-gray-600 mt-2">
              When inactive, you won't appear in searches and won't receive new matches.
            </p>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Interests</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {INTERESTS.map(interest => (
                <button
                  key={interest}
                  type="button"
                  onClick={() => toggleArrayItem('interests', interest)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    formData.interests.includes(interest)
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Activity Types</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {ACTIVITY_TYPES.map(activity => (
                <button
                  key={activity.id}
                  type="button"
                  onClick={() => toggleArrayItem('activityTypes', activity.id)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    formData.activityTypes.includes(activity.id)
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {activity.label}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Availability</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {AVAILABILITY.map(time => (
                <button
                  key={time}
                  type="button"
                  onClick={() => toggleArrayItem('availability', time)}
                  className={`p-3 rounded-lg border-2 transition-all ${
                    formData.availability.includes(time)
                      ? 'border-primary-600 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  {time}
                </button>
              ))}
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Location</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  City
                </label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Zip Code
                </label>
                <input
                  type="text"
                  value={formData.zipCode}
                  onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                  className="input-field"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Maximum Distance (miles)
                </label>
                <input
                  type="range"
                  min="1"
                  max="50"
                  value={formData.maxDistance}
                  onChange={(e) => setFormData({ ...formData, maxDistance: parseInt(e.target.value) })}
                  className="w-full"
                />
                <div className="text-center text-sm text-gray-600 mt-1">
                  {formData.maxDistance} miles
                </div>
              </div>
            </div>
          </div>

          <div className="card">
            <h2 className="text-xl font-semibold mb-4">Bio</h2>
            <textarea
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              className="input-field h-32 resize-none"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="btn-primary w-full"
          >
            {loading ? 'Saving...' : 'Save Changes'}
          </button>
        </form>
      </div>
    </div>
  );
}
