// WebSocket Collaboration Client Coordinator
import { state, updateShapesList, addLocalShape, updateLocalShape, deleteLocalShape, clearLocalShapes } from './state.js';

let socket = null;
let reconnectTimeout = null;
let cursorThrottleTimeout = null;
let pendingCursorUpdate = null;

// UI callbacks to be set by main.js
export const collabCallbacks = {
  onStateChange: () => {},
  onToast: (text, type) => {},
};

// Initialize WebSocket connection
export function connectWebSocket(roomId, username) {
  // Clear any pending reconnections
  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout);
    reconnectTimeout = null;
  }

  // Close existing socket
  if (socket) {
    socket.close();
  }

  state.roomId = roomId || 'lobby';
  state.username = username || state.selfUser.name;
  state.connectionState = 'connecting';
  collabCallbacks.onStateChange();

  // Determine WebSocket URL
  let wsUrl;
  if (window.location.protocol === 'file:') {
    wsUrl = 'ws://localhost:3000';
  } else {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    wsUrl = `${protocol}//${window.location.host}`;
  }

  try {
    socket = new WebSocket(wsUrl);

    socket.onopen = () => {
      state.connectionState = 'connected';
      collabCallbacks.onStateChange();
      collabCallbacks.onToast('Connected to collaboration server', 'success');

      // Join the specified room
      sendMsg('join', {
        roomId: state.roomId,
        username: state.username
      });
    };

    socket.onclose = () => {
      state.connectionState = 'offline';
      state.collaborators.clear();
      collabCallbacks.onStateChange();
      collabCallbacks.onToast('Disconnected. Retrying connection in 5s...', 'warning');

      // Retry connection after 5 seconds
      reconnectTimeout = setTimeout(() => {
        connectWebSocket(state.roomId, state.username);
      }, 5000);
    };

    socket.onerror = (err) => {
      console.error('WebSocket Error:', err);
      socket.close();
    };

    socket.onmessage = (event) => {
      handleInboundMessage(event.data);
    };

  } catch (err) {
    console.error('WebSocket Connection Failed:', err);
    state.connectionState = 'offline';
    collabCallbacks.onStateChange();
  }
}

// Disconnect collaboration
export function disconnectWebSocket() {
  if (reconnectTimeout) {
    clearTimeout(reconnectTimeout);
    reconnectTimeout = null;
  }
  if (socket) {
    // Override onclose so we don't reconnect
    socket.onclose = null;
    socket.close();
    socket = null;
  }
  state.connectionState = 'offline';
  state.collaborators.clear();
  collabCallbacks.onStateChange();
  collabCallbacks.onToast('Disconnected from room', 'info');
}

// Handle Inbound Messages
function handleInboundMessage(dataStr) {
  try {
    const data = JSON.parse(dataStr);
    const { type, payload } = data;

    switch (type) {
      case 'join-success': {
        const { self, shapes, users } = payload;
        
        // Save self details
        state.selfUser = self;
        
        // Populate remote shapes
        updateShapesList(shapes);
        
        // Populate existing collaborators
        state.collaborators.clear();
        for (const u of users) {
          if (u.id !== state.selfUser.id) {
            state.collaborators.set(u.id, {
              ...u,
              targetX: u.x,
              targetY: u.y,
              activeShape: null,
              lastSeen: Date.now()
            });
          }
        }
        
        collabCallbacks.onStateChange();
        state.setDirty();
        break;
      }

      case 'user-joined': {
        const user = payload;
        if (user.id !== state.selfUser.id) {
          state.collaborators.set(user.id, {
            ...user,
            targetX: user.x,
            targetY: user.y,
            activeShape: null,
            lastSeen: Date.now()
          });
          collabCallbacks.onToast(`${user.name} joined the board`, 'info');
          collabCallbacks.onStateChange();
          state.setDirty();
        }
        break;
      }

      case 'user-left': {
        const { id } = payload;
        const user = state.collaborators.get(id);
        if (user) {
          collabCallbacks.onToast(`${user.name} left the board`, 'info');
          state.collaborators.delete(id);
          collabCallbacks.onStateChange();
          state.setDirty();
        }
        break;
      }

      case 'cursor-update': {
        const { id, x, y } = payload;
        const user = state.collaborators.get(id);
        if (user) {
          user.targetX = x;
          user.targetY = y;
          user.lastSeen = Date.now();
          state.setDirty();
        }
        break;
      }

      case 'laser-moved': {
        const { id, x, y, color } = payload;
        if (!state.laserTrails.has(id)) {
          state.laserTrails.set(id, []);
        }
        state.laserTrails.get(id).push({ x, y, color, timestamp: Date.now() });
        state.setDirty();
        break;
      }

      case 'spotlight-moved': {
        const { id, active, x, y } = payload;
        const user = state.collaborators.get(id);
        if (user) {
          user.spotlightActive = active;
          user.x = x;
          user.y = y;
          state.setDirty();
        }
        break;
      }

      case 'shape-added': {
        const { shape } = payload;
        // Clean up temporary remote drawing if it matches this completed shape
        for (const user of state.collaborators.values()) {
          if (user.activeShape && user.activeShape.id === shape.id) {
            user.activeShape = null;
          }
        }
        
        // Add shape to local list (without saving to localstorage if online)
        state.shapes.push(shape);
        state.shapesMap.set(shape.id, shape);
        state.setDirty();
        break;
      }

      case 'shape-updated': {
        const { shape } = payload;
        const index = state.shapes.findIndex(s => s.id === shape.id);
        if (index !== -1) {
          state.shapes[index] = shape;
          state.shapesMap.set(shape.id, shape);
          state.setDirty();
        }
        break;
      }

      case 'shape-deleted': {
        const { id } = payload;
        state.shapes = state.shapes.filter(s => s.id !== id);
        state.shapesMap.delete(id);
        state.selectedIds.delete(id);
        state.setDirty();
        break;
      }

      case 'drawing-progress-update': {
        const { userId, shape } = payload;
        const user = state.collaborators.get(userId);
        if (user) {
          user.activeShape = shape;
          user.lastSeen = Date.now();
          state.setDirty();
        }
        break;
      }

      case 'board-cleared': {
        state.shapes = [];
        state.shapesMap.clear();
        state.selectedIds.clear();
        state.setDirty();
        collabCallbacks.onToast('Board was cleared by another contributor', 'warning');
        break;
      }
    }
  } catch (err) {
    console.error('Error handling WebSocket message:', err);
  }
}

// Low-level socket sender
function sendMsg(type, payload) {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ type, payload }));
  }
}

// Outbound Actions API

// Broadcast cursor updates (throttled to ~30ms)
export function sendCursorMove(x, y) {
  if (state.connectionState !== 'connected') return;

  pendingCursorUpdate = { x, y };

  if (!cursorThrottleTimeout) {
    cursorThrottleTimeout = setTimeout(() => {
      if (pendingCursorUpdate) {
        sendMsg('cursor-move', pendingCursorUpdate);
        pendingCursorUpdate = null;
      }
      cursorThrottleTimeout = null;
    }, 30); // 30ms throttling (33fps cursor sync)
  }
}

export function sendShapeAdd(shape) {
  sendMsg('shape-add', { shape });
}

export function sendShapeUpdate(shape) {
  sendMsg('shape-update', { shape });
}

export function sendShapeDelete(id) {
  sendMsg('shape-delete', { id });
}

export function sendDrawingProgress(shape) {
  sendMsg('drawing-progress', { shape });
}

export function sendClearBoard() {
  sendMsg('clear-board', {});
}

export function sendLaserMove(x, y, color) {
  sendMsg('laser-move', { x, y, color });
}

export function sendSpotlightMove(active, x, y) {
  sendMsg('spotlight-move', { active, x, y });
}
