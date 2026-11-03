# Deployment Guide

## Option 1: Vercel (Quick but Limited WebSocket Support)

### Limitations
- WebSocket connections timeout after 10 seconds (Hobby) or 5 minutes (Pro)
- Not ideal for long game sessions
- Better for testing/demos

### Steps
1. Install Vercel CLI:
   ```bash
   npm i -g vercel
   ```

2. Deploy:
   ```bash
   vercel
   ```

3. Set environment variable in Vercel dashboard:
   - Go to your project settings
   - Add `BUZZER_PASSWORD` environment variable
   - Redeploy

## Option 2: Railway (Recommended for WebSockets)

### Why Railway?
- Full WebSocket support
- No timeout issues
- Free tier available
- Better for production

### Steps
1. Create account at [railway.app](https://railway.app)

2. Install Railway CLI:
   ```bash
   npm i -g @railway/cli
   ```

3. Login and deploy:
   ```bash
   railway login
   railway init
   railway up
   ```

4. Set environment variable:
   ```bash
   railway variables set BUZZER_PASSWORD=your-secret-password
   ```

5. Get your deployment URL:
   ```bash
   railway domain
   ```

## Option 3: Render

### Steps
1. Create account at [render.com](https://render.com)
2. Click "New +" → "Web Service"
3. Connect your GitHub repo
4. Settings:
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Environment Variables**: Add `BUZZER_PASSWORD`

## Environment Variables

Set these in your deployment platform:
- `BUZZER_PASSWORD` - Password players need to join (required)
- `PORT` - Auto-set by most platforms

## Post-Deployment

After deployment, share with players:
1. The deployment URL
2. The `BUZZER_PASSWORD` value
3. Instructions:
   - Master player joins with name "master"
   - Other players join with their own names
