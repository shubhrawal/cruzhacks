import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../services/AuthContext';
import toast from 'react-hot-toast';

const INTERESTS = [
  'Coffee & Tea', 'Walking', 'Hiking', 'Reading', 'Sports', 'Fitness',
  'Cooking', 'Art & Museums', 'Music', 'Gaming', 'Tech', 'Photography',
  'Food & Dining', 'Movies', 'Board Games', 'Studying', 'Languages', 'Volunteering'
];

const ACTIVITY_TYPES = [
  { id: 'coffee', label: 'Coffee/Tea', emoji: '☕' },
  { id: 'walk', label: 'Walking', emoji: '🚶' },
  { id: 'meal', label: 'Meal', emoji: '🍽️' },
  { id: 'sports', label: 'Sports/Exercise', emoji: '⚽' },
  { id: 'study', label: 'Study Session', emoji: '📚' },
  { id: 'creative', label: 'Creative Activity', emoji: '🎨' },
  { id: 'outdoor', label: 'Outdoor Activity', emoji: '🌳' },
  { id: 'entertainment', label: 'Entertainment', emoji: '🎬' }
];

const AVAILABILITY = [
  'Weekday Mornings', 'Weekday Afternoons', 'Weekday Evenings',
  'Weekend Mornings', 'Weekend Afternoons', 'Weekend Evenings'
];

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    interests: [],
    activityTypes: [],
    availability: [],
    location: '',
    city: '',
    zipCode: '',
    bio: '',
    maxDistance: 10
  });
  const [loading, setLoading] = useState(false);
  const { user, setUserProfile } = useAuth();
  const navigate = useNavigate();

  const toggleArrayItem = (field, item) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].includes(item)
        ? prev[field].filter(i => i !== item)
        : [...prev[field], item]
    }));
  };

  const handleNext = () => {
    if (step === 1 && formData.interests.length === 0) {
      toast.error('Please select at least one interest');
      return;
    }
    if (step === 2 && formData.activityTypes.length === 0) {
      toast.error('Please select at least one activity type');
      return;
    }
    if (step === 3 && formData.availability.length === 0) {
      toast.error('Please select at least one availability window');
      return;
    }
    if (step === 4 && (!formData.city || !formData.zipCode)) {
      toast.error('Please provide your city and zip code');
      return;
    }
    setStep(step + 1);
  };

  const handleSubmit = async () => {
    if (!formData.bio) {
      toast.error('Please add a short bio');
      return;
    }

    setLoading(true);
    try {
      const userData = {
        ...formData,
        onboardingComplete: true,
        isActive: true,
        matchPreferences: {
          maxDistance: formData.maxDistance
        },
        createdAt: new Date().toISOString()
      };

      await updateDoc(doc(db, 'users', user.uid), userData);
      setUserProfile(userData);
      toast.success('Profile complete! Finding your matches...');
      navigate('/dashboard');
    } catch (error) {
      toast.error('Failed to save profile');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold">Set Up Your Profile</h2>
            <span className="text-sm text-gray-600">Step {step} of 5</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-primary-600 h-2 rounded-full transition-all"
              style={{ width: `${(step / 5) * 100}%` }}
            />
          </div>
        </div>

        <div className="card">
          {step === 1 && (
            <div>
              <h3 className="text-xl font-semibold mb-2">What are your interests?</h3>
              <p className="text-gray-600 mb-6">Select all that apply. This helps us find better matches.</p>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {INTERESTS.map(interest => (
                  <button
                    key={interest}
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
          )}

          {step === 2 && (
            <div>
              <h3 className="text-xl font-semibold mb-2">What types of activities do you enjoy?</h3>
              <p className="text-gray-600 mb-6">Choose your preferred ways to meet up.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {ACTIVITY_TYPES.map(activity => (
                  <button
                    key={activity.id}
                    onClick={() => toggleArrayItem('activityTypes', activity.id)}
                    className={`p-4 rounded-lg border-2 transition-all text-left ${
                      formData.activityTypes.includes(activity.id)
                        ? 'border-primary-600 bg-primary-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-2xl mr-2">{activity.emoji}</span>
                    <span className="font-medium">{activity.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 3 && (
            <div>
              <h3 className="text-xl font-semibold mb-2">When are you usually free?</h3>
              <p className="text-gray-600 mb-6">Select your typical availability.</p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {AVAILABILITY.map(time => (
                  <button
                    key={time}
                    onClick={() => toggleArrayItem('availability', time)}
                    className={`p-4 rounded-lg border-2 transition-all ${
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
          )}

          {step === 4 && (
            <div>
              <h3 className="text-xl font-semibold mb-2">Where are you located?</h3>
              <p className="text-gray-600 mb-6">We'll suggest nearby meetup locations.</p>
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
                    placeholder="e.g., San Francisco"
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
                    placeholder="e.g., 94102"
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
          )}

          {step === 5 && (
            <div>
              <h3 className="text-xl font-semibold mb-2">Tell us about yourself</h3>
              <p className="text-gray-600 mb-6">Write a short bio to help others get to know you.</p>
              <textarea
                value={formData.bio}
                onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
                className="input-field h-32 resize-none"
                placeholder="I'm looking to meet new people and try new activities. I love coffee, hiking, and good conversations..."
              />
              <p className="text-sm text-gray-500 mt-2">
                Keep it friendly and authentic. Mention what you're looking for in a connection!
              </p>
            </div>
          )}

          <div className="flex gap-4 mt-8">
            {step > 1 && (
              <button
                onClick={() => setStep(step - 1)}
                className="btn-secondary flex-1"
              >
                Back
              </button>
            )}
            {step < 5 ? (
              <button
                onClick={handleNext}
                className="btn-primary flex-1"
              >
                Next
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="btn-primary flex-1"
              >
                {loading ? 'Saving...' : 'Complete Profile'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
