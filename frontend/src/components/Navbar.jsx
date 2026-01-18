import { Link } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await signOut();
      toast.success('Signed out successfully');
      navigate('/');
    } catch (error) {
      toast.error('Failed to sign out');
    }
  };

  return (
    <nav className="bg-white border-b border-gray-200">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/dashboard" className="text-2xl font-bold text-primary-600">
            Connect
          </Link>

          {user && (
            <div className="flex items-center gap-6">
              <Link
                to="/dashboard"
                className="text-gray-700 hover:text-primary-600 font-medium"
              >
                Dashboard
              </Link>
              <Link
                to="/matches"
                className="text-gray-700 hover:text-primary-600 font-medium"
              >
                Find Matches
              </Link>
              <Link
                to="/profile"
                className="text-gray-700 hover:text-primary-600 font-medium"
              >
                Profile
              </Link>
              <button
                onClick={handleSignOut}
                className="text-gray-700 hover:text-primary-600 font-medium"
              >
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
