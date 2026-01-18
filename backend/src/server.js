import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import admin from 'firebase-admin';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Initialize Firebase Admin (optional - if you need server-side operations)
// Uncomment when you have service account credentials
/*
admin.initializeApp({
  credential: admin.credential.cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  })
});

const db = admin.firestore();
*/

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// Future endpoints can include:
// - POST /api/matches/suggest - Generate AI-powered activity suggestions
// - GET /api/users/:id/matches - Get match recommendations
// - POST /api/report - Handle user reports
// - GET /api/stats - Get app statistics

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
