# Connect - Loneliness Intervention Web App

A web application designed to help people find meaningful connections through low-stakes social activities. Match with others based on shared interests, location, and availability.

## Features

- **User Onboarding** - Collect interests, availability, location, and activity preferences
- **Smart Matching** - Algorithm pairs users based on interests, location proximity, and schedules
- **Activity Suggestions** - Automatically generate specific, actionable meetup ideas
- **Simple Messaging** - Chat interface for coordinating meetups
- **Safety Features** - Public location emphasis, report/block functionality
- **Post-Meetup Feedback** - Rating system to improve future matches

## Tech Stack

- **Frontend**: React 18, Vite, Tailwind CSS, React Router
- **Backend**: Node.js, Express
- **Database**: Firebase Firestore
- **Authentication**: Firebase Auth
- **Hosting**: (Deploy to Vercel/Netlify for frontend, Render/Railway for backend)

## Project Structure

```
cruzhacks/
├── frontend/              # React frontend
│   ├── src/
│   │   ├── components/   # Reusable components
│   │   ├── pages/        # Page components
│   │   ├── services/     # Firebase and auth services
│   │   ├── styles/       # Global styles
│   │   └── utils/        # Utility functions
│   └── package.json
├── backend/              # Node.js backend
│   ├── src/
│   │   └── server.js    # Express server
│   └── package.json
└── README.md
```

## Setup Instructions

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Firebase account

### 1. Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project
3. Enable **Authentication** with Email/Password provider
4. Create a **Firestore Database** in production mode
5. Set up Firestore security rules (see below)
6. Get your Firebase config from Project Settings

#### Firestore Security Rules

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users collection
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId;
    }

    // Matches collection
    match /matches/{matchId} {
      allow read: if request.auth != null &&
        request.auth.uid in resource.data.users;
      allow create: if request.auth != null;
      allow update: if request.auth != null &&
        request.auth.uid in resource.data.users;

      // Messages subcollection
      match /messages/{messageId} {
        allow read: if request.auth != null;
        allow create: if request.auth != null;
      }
    }
  }
}
```

### 2. Frontend Setup

```bash
cd frontend
npm install

# Copy environment file and add your Firebase config
cp .env.example .env
```

Edit `frontend/.env` and add your Firebase credentials:

```env
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
```

Start the frontend development server:

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### 3. Backend Setup (Optional)

The backend is minimal as most functionality runs through Firebase. It's included for future expansion.

```bash
cd backend
npm install

# Copy environment file
cp .env.example .env
```

Start the backend server:

```bash
npm run dev
```

The server will run on `http://localhost:5000`

## Usage Guide

### For Users

1. **Sign Up** - Create an account with email and password
2. **Complete Onboarding** - Set up your profile with:
   - Interests (hobbies, activities you enjoy)
   - Activity types (coffee, walks, sports, etc.)
   - Availability (when you're typically free)
   - Location (city and zip code)
   - Bio (tell others about yourself)

3. **Find Matches** - Browse potential matches sorted by compatibility
4. **Connect** - Click "Connect" to start a match
5. **Chat** - Coordinate your meetup through the messaging interface
6. **Meet Up** - Follow the suggested activity or propose your own
7. **Provide Feedback** - Rate your experience to improve future matches

### Safety Tips

- All suggested activities are in public places
- Meet in well-lit, populated areas
- Tell a friend where you're going
- Trust your instincts - if something feels off, don't proceed
- Use the report/block features if needed

## Database Schema

### Users Collection (`users/{userId}`)

```javascript
{
  name: string,
  email: string,
  interests: string[],
  activityTypes: string[],
  availability: string[],
  city: string,
  zipCode: string,
  bio: string,
  maxDistance: number,
  isActive: boolean,
  onboardingComplete: boolean,
  createdAt: timestamp
}
```

### Matches Collection (`matches/{matchId}`)

```javascript
{
  users: [userId1, userId2],
  status: 'active' | 'blocked' | 'reported',
  createdAt: timestamp,
  suggestedActivity: {
    name: string,
    location: string,
    time: string
  },
  sharedInterests: string[],
  sharedActivities: string[],
  meetupCompleted: boolean,
  meetupRating: number (1-5)
}
```

### Messages Subcollection (`matches/{matchId}/messages/{messageId}`)

```javascript
{
  text: string,
  senderId: string,
  createdAt: timestamp
}
```

## Matching Algorithm

The matching algorithm scores potential matches based on:

- **Shared Interests** (10 points per match)
- **Shared Activity Types** (15 points per match)
- **Overlapping Availability** (5 points per match)
- **Same City** (20 points bonus)

Users are sorted by total match score and displayed in descending order.

## Future Enhancements

- Location-based matching with actual distance calculation
- Email notifications for new matches and messages
- Profile photos and verification
- Activity history and statistics
- Group meetup options
- In-app calendar integration
- AI-powered activity suggestions based on local events
- Mobile app (React Native)

## Contributing

This is an MVP built for CruzHacks. Feel free to fork and extend!

## License

MIT License - feel free to use this project as a template for similar social connection apps.

## Support

For issues or questions, please open a GitHub issue.

---

Built with ❤️ to help people find meaningful connections.