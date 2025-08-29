const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const crypto = require('crypto');

const app = express();

// Serve static files with correct content-type
app.use(express.static(path.join(__dirname), {
    setHeaders: (res, filePath) => {
        if (filePath.endsWith('.js')) {
            res.setHeader('Content-Type', 'application/javascript; charset=UTF-8');
        }
    }
}));

const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Generate a secure, random password if one isn't set
const PASSWORD = process.env.BUZZER_PASSWORD || crypto.randomBytes(16).toString('hex');
console.log(`Room password is: ${PASSWORD}`);

let buzzerWinner = null;
const clients = new Map();

function broadcast(data) {
    const message = JSON.stringify(data);
    for (const client of clients.keys()) {
        if (client.readyState === WebSocket.OPEN) {
            client.send(message);
        }
    }
}

function broadcastPlayerUpdates() {
    const players = Array.from(clients.values()).map(c => ({ id: c.id, name: c.name, emoji: c.emoji, score: c.score }));
    broadcast({ type: 'players_update', players });
}

app.get('/', (req, res) => {
    // The main entry point will be the HTML file
    res.sendFile(path.join(__dirname, 'index.html'));
});

wss.on('connection', (ws, req) => {
    const url = new URL(req.url, `http://${req.headers.host}`);
    const password = url.searchParams.get('password');

    if (password !== PASSWORD) {
        ws.close(1008, 'Invalid password');
        return;
    }

    console.log('Client connected');

    ws.on('message', (message) => {
        try {
            const parsedMessage = JSON.parse(message);

            if (parsedMessage.type === 'join') {
                const clientId = uuidv4();
                clients.set(ws, {
                    id: clientId,
                    name: parsedMessage.name,
                    emoji: parsedMessage.emoji,
                    score: 0
                });
                console.log(`Player ${parsedMessage.name} ${parsedMessage.emoji} joined.`);
                if (buzzerWinner) {
                    ws.send(JSON.stringify({ type: 'winner', winner: buzzerWinner }));
                }
                broadcastPlayerUpdates();
            }

            if (parsedMessage.type === 'buzz' && !buzzerWinner) {
                const player = clients.get(ws);
                if (player) {
                    buzzerWinner = player;
                    console.log(`${player.name} ${player.emoji} hit the buzzer!`);
                    broadcast({ type: 'winner', winner: buzzerWinner });
                }
            }

            if (parsedMessage.type === 'reset') {
                console.log('Buzzer reset');
                buzzerWinner = null;
                broadcast({ type: 'reset' });
            }

            if (parsedMessage.type === 'award_points') {
                const { playerId, points } = parsedMessage;
                for (const clientData of clients.values()) {
                    if (clientData.id === playerId) {
                        clientData.score += points;
                        break;
                    }
                }
                broadcastPlayerUpdates();
            }

            if (parsedMessage.type === 'edit_score') {
                const sender = clients.get(ws);
                if (sender && sender.name.toLowerCase() === 'master') {
                    const { playerId, newScore } = parsedMessage;
                    for (const clientData of clients.values()) {
                        if (clientData.id === playerId) {
                            clientData.score = newScore;
                            break;
                        }
                    }
                    broadcastPlayerUpdates();
                }
            }

            if (parsedMessage.type === 'play_sound') {
                broadcast({ type: 'play_sound', sound: parsedMessage.sound });
            }
        } catch (e) {
            console.error('Failed to parse message or process data:', e);
        }
    });

    ws.on('close', () => {
        const player = clients.get(ws);
        if (player) {
            console.log(`Player ${player.name} ${player.emoji} disconnected`);
        } else {
            console.log('Client disconnected');
        }
        clients.delete(ws);
        if (buzzerWinner && buzzerWinner.id === (player ? player.id : null)) {
            buzzerWinner = null;
        }
        broadcastPlayerUpdates();
    });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
    console.log(`Server is listening on port ${PORT}`);
});