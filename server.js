import http from 'http';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { WebSocketServer } from 'ws';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = process.env.PORT || 3000;

// Simple content-type mapping for static server
const MIME_TYPES = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
};

// Static File HTTP Server
const server = http.createServer((req, res) => {
  // Handle POST /api/save-clipart
  if (req.method === 'POST' && req.url === '/api/save-clipart') {
    let body = '';
    req.on('data', chunk => {
      body += chunk;
    });
    req.on('end', () => {
      try {
        const { iconName, dataUrl } = JSON.parse(body);
        if (!iconName || !dataUrl) {
          res.statusCode = 400;
          res.end('Missing iconName or dataUrl');
          return;
        }
        
        // Ensure assets/clipart folder exists
        const dir = path.join(__dirname, 'assets', 'clipart');
        if (!fs.existsSync(dir)) {
          fs.mkdirSync(dir, { recursive: true });
        }
        
        // Decode base64 PNG
        const base64Data = dataUrl.replace(/^data:image\/png;base64,/, "");
        const filePath = path.join(dir, `${iconName}.png`);
        
        fs.writeFile(filePath, base64Data, 'base64', (err) => {
          if (err) {
            console.error('Error saving clipart:', err);
            res.statusCode = 500;
            res.end('Error saving clipart file');
          } else {
            console.log(`Saved clipart file: ${filePath}`);
            res.statusCode = 200;
            res.setHeader('Content-Type', 'application/json');
            res.end(JSON.stringify({ success: true }));
          }
        });
      } catch (e) {
        res.statusCode = 400;
        res.end('Invalid JSON');
      }
    });
    return;
  }
  
  // Handle GET /api/check-clipart
  if (req.method === 'GET' && req.url === '/api/check-clipart') {
    const dir = path.join(__dirname, 'assets', 'clipart');
    const exists = fs.existsSync(dir);
    let files = [];
    if (exists) {
      files = fs.readdirSync(dir).filter(f => f.endsWith('.png')).map(f => path.basename(f, '.png'));
    }
    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ exists, files }));
    return;
  }

  // Normalize request path
  let filePath = req.url === '/' ? '/index.html' : req.url;
  // Prevent directory traversal
  filePath = path.normalize(filePath).replace(/^(\.\.[\/\\])+/, '');
  const absolutePath = path.join(__dirname, filePath);

  // Check if file exists inside workspace directory
  if (!absolutePath.startsWith(__dirname)) {
    res.statusCode = 403;
    res.end('Forbidden');
    return;
  }

  fs.stat(absolutePath, (err, stats) => {
    if (err || !stats.isFile()) {
      res.statusCode = 404;
      res.setHeader('Content-Type', 'text/plain');
      res.end('404 Not Found');
      return;
    }

    const ext = path.extname(absolutePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    res.statusCode = 200;
    res.setHeader('Content-Type', contentType);

    const stream = fs.createReadStream(absolutePath);
    stream.pipe(res);
  });
});

// Room State Manager
// Structure: { [roomId]: { shapes: Map(id -> shape), users: Map(userId -> userDetails) } }
const rooms = new Map();

// Helper to get or create a room
function getOrCreateRoom(roomId) {
  if (!rooms.has(roomId)) {
    rooms.set(roomId, {
      shapes: new Map(),
      users: new Map()
    });
  }
  return rooms.get(roomId);
}

// Setup WebSocket Server on top of the HTTP Server
const wss = new WebSocketServer({ server });

// Premium cursor color palette
const CURSOR_COLORS = [
  '#ff4757', // Coral Red
  '#2ed573', // Mint Green
  '#1e90ff', // Clear Blue
  '#ffa502', // Orange Gold
  '#9b59b6', // Amethyst Purple
  '#00d2d3', // Turquoise
  '#fd79a8', // Pastel Pink
  '#eccc68', // Mustard Yellow
];

// Helper to pick random elements
const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];
const generateId = () => Math.random().toString(36).substring(2, 9);

wss.on('connection', (ws) => {
  let currentRoomId = null;
  let currentUserId = null;

  ws.on('message', (messageStr) => {
    try {
      const data = JSON.parse(messageStr);
      const { type, payload } = data;

      switch (type) {
        case 'join': {
          const { roomId, username } = payload;
          currentRoomId = roomId || 'default-lobby';
          currentUserId = generateId();

          const room = getOrCreateRoom(currentRoomId);
          const color = pickRandom(CURSOR_COLORS);
          const name = username ? username.trim() : `Canvaser #${Math.floor(1000 + Math.random() * 9000)}`;

          const userDetails = {
            id: currentUserId,
            name,
            color,
            x: 0,
            y: 0
          };

          // Store in room
          room.users.set(currentUserId, { ...userDetails, ws });

          // Send join success to the new user
          ws.send(JSON.stringify({
            type: 'join-success',
            payload: {
              self: userDetails,
              shapes: Array.from(room.shapes.values()),
              users: Array.from(room.users.values()).map(u => ({
                id: u.id,
                name: u.name,
                color: u.color,
                x: u.x,
                y: u.y
              }))
            }
          }));

          // Broadcast to other users in the room
          broadcastToRoom(currentRoomId, currentUserId, {
            type: 'user-joined',
            payload: userDetails
          });

          console.log(`User ${name} (${currentUserId}) joined room ${currentRoomId}`);
          break;
        }

        case 'cursor-move': {
          if (!currentRoomId || !currentUserId) return;
          const { x, y } = payload;
          const room = rooms.get(currentRoomId);
          if (room) {
            const user = room.users.get(currentUserId);
            if (user) {
              user.x = x;
              user.y = y;
            }

            broadcastToRoom(currentRoomId, currentUserId, {
              type: 'cursor-update',
              payload: { id: currentUserId, x, y }
            });
          }
          break;
        }

        case 'shape-add': {
          if (!currentRoomId) return;
          const { shape } = payload;
          const room = rooms.get(currentRoomId);
          if (room && shape && shape.id) {
            room.shapes.set(shape.id, shape);
            broadcastToRoom(currentRoomId, currentUserId, {
              type: 'shape-added',
              payload: { shape }
            });
          }
          break;
        }

        case 'shape-update': {
          if (!currentRoomId) return;
          const { shape } = payload;
          const room = rooms.get(currentRoomId);
          if (room && shape && shape.id) {
            // Merge or overwrite shape
            room.shapes.set(shape.id, shape);
            broadcastToRoom(currentRoomId, currentUserId, {
              type: 'shape-updated',
              payload: { shape }
            });
          }
          break;
        }

        case 'shape-delete': {
          if (!currentRoomId) return;
          const { id } = payload;
          const room = rooms.get(currentRoomId);
          if (room && id) {
            room.shapes.delete(id);
            broadcastToRoom(currentRoomId, currentUserId, {
              type: 'shape-deleted',
              payload: { id }
            });
          }
          break;
        }

        case 'drawing-progress': {
          if (!currentRoomId || !currentUserId) return;
          // Broadcast live draw status of this shape (not stored in server db yet)
          const { shape } = payload;
          broadcastToRoom(currentRoomId, currentUserId, {
            type: 'drawing-progress-update',
            payload: { userId: currentUserId, shape }
          });
          break;
        }

        case 'laser-move': {
          if (!currentRoomId || !currentUserId) return;
          const { x, y, color } = payload;
          broadcastToRoom(currentRoomId, currentUserId, {
            type: 'laser-moved',
            payload: { id: currentUserId, x, y, color }
          });
          break;
        }

        case 'spotlight-move': {
          if (!currentRoomId || !currentUserId) return;
          const { active, x, y } = payload;
          broadcastToRoom(currentRoomId, currentUserId, {
            type: 'spotlight-moved',
            payload: { id: currentUserId, active, x, y }
          });
          break;
        }

        case 'clear-board': {
          if (!currentRoomId) return;
          const room = rooms.get(currentRoomId);
          if (room) {
            room.shapes.clear();
            broadcastToRoom(currentRoomId, currentUserId, {
              type: 'board-cleared',
              payload: {}
            });
          }
          break;
        }

        default:
          console.warn('Unknown message type:', type);
      }
    } catch (err) {
      console.error('Error handling WebSocket message:', err);
    }
  });

  ws.on('close', () => {
    if (currentRoomId && currentUserId) {
      const room = rooms.get(currentRoomId);
      if (room) {
        room.users.delete(currentUserId);
        broadcastToRoom(currentRoomId, null, {
          type: 'user-left',
          payload: { id: currentUserId }
        });

        // Clean up empty room to avoid memory leak
        if (room.users.size === 0) {
          rooms.delete(currentRoomId);
          console.log(`Room ${currentRoomId} is empty. Cleaned up state.`);
        }
      }
      console.log(`User ${currentUserId} disconnected from room ${currentRoomId}`);
    }
  });
});

// Helper to broadcast to all users in a room except the sender
function broadcastToRoom(roomId, senderId, messageObj) {
  const room = rooms.get(roomId);
  if (!room) return;

  const msg = JSON.stringify(messageObj);
  for (const [userId, user] of room.users.entries()) {
    if (userId !== senderId && user.ws.readyState === 1) { // 1 = OPEN
      user.ws.send(msg);
    }
  }
}

// Start Server
server.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`🚀 Collaborative Whiteboard Server Running on port ${PORT}`);
  console.log(`🔗 Local Address: http://localhost:${PORT}`);
  console.log(`==================================================`);
});
