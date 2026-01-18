import { useEffect, useState, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  doc,
  getDoc,
  collection,
  query,
  orderBy,
  onSnapshot,
  addDoc,
  serverTimestamp,
  updateDoc
} from 'firebase/firestore';
import { db } from '../services/firebase';
import { useAuth } from '../services/AuthContext';
import Navbar from '../components/Navbar';
import toast from 'react-hot-toast';

export default function Chat() {
  const { matchId } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [match, setMatch] = useState(null);
  const [otherUser, setOtherUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loading, setLoading] = useState(true);
  const [showFeedback, setShowFeedback] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!matchId || !user) return;

    const fetchMatch = async () => {
      try {
        const matchDoc = await getDoc(doc(db, 'matches', matchId));
        if (!matchDoc.exists()) {
          toast.error('Match not found');
          navigate('/dashboard');
          return;
        }

        const matchData = matchDoc.data();
        setMatch({ id: matchDoc.id, ...matchData });

        const otherUserId = matchData.users.find(id => id !== user.uid);
        const otherUserDoc = await getDoc(doc(db, 'users', otherUserId));
        setOtherUser(otherUserDoc.data());

        setLoading(false);
      } catch (error) {
        console.error('Error fetching match:', error);
        toast.error('Failed to load match');
      }
    };

    fetchMatch();
  }, [matchId, user, navigate]);

  useEffect(() => {
    if (!matchId) return;

    const messagesQuery = query(
      collection(db, 'matches', matchId, 'messages'),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(messagesQuery, (snapshot) => {
      const messagesData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setMessages(messagesData);
    });

    return () => unsubscribe();
  }, [matchId]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    try {
      await addDoc(collection(db, 'matches', matchId, 'messages'), {
        text: newMessage,
        senderId: user.uid,
        createdAt: serverTimestamp()
      });

      setNewMessage('');
    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
    }
  };

  const handleCompleteMeetup = () => {
    setShowFeedback(true);
  };

  const handleSubmitFeedback = async (rating) => {
    try {
      await updateDoc(doc(db, 'matches', matchId), {
        meetupCompleted: true,
        meetupRating: rating,
        completedAt: serverTimestamp()
      });

      toast.success('Thanks for your feedback!');
      setShowFeedback(false);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      toast.error('Failed to submit feedback');
    }
  };

  const handleReport = async () => {
    if (!confirm('Are you sure you want to report this user?')) return;

    try {
      await updateDoc(doc(db, 'matches', matchId), {
        status: 'reported',
        reportedBy: user.uid,
        reportedAt: serverTimestamp()
      });

      toast.success('User reported. We will review this.');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error reporting:', error);
      toast.error('Failed to report user');
    }
  };

  const handleBlock = async () => {
    if (!confirm('Are you sure you want to block this user?')) return;

    try {
      await updateDoc(doc(db, 'matches', matchId), {
        status: 'blocked',
        blockedBy: user.uid,
        blockedAt: serverTimestamp()
      });

      toast.success('User blocked');
      navigate('/dashboard');
    } catch (error) {
      console.error('Error blocking:', error);
      toast.error('Failed to block user');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="w-16 h-16 border-4 border-primary-600 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Navbar />

      <div className="flex-1 container mx-auto px-4 py-6 flex flex-col max-w-4xl">
        <div className="bg-white border-b border-gray-200 p-4 rounded-t-lg">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold">{otherUser?.name}</h2>
              <p className="text-sm text-gray-600">{otherUser?.city}</p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleReport}
                className="text-sm text-gray-600 hover:text-red-600"
                title="Report user"
              >
                Report
              </button>
              <button
                onClick={handleBlock}
                className="text-sm text-gray-600 hover:text-red-600"
                title="Block user"
              >
                Block
              </button>
            </div>
          </div>
        </div>

        {match?.suggestedActivity && !match?.meetupCompleted && (
          <div className="bg-primary-50 border-l-4 border-primary-600 p-4">
            <h3 className="font-semibold text-primary-900 mb-1">
              Suggested Activity: {match.suggestedActivity.name}
            </h3>
            <p className="text-sm text-primary-800">
              📍 {match.suggestedActivity.location}
            </p>
            <p className="text-sm text-primary-800">
              🕐 {match.suggestedActivity.time}
            </p>
            <p className="text-xs text-primary-700 mt-2">
              This is just a suggestion to get you started. Feel free to propose something else!
            </p>
            <button
              onClick={handleCompleteMeetup}
              className="mt-3 text-sm btn-primary"
            >
              Mark Meetup as Complete
            </button>
          </div>
        )}

        <div className="flex-1 bg-white p-4 overflow-y-auto" style={{ maxHeight: '60vh' }}>
          {messages.length === 0 ? (
            <div className="text-center text-gray-500 py-12">
              <p className="text-lg mb-2">Start the conversation!</p>
              <p className="text-sm">Say hi and suggest a time to meet up.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map(message => {
                const isOwn = message.senderId === user.uid;
                return (
                  <div
                    key={message.id}
                    className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                        isOwn
                          ? 'bg-primary-600 text-white'
                          : 'bg-gray-200 text-gray-900'
                      }`}
                    >
                      <p>{message.text}</p>
                      <p className={`text-xs mt-1 ${isOwn ? 'text-primary-100' : 'text-gray-600'}`}>
                        {message.createdAt?.toDate?.()?.toLocaleTimeString() || 'Just now'}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        <form onSubmit={handleSendMessage} className="bg-white border-t border-gray-200 p-4 rounded-b-lg">
          <div className="flex gap-2">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Type a message..."
              className="input-field flex-1"
            />
            <button type="submit" className="btn-primary">
              Send
            </button>
          </div>
        </form>
      </div>

      {showFeedback && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="card max-w-md w-full">
            <h3 className="text-xl font-semibold mb-4">How was your meetup?</h3>
            <p className="text-gray-600 mb-6">
              Your feedback helps us improve future matches.
            </p>
            <div className="flex gap-2 justify-center mb-4">
              {[1, 2, 3, 4, 5].map(rating => (
                <button
                  key={rating}
                  onClick={() => handleSubmitFeedback(rating)}
                  className="text-4xl hover:scale-110 transition-transform"
                >
                  {rating <= 2 ? '😞' : rating <= 3 ? '😐' : rating <= 4 ? '🙂' : '😊'}
                </button>
              ))}
            </div>
            <button
              onClick={() => setShowFeedback(false)}
              className="btn-secondary w-full"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
