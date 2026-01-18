import { useEffect, useState } from 'react';
import { collection, getDocs, query, where, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../services/AuthContext';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

export default function Matches() {
  const { user, userProfile } = useAuth();
  const [potentialMatches, setPotentialMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [connecting, setConnecting] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || !userProfile) return;

    const fetchPotentialMatches = async () => {
      try {
        const usersQuery = query(
          collection(db, 'users'),
          where('isActive', '==', true),
          where('onboardingComplete', '==', true)
        );

        const usersSnapshot = await getDocs(usersQuery);
        const users = usersSnapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .filter(u => u.id !== user.uid);

        const existingMatchesQuery = query(
          collection(db, 'matches'),
          where('users', 'array-contains', user.uid)
        );
        const existingMatches = await getDocs(existingMatchesQuery);
        const matchedUserIds = new Set();
        existingMatches.forEach(doc => {
          const otherUserId = doc.data().users.find(id => id !== user.uid);
          matchedUserIds.add(otherUserId);
        });

        const availableUsers = users.filter(u => !matchedUserIds.has(u.id));

        const scoredMatches = availableUsers.map(otherUser => {
          let score = 0;

          const sharedInterests = userProfile.interests.filter(interest =>
            otherUser.interests?.includes(interest)
          );
          score += sharedInterests.length * 10;

          const sharedActivities = userProfile.activityTypes.filter(activity =>
            otherUser.activityTypes?.includes(activity)
          );
          score += sharedActivities.length * 15;

          const sharedAvailability = userProfile.availability.filter(time =>
            otherUser.availability?.includes(time)
          );
          score += sharedAvailability.length * 5;

          if (userProfile.city?.toLowerCase() === otherUser.city?.toLowerCase()) {
            score += 20;
          }

          return {
            ...otherUser,
            matchScore: score,
            sharedInterests,
            sharedActivities,
            sharedAvailability
          };
        });

        scoredMatches.sort((a, b) => b.matchScore - a.matchScore);
        setPotentialMatches(scoredMatches);
      } catch (error) {
        console.error('Error fetching matches:', error);
        toast.error('Failed to load matches');
      } finally {
        setLoading(false);
      }
    };

    fetchPotentialMatches();
  }, [user, userProfile]);

  const handleConnect = async (matchUser) => {
    setConnecting(matchUser.id);

    try {
      const sharedActivities = userProfile.activityTypes.filter(activity =>
        matchUser.activityTypes?.includes(activity)
      );

      const activityType = sharedActivities[0] || 'coffee';
      const suggestedActivity = generateActivitySuggestion(activityType, userProfile.city);

      const matchData = {
        users: [user.uid, matchUser.id],
        status: 'active',
        createdAt: serverTimestamp(),
        suggestedActivity,
        sharedInterests: matchUser.sharedInterests,
        sharedActivities: matchUser.sharedActivities,
        meetupCompleted: false
      };

      const matchRef = await addDoc(collection(db, 'matches'), matchData);
      toast.success(`Matched with ${matchUser.name}!`);
      navigate(`/chat/${matchRef.id}`);
    } catch (error) {
      console.error('Error creating match:', error);
      toast.error('Failed to create match');
    } finally {
      setConnecting(null);
    }
  };

  const generateActivitySuggestion = (activityType, city) => {
    const activities = {
      coffee: [
        { name: 'Coffee Chat', location: 'Local cafe', time: 'Weekend afternoon' },
        { name: 'Morning Coffee', location: 'Coffee shop downtown', time: 'Weekday morning' }
      ],
      walk: [
        { name: 'Park Walk', location: 'City park', time: 'Weekend morning' },
        { name: 'Evening Stroll', location: 'Waterfront', time: 'Weekday evening' }
      ],
      meal: [
        { name: 'Lunch Meetup', location: 'Local restaurant', time: 'Weekday afternoon' },
        { name: 'Dinner', location: 'Downtown dining district', time: 'Weekend evening' }
      ],
      sports: [
        { name: 'Tennis Match', location: 'Public courts', time: 'Weekend morning' },
        { name: 'Basketball', location: 'Community center', time: 'Weekday evening' }
      ],
      study: [
        { name: 'Study Session', location: 'Public library', time: 'Weekday afternoon' },
        { name: 'Co-working', location: 'Coffee shop', time: 'Weekend afternoon' }
      ],
      creative: [
        { name: 'Art Gallery Visit', location: 'Local museum', time: 'Weekend afternoon' },
        { name: 'Creative Workshop', location: 'Community center', time: 'Weekend morning' }
      ],
      outdoor: [
        { name: 'Hiking', location: 'Nearby trail', time: 'Weekend morning' },
        { name: 'Outdoor Activity', location: 'City park', time: 'Weekday evening' }
      ],
      entertainment: [
        { name: 'Movie', location: 'Local theater', time: 'Weekend evening' },
        { name: 'Live Music', location: 'Downtown venue', time: 'Weekend evening' }
      ]
    };

    const suggestions = activities[activityType] || activities.coffee;
    const suggestion = suggestions[Math.floor(Math.random() * suggestions.length)];

    return {
      ...suggestion,
      location: `${suggestion.location} in ${city}`
    };
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-gray-600">Finding your matches...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Find Your Match</h1>
          <p className="text-gray-600">
            {potentialMatches.length} people who share your interests
          </p>
        </div>

        {potentialMatches.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {potentialMatches.map(match => (
              <div key={match.id} className="card">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="text-xl font-semibold">{match.name}</h3>
                    <p className="text-sm text-gray-600">{match.city}</p>
                  </div>
                  <div className="bg-primary-100 text-primary-700 text-xs font-semibold px-2 py-1 rounded">
                    {match.matchScore}% match
                  </div>
                </div>

                <p className="text-gray-700 mb-4 line-clamp-3">{match.bio}</p>

                {match.sharedInterests.length > 0 && (
                  <div className="mb-3">
                    <p className="text-xs font-semibold text-gray-600 mb-1">Shared Interests:</p>
                    <div className="flex flex-wrap gap-1">
                      {match.sharedInterests.slice(0, 3).map(interest => (
                        <span key={interest} className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {interest}
                        </span>
                      ))}
                      {match.sharedInterests.length > 3 && (
                        <span className="text-xs text-gray-500">
                          +{match.sharedInterests.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {match.sharedActivities.length > 0 && (
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-600 mb-1">Shared Activities:</p>
                    <div className="flex flex-wrap gap-1">
                      {match.sharedActivities.slice(0, 3).map(activity => (
                        <span key={activity} className="text-xs bg-primary-50 text-primary-700 px-2 py-1 rounded">
                          {activity}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  onClick={() => handleConnect(match)}
                  disabled={connecting === match.id}
                  className="btn-primary w-full"
                >
                  {connecting === match.id ? 'Connecting...' : 'Connect'}
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">🔍</div>
            <h2 className="text-2xl font-semibold mb-2">No matches available</h2>
            <p className="text-gray-600 mb-6">
              Check back later or update your profile to expand your search.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
