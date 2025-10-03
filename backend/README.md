# GDG MMMUT Backend API

Backend API for the GDG On Campus MMMUT website built with Node.js and Express.

## 🚀 Setup Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Environment Configuration
1. Copy the example environment file:
   ```bash
   cp .env.example .env
   ```

2. Update the `.env` file with your actual credentials:

#### Required Configuration:
- **MongoDB URI**: Your MongoDB connection string
- **Google OAuth**: Client ID and Secret from Google Cloud Console
- **JWT Secret**: A secure random string for token signing

#### Google OAuth Setup:
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable Google+ API
4. Create OAuth 2.0 credentials
5. Add authorized redirect URIs:
   - `http://localhost:3000/auth/google/callback` (development)
   - `https://your-domain.com/auth/google/callback` (production)

### 3. Database Setup
- Create a MongoDB Atlas account or set up local MongoDB
- Update `MONGODB_URI` in your `.env` file

### 4. Start the Server
```bash
# Development
npm run dev

# Production
npm start
```

## 🔒 Security Notes

- Never commit the `.env` file to git
- Use strong JWT secrets in production
- Enable proper CORS configuration
- Use environment-specific URLs

## 📝 Environment Variables

See `.env.example` for all required environment variables and their descriptions.

## 🔗 API Endpoints

- `GET /api/health` - Health check
- `POST /api/auth/google` - Google OAuth authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/users/profile` - Get user profile
- `POST /api/events/register` - Event registration
- `POST /api/contact` - Contact form submission

## 🚀 Deployment

The backend is configured for deployment on Vercel. See `vercel.json` for configuration.

Make sure to set all environment variables in your deployment platform.