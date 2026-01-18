import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../services/AuthContext';
import { useEffect } from 'react';

export default function Landing() {
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-blue-100">
      <div className="container mx-auto px-4 py-16">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Find Your People
          </h1>
          <p className="text-xl md:text-2xl text-gray-700 mb-8">
            Connect with others for low-stakes, meaningful social activities
          </p>
          <p className="text-lg text-gray-600 mb-12 max-w-2xl mx-auto">
            Whether you want to grab coffee, go for a walk, study together, or try something new,
            we'll help you find someone who shares your interests and is nearby.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16">
            <Link to="/signup" className="btn-primary text-lg px-8 py-3">
              Get Started
            </Link>
            <Link to="/login" className="btn-secondary text-lg px-8 py-3">
              Sign In
            </Link>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mt-16">
            <div className="card">
              <div className="text-4xl mb-4">☕</div>
              <h3 className="text-xl font-semibold mb-2">Low-Stakes Meetups</h3>
              <p className="text-gray-600">
                Simple activities like coffee or walks. No pressure, just connection.
              </p>
            </div>

            <div className="card">
              <div className="text-4xl mb-4">🎯</div>
              <h3 className="text-xl font-semibold mb-2">Smart Matching</h3>
              <p className="text-gray-600">
                We pair you based on shared interests, location, and availability.
              </p>
            </div>

            <div className="card">
              <div className="text-4xl mb-4">🔒</div>
              <h3 className="text-xl font-semibold mb-2">Safe & Secure</h3>
              <p className="text-gray-600">
                Public locations only, with report and block features for your safety.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
