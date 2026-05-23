// Whiteboard Application State

export const state = {
  // Canvas Viewport Transforms
  zoom: 1.0,
  panX: 0,
  panY: 0,
  isPanning: false,
  startPanX: 0,
  startPanY: 0,

  // Grid settings
  gridMode: 'dots', // 'dots', 'grid', 'isometric', 'ruled', 'none'
  theme: 'light', // 'dark', 'light'

  // Multi-board settings
  boards: [
    { id: 'default', name: 'Board 1', shapes: [] }
  ],
  activeBoardId: 'default',

  get activeBoard() {
    return this.boards.find(b => b.id === this.activeBoardId) || this.boards[0];
  },

  // Drawing Tools and Selections
  currentTool: 'select',
  selectedIds: new Set(), // Set of shape IDs
  isDraggingSelection: false,
  isResizing: false,
  resizeHandle: null, // 'nw', 'ne', 'se', 'sw', 'n', 'e', 's', 'w'
  isRotating: false,
  
  // Style defaults
  activeShapeType: 'rectangle',
  strokeColor: '#000000',
  fillStyle: 'none', // 'none', 'semi', 'solid'
  fillColor: 'transparent',
  strokeWidth: 2,
  strokeStyle: 'solid', // 'solid', 'dashed', 'dotted'
  opacity: 1.0,
  activeIconName: null,
  hoveredSocket: null,
  canvasBgColor: null, // null = use theme default, or a custom hex color
  isFullscreen: false,

  // Active transient drawing state
  activeDrawingShape: null,
  drawPoints: [], // Accumulator for pencil/highlighter points
  
  // Whiteboard Data Database
  shapes: [], // List of all shape objects currently drawn
  shapesMap: new Map(), // O(1) map of shape ID -> shape object
  
  // Collaboration Info
  roomId: 'lobby',
  username: '',
  connectionState: 'offline', // 'offline', 'connecting', 'connected'
  selfUser: {
    id: null,
    name: 'Anonymous Canvaser',
    color: '#ff4757',
  },
  collaborators: new Map(), // userId -> { id, name, color, x, y, targetX, targetY, activeShape, lastSeen }

  // Presenter Tools
  laserTrails: new Map(), // userId -> array of {x, y, timestamp}
  laserColor: '#ff4757',
  spotlightActive: false,
  spotlightPos: null, // {x, y} in screen coords
  
  // Selection box tracking
  selectionBox: null, // { minX, minY, maxX, maxY }
  dragStartOffset: { x: 0, y: 0 },
  resizeStartBounds: null,
  rotateStartAngle: 0,
  rotateCenter: null,

  // History Stacks
  undoStack: [],
  redoStack: [],
  maxHistory: 50,

  // Clipboard for copy-paste
  clipboard: null, // List of copied shape objects

  // Dirty flag to control requestAnimationFrame repaints
  isDirty: true,

  // Mark canvas as dirty to trigger redraw
  setDirty() {
    this.isDirty = true;
  }
};

// State Mutators / Helper Functions

// Synchronize maps and arrays
export function updateShapesList(newShapesList) {
  state.shapes = [...newShapesList];
  state.shapesMap.clear();
  for (const s of state.shapes) {
    state.shapesMap.set(s.id, s);
  }
  // Sync back to active board
  const board = state.activeBoard;
  if (board) {
    board.shapes = state.shapes;
  }
  state.setDirty();
}

export function addLocalShape(shape) {
  state.shapes.push(shape);
  state.shapesMap.set(shape.id, shape);
  const board = state.activeBoard;
  if (board) {
    board.shapes = state.shapes;
  }
  state.setDirty();
  saveToLocalStorage();
}

export function updateLocalShape(shape) {
  const index = state.shapes.findIndex(s => s.id === shape.id);
  if (index !== -1) {
    state.shapes[index] = shape;
    state.shapesMap.set(shape.id, shape);
    const board = state.activeBoard;
    if (board) {
      board.shapes = state.shapes;
    }
    state.setDirty();
    saveToLocalStorage();
  }
}

export function deleteLocalShape(id) {
  const shapesToDelete = [id];
  for (const s of state.shapes) {
    if (s.type === 'connector' && (s.fromShapeId === id || s.toShapeId === id)) {
      shapesToDelete.push(s.id);
    }
  }

  state.shapes = state.shapes.filter(s => !shapesToDelete.includes(s.id));
  for (const deletedId of shapesToDelete) {
    state.shapesMap.delete(deletedId);
    state.selectedIds.delete(deletedId);
  }

  const board = state.activeBoard;
  if (board) {
    board.shapes = state.shapes;
  }
  state.setDirty();
  saveToLocalStorage();

  return shapesToDelete;
}

export function clearLocalShapes() {
  state.shapes = [];
  state.shapesMap.clear();
  state.selectedIds.clear();
  const board = state.activeBoard;
  if (board) {
    board.shapes = [];
  }
  state.setDirty();
  saveToLocalStorage();
}

// Multi-board operations
export function switchBoard(id) {
  const board = state.boards.find(b => b.id === id);
  if (!board) return;
  state.activeBoardId = id;
  state.selectedIds.clear();
  updateShapesList(board.shapes || []);
  state.setDirty();
  saveToLocalStorage();
}

export function createBoard(name) {
  const newId = 'board_' + Math.random().toString(36).substring(2, 9);
  const newBoard = {
    id: newId,
    name: name || `Board ${state.boards.length + 1}`,
    shapes: []
  };
  state.boards.push(newBoard);
  switchBoard(newId);
  return newId;
}

export function deleteBoard(id) {
  if (state.boards.length <= 1) return; // Keep at least one
  const index = state.boards.findIndex(b => b.id === id);
  if (index === -1) return;
  state.boards = state.boards.filter(b => b.id !== id);
  if (state.activeBoardId === id) {
    const nextActiveIndex = Math.max(0, index - 1);
    switchBoard(state.boards[nextActiveIndex].id);
  } else {
    saveToLocalStorage();
  }
}

export function renameBoard(id, newName) {
  const board = state.boards.find(b => b.id === id);
  if (board && newName.trim()) {
    board.name = newName.trim();
    saveToLocalStorage();
    state.setDirty();
  }
}

// Local Storage Persistence (for offline work)
export function saveToLocalStorage() {
  if (state.connectionState === 'offline') {
    try {
      localStorage.setItem('fluidboard_local_boards', JSON.stringify(state.boards));
      localStorage.setItem('fluidboard_local_active_board_id', state.activeBoardId);
    } catch (e) {
      console.error('Failed to save state to localStorage:', e);
    }
  }
}

export function loadFromLocalStorage() {
  try {
    const boardsData = localStorage.getItem('fluidboard_local_boards');
    const activeBoardId = localStorage.getItem('fluidboard_local_active_board_id');
    
    if (boardsData) {
      state.boards = JSON.parse(boardsData);
      if (activeBoardId) {
        state.activeBoardId = activeBoardId;
      } else {
        state.activeBoardId = state.boards[0]?.id || 'default';
      }
      const activeBoard = state.activeBoard;
      updateShapesList(activeBoard ? activeBoard.shapes || [] : []);
      return true;
    }
    
    // Fallback/Backward compatibility check
    const oldShapesData = localStorage.getItem('fluidboard_local_shapes');
    if (oldShapesData) {
      const parsedShapes = JSON.parse(oldShapesData);
      state.boards = [
        { id: 'default', name: 'Board 1', shapes: parsedShapes }
      ];
      state.activeBoardId = 'default';
      updateShapesList(parsedShapes);
      return true;
    }
  } catch (e) {
    console.error('Failed to load state from localStorage:', e);
  }
  return false;
}
