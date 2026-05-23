// Transaction-based Undo/Redo History Manager
import { state, updateShapesList } from './state.js';
import { sendShapeAdd, sendShapeUpdate, sendShapeDelete } from './collab.js';

// Deep clone shapes array
function cloneShapes(shapes) {
  return JSON.parse(JSON.stringify(shapes));
}

// Push current state to undo stack
export function pushHistory() {
  // Clear redo stack on new action
  state.redoStack = [];
  
  // Clone current shapes
  const snapshot = cloneShapes(state.shapes);
  state.undoStack.push(snapshot);
  
  if (state.undoStack.length > state.maxHistory) {
    state.undoStack.shift();
  }
}

// Perform Undo
export function undo() {
  if (state.undoStack.length === 0) return;
  
  // Capture current state to push to redo stack
  const currentSnapshot = cloneShapes(state.shapes);
  state.redoStack.push(currentSnapshot);
  
  // Pop previous state
  const targetSnapshot = state.undoStack.pop();
  
  // Sync changes
  applyHistoryState(targetSnapshot);
}

// Perform Redo
export function redo() {
  if (state.redoStack.length === 0) return;
  
  // Capture current state to push to undo stack
  const currentSnapshot = cloneShapes(state.shapes);
  state.undoStack.push(currentSnapshot);
  
  // Pop next state
  const targetSnapshot = state.redoStack.pop();
  
  // Sync changes
  applyHistoryState(targetSnapshot);
}

// Apply history target state and broadcast deltas if online
function applyHistoryState(targetShapes) {
  const currentShapes = state.shapes;
  
  // Create maps for quick lookup
  const currentMap = new Map(currentShapes.map(s => [s.id, s]));
  const targetMap = new Map(targetShapes.map(s => [s.id, s]));
  
  // 1. Detect deleted shapes (exist in current but not in target)
  const deletedIds = [];
  for (const s of currentShapes) {
    if (!targetMap.has(s.id)) {
      deletedIds.push(s.id);
    }
  }
  
  // 2. Detect added shapes (exist in target but not in current)
  const addedShapes = [];
  for (const s of targetShapes) {
    if (!currentMap.has(s.id)) {
      addedShapes.push(s);
    }
  }
  
  // 3. Detect modified shapes (exist in both but properties differ)
  const updatedShapes = [];
  for (const targetShape of targetShapes) {
    const currentShape = currentMap.get(targetShape.id);
    if (currentShape) {
      // Simple structural comparison
      if (JSON.stringify(currentShape) !== JSON.stringify(targetShape)) {
        updatedShapes.push(targetShape);
      }
    }
  }
  
  // Apply locally
  updateShapesList(targetShapes);
  
  // Sync with collaboration server if online
  if (state.connectionState === 'connected') {
    // Delete shapes
    for (const id of deletedIds) {
      sendShapeDelete(id);
    }
    // Add shapes
    for (const shape of addedShapes) {
      sendShapeAdd(shape);
    }
    // Update shapes
    for (const shape of updatedShapes) {
      sendShapeUpdate(shape);
    }
  }
}
