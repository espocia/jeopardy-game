# Buzzer Bonanza - Jeopardy Game

A real-time multiplayer Jeopardy-style buzzer game with WebSocket support.

## Features
- Real-time buzzer system
- Master/Host view with game board
- Player-only buzzer view
- Score tracking
- Audio effects
- Confetti animations

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```

2. Run the server:
   ```bash
   npm run dev
   ```

3. Open http://localhost:3000

4. The server will display a password in the console - use this to join the game

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment instructions.

## How to Play

1. **Master/Host**: Join with the name "master" to control the game board
2. **Players**: Join with any other name to get a buzzer
3. Click on clues to display them to all players
4. First player to buzz gets recognition
5. Master awards points after each question

## Environment Variables

- `BUZZER_PASSWORD` - Password for joining the game (auto-generated if not set)
- `PORT` - Server port (default: 3000)
