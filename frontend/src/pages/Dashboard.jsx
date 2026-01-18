import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../services/AuthContext';
import Navbar from '../components/Navbar';

export default function Dashboard() {
  const { user, userProfile } = useAuth();
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (userProfile && !userProfile.onboardingComplete) {
      navigate('/onboarding');
    }
  }, [userProfile, navigate]);

  useEffect(() => {
    if (!user) return;

    const fetchMatches = async () => {
      try {
        const matchesQuery = query(
          collection(db, 'matches'),
          where('users', 'array-contains', user.uid),
          where('status', '==', 'active')
        );

        const matchSnapshot = await getDocs(matchesQuery);
        const matchesData = await Promise.all(
          matchSnapshot.docs.map(async (matchDoc) => {
            const matchData = matchDoc.data();
            const otherUserId = matchData.users.find(id => id !== user.uid);
            const otherUserDoc = await getDoc(doc(db, 'users', otherUserId));

            return {
              id: matchDoc.id,
              ...matchData,
              otherUser: otherUserDoc.data()
            };
          })
        );

        setMatches(matchesData);
      } catch (error) {
        console.error('Error fetching matches:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMatches();
  }, [user]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading...</p>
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
          <h1 className="text-3xl font-bold mb-2">
            Welcome back, {userProfile?.name}!
          </h1>
          <p className="text-gray-600">Ready to connect with someone new?</p>
        </div>

        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <Link to="/matches" className="card hover:shadow-md transition-shadow">
            <div className="text-3xl mb-2">🔍</div>
            <h3 className="text-xl font-semibold mb-2">Find Matches</h3>
            <p className="text-gray-600">Discover people who share your interests</p>
          </Link>

          <div className="card">
            <div className="text-3xl mb-2">💬</div>
            <h3 className="text-xl font-semibold mb-2">Active Matches</h3>
            <p className="text-gray-600">{matches.length} current connections</p>
          </div>

          <Link to="/profile" className="card hover:shadow-md transition-shadow">
            <div className="text-3xl mb-2">⚙️</div>
            <h3 className="text-xl font-semibold mb-2">Your Profile</h3>
            <p className="text-gray-600">Update your preferences</p>
          </Link>
        </div>

        {matches.length > 0 ? (
          <div>
            <h2 className="text-2xl font-bold mb-4">Your Matches</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matches.map(match => (
                <Link
                  key={match.id}
                  to={`/chat/${match.id}`}
                  className="card hover:shadow-md transition-shadow"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="text-lg font-semibold">{match.otherUser?.name}</h3>
                      <p className="text-sm text-gray-600">{match.otherUser?.city}</p>
                    </div>
                    {match.unreadCount > 0 && (
                      <span className="bg-primary-600 text-white text-xs font-semibold px-2 py-1 rounded-full">
                        {match.unreadCount}
                      </span>
                    )}
                  </div>
                  {match.suggestedActivity && (
                    <div className="bg-primary-50 rounded-lg p-3 mb-3">
                      <p className="text-sm font-medium text-primary-900">
                        {match.suggestedActivity.name}
                      </p>
                      <p className="text-xs text-primary-700">
                        {match.suggestedActivity.location}
                      </p>
                    </div>
                  )}
                  <p className="text-sm text-gray-600 line-clamp-2">
                    {match.otherUser?.bio}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        ) : (
          <div className="card text-center py-12">
            <div className="text-6xl mb-4">👋</div>
            <h2 className="text-2xl font-semibold mb-2">No matches yet</h2>
            <p className="text-gray-600 mb-6">
              Start exploring to find people who share your interests!
            </p>
            <Link to="/matches" className="btn-primary inline-block">
              Find Matches
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
