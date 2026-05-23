// Whiteboard Orchestrator and Input Handler
import { state, updateShapesList, addLocalShape, updateLocalShape, deleteLocalShape, clearLocalShapes, loadFromLocalStorage, saveToLocalStorage, switchBoard, renameBoard, createBoard, deleteBoard } from './state.js';
import { connectWebSocket, disconnectWebSocket, collabCallbacks, sendCursorMove, sendShapeAdd, sendShapeUpdate, sendShapeDelete, sendDrawingProgress, sendClearBoard, sendLaserMove, sendSpotlightMove } from './collab.js';
import { createShape, getShapeBounds, isPointInShape, hitTestHandles, getShapeCenter, getShapeVertices, ICON_PATHS, findNearestSocket, getSocketPosition } from './shapes.js';
import { startAnimationLoop, stopAnimationLoop } from './renderer.js';
import { pushHistory, undo, redo } from './history.js';

// DOM Elements
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const toolbar = document.getElementById('toolbar');
const propertiesPanel = document.getElementById('propertiesPanel');
const selectionActions = document.getElementById('selectionActions');
const connIndicator = document.getElementById('connIndicator');
const connText = document.getElementById('connText');
const roomDetails = document.getElementById('roomDetails');
const roomIdDisplay = document.getElementById('roomIdDisplay');
const btnCopyInvite = document.getElementById('btnCopyInvite');
const btnShowCollabModal = document.getElementById('btnShowCollabModal');
const collabModal = document.getElementById('collabModal');
const btnCloseCollabModal = document.getElementById('btnCloseCollabModal');
const btnJoinRoom = document.getElementById('btnJoinRoom');
const btnLeaveCollab = document.getElementById('btnLeaveCollab');
const usernameInput = document.getElementById('usernameInput');
const roomInput = document.getElementById('roomInput');
const btnGenerateRoomId = document.getElementById('btnGenerateRoomId');
const zoomVal = document.getElementById('zoomVal');
const btnZoomIn = document.getElementById('btnZoomIn');
const btnZoomOut = document.getElementById('btnZoomOut');
const btnResetZoom = document.getElementById('btnResetZoom');
const btnUndo = document.getElementById('btnUndo');
const btnRedo = document.getElementById('btnRedo');
const btnGridToggle = document.getElementById('btnGridToggle');
const btnThemeToggle = document.getElementById('btnThemeToggle');
const btnExportMenu = document.getElementById('btnExportMenu');
const exportDropdown = document.getElementById('exportDropdown');
const btnExportPNG = document.getElementById('btnExportPNG');
const btnExportSVG = document.getElementById('btnExportSVG');
const btnSaveJSON = document.getElementById('btnSaveJSON');
const btnLoadJSON = document.getElementById('btnLoadJSON');
const btnClearBoard = document.getElementById('btnClearBoard');
const btnShowHelp = document.getElementById('btnShowHelp');
const helpModal = document.getElementById('helpModal');
const btnCloseHelpModal = document.getElementById('btnCloseHelpModal');
const imageInput = document.getElementById('imageInput');
const btnUploadImage = document.getElementById('btnUploadImage');
const toastContainer = document.getElementById('toastContainer');
const strokePalette = document.getElementById('strokePalette');
const fillPalette = document.getElementById('fillPalette');
const strokeCustomColor = document.getElementById('strokeCustomColor');
const fillCustomColor = document.getElementById('fillCustomColor');
const opacitySlider = document.getElementById('opacitySlider');
const opacityValueDisplay = document.getElementById('opacityValueDisplay');
const clipartColorPalette = document.getElementById('clipartColorPalette');
const clipartCustomColor = document.getElementById('clipartCustomColor');
const btnToggleClipart = document.getElementById('btnToggleClipart');

// Mouse drag state track
let startPointerPos = { x: 0, y: 0 };
let currentPointerPos = { x: 0, y: 0 };
let initialShapePositions = new Map(); // shapeId -> {x, y, points, width, height}
let activeInlineEditor = null;

// Multi-touch tracking
const activePointers = new Map();
let prevPinchDist = null;
let prevPinchMid = null;
let canvasMidBefore = null;
let wasPinching = false;

// Clipart icons list & labels
const webdevIcons = ['vs_code', 'cursor_editor', 'antigravity', 'codex', 'localhost', 'terminal', 'wordpress', 'custom_website', 'git_logo', 'git_branch', 'hostinger', 'vercel', 'domain', 'dns', 'database'];
const creativeIcons = ['photography', 'comfyui', 'photoshop', 'illustrator', 'premiere', 'after_effects', 'canva'];
const iconLabels = {
  vs_code: 'VS Code',
  cursor_editor: 'Cursor Editor',
  antigravity: 'Antigravity',
  codex: 'Codex',
  localhost: 'Localhost',
  terminal: 'Terminal',
  wordpress: 'WordPress',
  custom_website: 'Custom Website',
  git_logo: 'Git Logo',
  git_branch: 'Git Branch',
  hostinger: 'Hostinger',
  vercel: 'Vercel',
  domain: 'Domain',
  dns: 'DNS Route',
  database: 'Database',
  photography: 'Photography',
  comfyui: 'ComfyUI',
  photoshop: 'Photoshop',
  illustrator: 'Illustrator',
  premiere: 'Premiere Pro',
  after_effects: 'After Effects',
  canva: 'Canva'
};

// Initialize Application
function init() {
  // Load from local storage if available
  const loaded = loadFromLocalStorage();
  if (loaded) {
    showToast('Restored last workspace state', 'success');
  }

  // Set up resize handler
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  // Set up UI Event Listeners
  setupUIEvents();

  // Set up Pointer Input Event Listeners
  setupPointerEvents();

  // Set up Keyboard Shortcuts
  setupKeyboardEvents();

  // Check URL query params for collaboration room auto-join
  checkUrlParams();

  // Register collab callbacks
  collabCallbacks.onStateChange = () => {
    updateCollabUI();
    renderBoardTabs();
  };
  collabCallbacks.onToast = showToast;

  // Render board tabs and grid
  renderBoardTabs();
  updateGridDropdownUI();

  // Start requestAnimationFrame redraw loop
  startAnimationLoop(canvas, ctx);

  // Show shortcut dialog on first launch hint
  if (!localStorage.getItem('fluidboard_visited')) {
    setTimeout(() => {
      helpModal.classList.add('active');
      localStorage.setItem('fluidboard_visited', 'true');
    }, 1500);
  }

  // Initialize Clipart sidebar panel
  initClipartPanel();

  // Asynchronously generate and pack/save PNG clipart icons on the server
  generateAndSavePNGClipart();

  // Initialize mobile properties panel toggle
  const propertiesPanel = document.getElementById('propertiesPanel');
  const btnCloseProperties = document.getElementById('btnCloseProperties');
  const btnOpenProperties = document.getElementById('btnOpenProperties');

  if (window.innerWidth <= 1400 && propertiesPanel && btnOpenProperties) {
    propertiesPanel.classList.add('collapsed');
    btnOpenProperties.classList.add('visible');
  }

  if (btnCloseProperties && propertiesPanel && btnOpenProperties) {
    btnCloseProperties.addEventListener('click', () => {
      propertiesPanel.classList.add('collapsed');
      btnOpenProperties.classList.add('visible');
    });
  }

  if (btnOpenProperties && propertiesPanel) {
    btnOpenProperties.addEventListener('click', () => {
      propertiesPanel.classList.remove('collapsed');
      btnOpenProperties.classList.remove('visible');
    });
  }

  // Mobile settings options toggle
  const btnMobileMore = document.getElementById('btnMobileMore');
  const canvasOptionsGroup = document.querySelector('.canvas-options-group');

  if (btnMobileMore && canvasOptionsGroup) {
    btnMobileMore.addEventListener('click', (e) => {
      e.stopPropagation();
      canvasOptionsGroup.classList.toggle('active');
    });

    // Close settings options and collapse sidebars when clicking/tapping outside
    document.addEventListener('pointerdown', (e) => {
      // 1. Settings option popover
      if (!canvasOptionsGroup.contains(e.target) && e.target !== btnMobileMore && !btnMobileMore.contains(e.target)) {
        canvasOptionsGroup.classList.remove('active');
      }

      // 2. Collapse panels on mobile/tablet (<= 1400px)
      if (window.innerWidth <= 1400) {
        const clipartPanel = document.getElementById('clipartPanel');
        const btnToggleClipart = document.getElementById('btnToggleClipart');

        // Check if click is on elements that should not trigger sidebar collapse
        const isToolbar = e.target.closest('.main-toolbar') || e.target.closest('#toolbar');
        const isHeader = e.target.closest('.main-header');
        const isCanvasControls = e.target.closest('.canvas-controls-container');
        const isModal = e.target.closest('.modal-overlay') || e.target.closest('.modal-card');
        const isPopover = e.target.closest('.shape-picker-popover') || e.target.closest('.dropdown-menu');

        if (!isToolbar && !isHeader && !isCanvasControls && !isModal && !isPopover) {
          // Close properties panel if active and click is outside AND no shapes are selected
          if (propertiesPanel && !propertiesPanel.classList.contains('collapsed')) {
            if (!propertiesPanel.contains(e.target) && (!btnOpenProperties || !btnOpenProperties.contains(e.target))) {
              if (state.selectedIds.size === 0) {
                propertiesPanel.classList.add('collapsed');
                if (btnOpenProperties) btnOpenProperties.classList.add('visible');
              }
            }
          }
          // Close clipart panel if active and click is outside
          if (clipartPanel && clipartPanel.classList.contains('active')) {
            if (!clipartPanel.contains(e.target) && (!btnToggleClipart || !btnToggleClipart.contains(e.target))) {
              if (e.target !== canvas && state.currentTool !== 'clipart') {
                selectTool('select');
              }
            }
          }
        }
      }
    });
  }

  // Desktop horizontal wheel scroll for board tabs
  const boardTabs = document.getElementById('boardTabs');
  if (boardTabs) {
    boardTabs.addEventListener('wheel', (e) => {
      if (e.deltaY !== 0) {
        boardTabs.scrollLeft += e.deltaY;
        e.preventDefault();
      }
    }, { passive: false });
  }

  // Set default stroke color active swatches
  updateStrokeColor(state.strokeColor);

  // Initialize board tabs scroll pagination
  initBoardTabsPaging();
}

// Initialize Clipart Panel
function initClipartPanel() {
  const gridWebDev = document.getElementById('grid-webdev');
  const gridCreative = document.getElementById('grid-creative');
  if (!gridWebDev || !gridCreative) return;

  gridWebDev.innerHTML = '';
  gridCreative.innerHTML = '';

  const createClipartItem = (iconName) => {
    const label = iconLabels[iconName] || iconName;
    
    const item = document.createElement('div');
    item.className = 'clipart-item';
    item.dataset.icon = iconName;
    item.title = label;
    
    item.innerHTML = `
      <img src="assets/clipart/${iconName}.png" alt="${label}" class="clipart-preview-img" width="36" height="36" onerror="this.style.display='none'; this.nextElementSibling.style.display='block';" />
      <svg class="clipart-fallback-svg" viewBox="0 0 24 24" width="36" height="36" stroke="currentColor" stroke-width="2" fill="none" style="display:none;">
        <path d="${ICON_PATHS[iconName] || ''}"></path>
      </svg>
      <span>${label}</span>
    `;

    item.addEventListener('click', () => {
      document.querySelectorAll('.clipart-item').forEach(el => el.classList.remove('active'));
      item.classList.add('active');
      state.activeIconName = iconName;

      // Instantiate the icon at center of screen
      const centerPos = screenToCanvas(window.innerWidth / 2, window.innerHeight / 2);
      
      pushHistory();
      const iconShape = createShape('icon', centerPos.x - 40, centerPos.y - 40, {
        width: 80,
        height: 80,
        iconName: iconName,
        imgSrc: `assets/clipart/${iconName}.png`,
        strokeColor: 'transparent',
        fillColor: 'transparent',
        fillStyle: 'none',
        strokeWidth: 0,
        strokeStyle: 'solid',
        opacity: state.opacity || 1
      });

      addLocalShape(iconShape);
      if (state.connectionState === 'connected') {
        sendShapeAdd(iconShape);
      }

      // Close clipart panel & select the new icon shape
      selectTool('select');
      state.selectedIds.add(iconShape.id);
      
      // Update sidebar properties so they match the newly selected shape
      updateSidebarProperties();

      // Show/Expand properties panel (especially on mobile/tablet <= 992px)
      const propertiesPanel = document.getElementById('propertiesPanel');
      if (propertiesPanel) {
        propertiesPanel.classList.remove('collapsed');
        const btnOpenProperties = document.getElementById('btnOpenProperties');
        if (btnOpenProperties) {
          btnOpenProperties.classList.remove('visible');
        }
      }
      
      state.setDirty();
    });

    return item;
  };

  webdevIcons.forEach(icon => {
    gridWebDev.appendChild(createClipartItem(icon));
  });

  creativeIcons.forEach(icon => {
    gridCreative.appendChild(createClipartItem(icon));
  });

  // Tab switching events
  const tabBtns = document.querySelectorAll('.clipart-tabs .tab-btn');
  const grids = document.querySelectorAll('.clipart-grid');
  tabBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      tabBtns.forEach(b => b.classList.remove('active'));
      grids.forEach(g => g.classList.remove('active'));
      btn.classList.add('active');
      const targetGrid = document.getElementById(`grid-${btn.dataset.tab}`);
      if (targetGrid) targetGrid.classList.add('active');
    });
  });

  // Close panel button
  const btnClose = document.getElementById('btnCloseClipart');
  if (btnClose) {
    btnClose.addEventListener('click', () => {
      selectTool('select');
    });
  }
}

// Render Board Tabs dynamically
function renderBoardTabs() {
  const boardTabs = document.getElementById('boardTabs');
  if (!boardTabs) return;
  boardTabs.innerHTML = '';
  
  state.boards.forEach(b => {
    const tab = document.createElement('div');
    tab.className = `board-tab${b.id === state.activeBoardId ? ' active' : ''}`;
    tab.dataset.id = b.id;
    
    const input = document.createElement('input');
    input.className = 'board-tab-name';
    input.value = b.name;
    input.title = 'Double click to rename';
    input.readOnly = true;
    
    // Handle double click to edit
    input.addEventListener('dblclick', (e) => {
      e.stopPropagation();
      input.readOnly = false;
      input.focus();
      input.select();
    });
    
    // Handle Enter key or blur to save
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        input.blur();
      }
    });
    
    input.addEventListener('blur', () => {
      input.readOnly = true;
      const newName = input.value.trim();
      if (newName && newName !== b.name) {
        renameBoard(b.id, newName);
        renderBoardTabs();
      } else {
        input.value = b.name;
      }
    });
    
    // Handle click to switch board
    tab.addEventListener('click', (e) => {
      // Switch only if not clicking close button or editing input
      if (!e.target.classList.contains('board-tab-close') && input.readOnly) {
        switchBoard(b.id);
        renderBoardTabs();
      }
    });
    
    tab.appendChild(input);
    
    // Close button
    if (state.boards.length > 1) {
      const closeBtn = document.createElement('button');
      closeBtn.className = 'board-tab-close';
      closeBtn.innerHTML = '&times;';
      closeBtn.title = 'Delete Board';
      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        if (confirm(`Are you sure you want to delete board "${b.name}"?`)) {
          deleteBoard(b.id);
          renderBoardTabs();
        }
      });
      tab.appendChild(closeBtn);
    }
    
    boardTabs.appendChild(tab);
  });
}

// Setup Paging/Scroll Buttons for Board Tabs
function initBoardTabsPaging() {
  const boardTabs = document.getElementById('boardTabs');
  const btnLeft = document.getElementById('btnScrollTabsLeft');
  const btnRight = document.getElementById('btnScrollTabsRight');
  
  if (!boardTabs || !btnLeft || !btnRight) return;
  
  // Update scroll buttons visibility
  function updateScrollButtons() {
    // If boardTabs has scrollable content
    const isScrollable = boardTabs.scrollWidth > boardTabs.clientWidth;
    
    if (!isScrollable) {
      btnLeft.style.display = 'none';
      btnRight.style.display = 'none';
      return;
    }
    
    // Show left button if we scrolled right from start
    if (boardTabs.scrollLeft > 2) {
      btnLeft.style.display = 'flex';
    } else {
      btnLeft.style.display = 'none';
    }
    
    // Show right button if there is more content to scroll to the right
    const maxScrollLeft = boardTabs.scrollWidth - boardTabs.clientWidth;
    if (maxScrollLeft - boardTabs.scrollLeft > 2) {
      btnRight.style.display = 'flex';
    } else {
      btnRight.style.display = 'none';
    }
  }
  
  // Scroll event
  boardTabs.addEventListener('scroll', updateScrollButtons);
  
  // Left button click
  btnLeft.addEventListener('click', () => {
    boardTabs.scrollBy({ left: -180, behavior: 'smooth' });
  });
  
  // Right button click
  btnRight.addEventListener('click', () => {
    boardTabs.scrollBy({ left: 180, behavior: 'smooth' });
  });
  
  // Observe DOM changes in boardTabs to auto-update visibility when tabs are added or removed
  const observer = new MutationObserver(updateScrollButtons);
  observer.observe(boardTabs, { childList: true, subtree: true });
  
  // Resize event
  window.addEventListener('resize', updateScrollButtons);
  
  // Initial call
  setTimeout(updateScrollButtons, 100);
}

// Update floating context menu position and state
function updateSelectionMenu() {
  const contextMenu = document.getElementById('contextMenu');
  if (!contextMenu) return;

  if (state.selectedIds.size === 0) {
    contextMenu.classList.remove('active');
    contextMenu.style.display = 'none';
    selectionActions.style.display = 'none';
    return;
  }

  selectionActions.style.display = 'block';

  // Calculate union bounding box of selected shapes
  let minX = Infinity, minY = Infinity;
  let maxX = -Infinity, maxY = -Infinity;

  for (const id of state.selectedIds) {
    const shape = state.shapesMap.get(id);
    if (shape) {
      const bounds = getShapeBounds(shape);
      minX = Math.min(minX, bounds.minX);
      minY = Math.min(minY, bounds.minY);
      maxX = Math.max(maxX, bounds.maxX);
      maxY = Math.max(maxY, bounds.maxY);
    }
  }

  if (minX === Infinity) {
    contextMenu.classList.remove('active');
    contextMenu.style.display = 'none';
    return;
  }

  // Add padding
  const padding = 6 / state.zoom;
  minX -= padding;
  minY -= padding;
  maxX += padding;
  maxY += padding;

  // Convert to screen coordinates
  const screenMin = canvasToScreen(minX, minY);
  const screenMax = canvasToScreen(maxX, maxY);

  // Position context menu
  contextMenu.style.display = 'flex';
  
  // Force browser layout reflow
  contextMenu.getBoundingClientRect();
  
  const menuWidth = contextMenu.offsetWidth || 230;
  const menuHeight = contextMenu.offsetHeight || 38;
  
  let left = screenMin.x + (screenMax.x - screenMin.x) / 2 - menuWidth / 2;
  let top = screenMin.y - menuHeight - 12;
  
  // If menu would clip at the top of the viewport, place it below the selection bounding box instead
  if (top < 10) {
    top = screenMax.y + 12;
  }

  // Constrain to viewport dimensions with a 16px safety margin
  left = Math.max(16, Math.min(window.innerWidth - menuWidth - 16, left));
  top = Math.max(16, Math.min(window.innerHeight - menuHeight - 16, top));

  contextMenu.style.left = `${left}px`;
  contextMenu.style.top = `${top}px`;
  contextMenu.classList.add('active');

  // Show/hide typography row based on selected shape types
  const typographyRow = document.getElementById('ctxTypographyRow');
  if (typographyRow) {
    let hasTextOrSticky = false;
    for (const id of state.selectedIds) {
      const shape = state.shapesMap.get(id);
      if (shape && (shape.type === 'text' || shape.type === 'sticky')) {
        hasTextOrSticky = true;
        // Sync font size display
        const fontSizeVal = document.getElementById('ctxFontSizeVal');
        if (fontSizeVal) fontSizeVal.textContent = shape.fontSize || 16;
        break;
      }
    }
    typographyRow.style.display = hasTextOrSticky ? 'flex' : 'none';
  }

  // Sync opacity slider with selected shape
  const ctxOpacity = document.getElementById('ctxOpacity');
  if (ctxOpacity && state.selectedIds.size > 0) {
    const firstId = [...state.selectedIds][0];
    const firstShape = state.shapesMap.get(firstId);
    if (firstShape) {
      ctxOpacity.value = Math.round((firstShape.opacity || 1) * 100);
    }
  }
}

// Update active state on Grid Mode selection menu
function updateGridDropdownUI() {
  const gridDropdown = document.getElementById('gridDropdown');
  if (!gridDropdown) return;
  const gridItems = gridDropdown.querySelectorAll('.dropdown-item');
  gridItems.forEach(item => {
    if (item.getAttribute('data-grid') === state.gridMode) {
      item.classList.add('active');
    } else {
      item.classList.remove('active');
    }
  });
}

// Sharp High-DPI canvas scaling
function resizeCanvas() {
  const dpr = window.devicePixelRatio || 1;
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  ctx.scale(dpr, dpr);
  state.setDirty();
}

// Convert screen coordinates client(x,y) to virtual board coordinates
function screenToCanvas(clientX, clientY) {
  return {
    x: (clientX - state.panX) / state.zoom,
    y: (clientY - state.panY) / state.zoom
  };
}

// Convert virtual board coordinates to screen client(x,y) coordinates
function canvasToScreen(canvasX, canvasY) {
  return {
    x: canvasX * state.zoom + state.panX,
    y: canvasY * state.zoom + state.panY
  };
}

// Check URL search parameters
function checkUrlParams() {
  const params = new URLSearchParams(window.location.search);
  const roomId = params.get('room');
  if (roomId) {
    roomInput.value = roomId;
    collabModal.classList.add('active');
  }
}

// Toast Notifications
function showToast(text, type = 'info') {
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerText = text;
  
  toastContainer.appendChild(toast);
  
  // Auto remove after animation completes
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

// Setup Keyboard Events
function setupKeyboardEvents() {
  window.addEventListener('keydown', (e) => {
    // Skip if typing in textarea or inputs
    if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
      return;
    }

    const key = e.key.toLowerCase();
    
    // Tools (only when Ctrl/Cmd is not pressed)
    if (!e.ctrlKey && !e.metaKey) {
      if (e.key === 'v' || e.key === '1') selectTool('select');
      if (e.key === 'p' || e.key === '2') selectTool('pencil');
      if (e.key === 'h' || e.key === '3') selectTool('highlighter');
      if (e.key === 'r' || e.key === '4') selectTool('rectangle');
      if (e.key === 'o' || e.key === '5') selectTool('ellipse');
      if (e.key === '6') selectTool('line');
      if (e.key === 'l') selectTool('clipart');
      if (e.key === 'c') selectTool('connector');
      if (e.key === 'j') selectTool('penconnector');
      if (e.key === 'a' || e.key === '7') selectTool('arrow');
      if (e.key === 't' || e.key === '8') selectTool('text');
      if (e.key === 's') selectTool('shape');
      if (e.key === '9') selectTool('sticky');
      if (e.key === 'e' || e.key === '0') selectTool('eraser');
      if (e.key === 'k') selectTool('laser');
      if (e.key === 'i') selectTool('spotlight');
      if (e.key === 'z') selectTool('zone');
      if (e.key === 'g') selectTool('grab');
      if (e.key === 'b') selectTool('shape'); // biarrow via shape picker
      if (e.key === 'f') {
        toggleFullscreen();
        e.preventDefault();
      }
      if (e.key === 'Escape') {
        // First: close any open modal overlays
        const activeModal = document.querySelector('.modal-overlay.active');
        if (activeModal) {
          activeModal.classList.remove('active');
          e.preventDefault();
          return;
        }
        // Then: dismiss context menus and clear selections
        state.selectedIds.clear();
        selectionActions.style.display = 'none';
        const contextMenu = document.getElementById('contextMenu');
        if (contextMenu) { contextMenu.classList.remove('active'); contextMenu.style.display = 'none'; }
        state.setDirty();
        e.preventDefault();
      }
    }

    // Pan with spacebar
    if (e.key === ' ') {
      if (!state.isPanning) {
        state.isPanning = true;
        canvas.style.cursor = 'grab';
      }
      e.preventDefault();
    }

    // Undo / Redo
    if (e.ctrlKey && key === 'z') {
      undo();
      updateSelectionMenu();
      e.preventDefault();
    }
    if (e.ctrlKey && key === 'y') {
      redo();
      updateSelectionMenu();
      e.preventDefault();
    }

    // Copy Paste
    if (e.ctrlKey && key === 'c') {
      copySelection();
      e.preventDefault();
    }
    if (e.ctrlKey && key === 'v') {
      pasteSelection();
      updateSelectionMenu();
      e.preventDefault();
    }

    // Duplicate (Ctrl+D)
    if (e.ctrlKey && key === 'd') {
      duplicateSelection();
      updateSelectionMenu();
      e.preventDefault();
    }

    // Delete selected
    if (e.key === 'Delete' || e.key === 'Backspace') {
      deleteSelection();
      updateSelectionMenu();
      e.preventDefault();
    }

    // Select All (Ctrl+A)
    if (e.ctrlKey && key === 'a') {
      state.selectedIds.clear();
      for (const shape of state.shapes) {
        state.selectedIds.add(shape.id);
      }
      if (state.selectedIds.size > 0) {
        selectionActions.style.display = 'block';
      }
      updateSelectionMenu();
      state.setDirty();
      e.preventDefault();
    }

    // Bring to Front (Ctrl+])
    if (e.ctrlKey && e.key === ']') {
      document.getElementById('btnBringToFront')?.click();
      e.preventDefault();
    }

    // Send to Back (Ctrl+[)
    if (e.ctrlKey && e.key === '[') {
      document.getElementById('btnSendToBack')?.click();
      e.preventDefault();
    }

    // Arrow key nudge (1px, or 10px with Shift)
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key) && state.selectedIds.size > 0) {
      const step = e.shiftKey ? 10 : 1;
      let dx = 0, dy = 0;
      if (e.key === 'ArrowUp') dy = -step;
      if (e.key === 'ArrowDown') dy = step;
      if (e.key === 'ArrowLeft') dx = -step;
      if (e.key === 'ArrowRight') dx = step;
      pushHistory();
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape) {
          if (shape.type === 'pencil' || shape.type === 'highlighter' || shape.type === 'calligraphy') {
            shape.points = shape.points.map(p => ({ x: p.x + dx, y: p.y + dy }));
            const bounds = getShapeBounds(shape);
            shape.x = bounds.minX;
            shape.y = bounds.minY;
          } else {
            shape.x += dx;
            shape.y += dy;
            if (shape.type === 'connector' && shape.endPoint) {
              shape.endPoint.x += dx;
              shape.endPoint.y += dy;
            }
          }
          updateLocalShape(shape);
          if (state.connectionState === 'connected') {
            sendShapeUpdate(shape);
          }
        }
      }
      state.setDirty();
      updateSelectionMenu();
      e.preventDefault();
    }
  });

  window.addEventListener('keyup', (e) => {
    if (e.key === ' ') {
      state.isPanning = false;
      resetCursor();
    }
  });
}

// Select a tool
function selectTool(toolName) {
  state.currentTool = toolName;
  
  // Set toolbar visual active
  const buttons = toolbar.querySelectorAll('.tool-btn');
  buttons.forEach(btn => {
    if (btn.getAttribute('data-tool') === toolName) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Set bottom left Icon Pack button active
  if (btnToggleClipart) {
    if (toolName === 'clipart') {
      btnToggleClipart.classList.add('active');
    } else {
      btnToggleClipart.classList.remove('active');
    }
  }

  // Show/hide Clipart Panel
  const clipartPanel = document.getElementById('clipartPanel');
  if (clipartPanel) {
    if (toolName === 'clipart') {
      clipartPanel.classList.add('active');
    } else {
      clipartPanel.classList.remove('active');
      document.querySelectorAll('.clipart-item').forEach(el => el.classList.remove('active'));
    }
  }

  // Hide selection actions sidebar if tool is not select
  if (toolName !== 'select') {
    state.selectedIds.clear();
    selectionActions.style.display = 'none';
    state.setDirty();
  }

  // Set body class for tools
  document.body.classList.remove('tool-laser', 'tool-spotlight', 'tool-calligraphy', 'tool-grab');
  if (toolName === 'laser') {
    document.body.classList.add('tool-laser');
  } else if (toolName === 'spotlight') {
    document.body.classList.add('tool-spotlight');
  } else if (toolName === 'calligraphy') {
    document.body.classList.add('tool-calligraphy');
  } else if (toolName === 'grab') {
    document.body.classList.add('tool-grab');
    state.isPanning = true;
    canvas.style.cursor = 'grab';
  } else {
    state.isPanning = false;
  }

  // Handle resetting laser/spotlight states upon tool switches
  if (toolName !== 'spotlight' && state.spotlightActive) {
    state.spotlightActive = false;
    state.spotlightPos = null;
    if (state.connectionState === 'connected') {
      sendSpotlightMove(false, 0, 0);
    }
    state.setDirty();
  }
  
  if (toolName !== 'laser') {
    state.isLaserActive = false;
    if (state.laserTrails.has('local')) {
      state.laserTrails.delete('local');
      state.setDirty();
    }
  }

  // Adjust cursor style
  resetCursor();

  // Handle sidebar properties panels based on active tool
  const strokeColorSection = document.getElementById('strokeColorSection');
  const fillStyleSection = document.getElementById('fillStyleSection');
  const strokeWidthSection = document.getElementById('strokeWidthSection');
  const strokeStyleSection = document.getElementById('strokeStyleSection');
  const opacitySection = document.getElementById('opacitySection');
  const stickyColorSection = document.getElementById('stickyColorSection');
  const laserColorSection = document.getElementById('laserColorSection');

  if (toolName === 'laser') {
    if (strokeColorSection) strokeColorSection.style.display = 'none';
    if (fillStyleSection) fillStyleSection.style.display = 'none';
    if (strokeWidthSection) strokeWidthSection.style.display = 'none';
    if (strokeStyleSection) strokeStyleSection.style.display = 'none';
    if (opacitySection) opacitySection.style.display = 'none';
    if (stickyColorSection) stickyColorSection.style.display = 'none';
    if (laserColorSection) laserColorSection.style.display = 'block';

    // Auto-expand properties panel so user sees the laser colors
    const propertiesPanel = document.getElementById('propertiesPanel');
    if (propertiesPanel) {
      propertiesPanel.classList.remove('collapsed');
      const btnOpenProperties = document.getElementById('btnOpenProperties');
      if (btnOpenProperties) {
        btnOpenProperties.classList.remove('visible');
      }
    }
  } else if (toolName === 'sticky') {
    if (strokeColorSection) strokeColorSection.style.display = 'none';
    if (fillStyleSection) fillStyleSection.style.display = 'none';
    if (strokeWidthSection) strokeWidthSection.style.display = 'none';
    if (strokeStyleSection) strokeStyleSection.style.display = 'none';
    if (opacitySection) opacitySection.style.display = 'none';
    if (stickyColorSection) stickyColorSection.style.display = 'block';
    if (laserColorSection) laserColorSection.style.display = 'none';
  } else {
    // Normal tools
    if (strokeColorSection) strokeColorSection.style.display = 'block';
    if (fillStyleSection) fillStyleSection.style.display = 'block';
    if (strokeWidthSection) strokeWidthSection.style.display = 'block';
    if (strokeStyleSection) strokeStyleSection.style.display = 'block';
    if (opacitySection) opacitySection.style.display = 'block';
    if (stickyColorSection) stickyColorSection.style.display = 'none';
    if (laserColorSection) laserColorSection.style.display = 'none';
  }
}

function resetCursor() {
  if (state.isPanning) {
    canvas.style.cursor = 'grab';
    return;
  }
  
  switch (state.currentTool) {
    case 'select':
      canvas.style.cursor = 'default';
      break;
    case 'pencil':
    case 'highlighter':
    case 'calligraphy':
      canvas.style.cursor = 'crosshair';
      break;
    case 'eraser':
      canvas.style.cursor = 'cell';
      break;
    case 'text':
      canvas.style.cursor = 'text';
      break;
    case 'laser':
      canvas.style.cursor = 'crosshair';
      break;
    case 'spotlight':
      canvas.style.cursor = 'none';
      break;
    default:
      canvas.style.cursor = 'crosshair';
  }
}

function handlePointerLeave(e) {
  if (state.activePointer) {
    state.activePointer.isDown = false;
    state.setDirty();
  }

  if (state.currentTool === 'laser') {
    state.isLaserActive = false;
    try {
      canvas.releasePointerCapture(e.pointerId);
    } catch (err) {}
  }
  if (state.currentTool === 'spotlight' || state.spotlightActive) {
    state.spotlightActive = false;
    state.spotlightPos = null;
    if (state.connectionState === 'connected') {
      sendSpotlightMove(false, 0, 0);
    }
    state.setDirty();
  }
}

// Setup Pointer Event Listeners
function setupPointerEvents() {
  canvas.addEventListener('pointerdown', handlePointerDown);
  canvas.addEventListener('pointermove', handlePointerMove);
  canvas.addEventListener('pointerup', handlePointerUp);
  canvas.addEventListener('pointercancel', handlePointerUp);
  canvas.addEventListener('pointerleave', handlePointerLeave);
  canvas.addEventListener('wheel', handleWheel, { passive: false });
}

// Pointer Down Handler
function handlePointerDown(e) {
  if (activeInlineEditor) {
    commitInlineEditing();
  }

  // Track this pointer for multi-touch gesture processing
  activePointers.set(e.pointerId, e);

  if (activePointers.size >= 2) {
    state.isPanning = true;
    wasPinching = true;
    state.activeDrawingShape = null;
    state.drawPoints = [];
    state.selectionBox = null;
    state.isDraggingSelection = false;
    state.isResizing = false;
    state.isRotating = false;
    state.resizeHandle = null;
    state.activePointer = null;
    initialShapePositions.clear();

    const pts = Array.from(activePointers.values());
    const dx = pts[0].clientX - pts[1].clientX;
    const dy = pts[0].clientY - pts[1].clientY;
    prevPinchDist = Math.sqrt(dx * dx + dy * dy);
    
    const midX = (pts[0].clientX + pts[1].clientX) / 2;
    const midY = (pts[0].clientY + pts[1].clientY) / 2;
    prevPinchMid = { x: midX, y: midY };
    canvasMidBefore = screenToCanvas(midX, midY);

    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (err) {}
    
    canvas.style.cursor = 'grabbing';
    state.setDirty();
    e.preventDefault();
    return;
  }

  // Presenter tools
  if (state.currentTool === 'laser') {
    state.isLaserActive = true;
    try {
      canvas.setPointerCapture(e.pointerId);
    } catch (err) {}
    
    if (!state.laserTrails.has('local')) {
      state.laserTrails.set('local', []);
    }
    const localTrail = state.laserTrails.get('local');
    const clientPos = { x: e.clientX, y: e.clientY };
    const canvasPos = screenToCanvas(clientPos.x, clientPos.y);
    localTrail.push({ x: canvasPos.x, y: canvasPos.y, color: state.laserColor, timestamp: Date.now() });
    
    if (state.connectionState === 'connected') {
      sendLaserMove(canvasPos.x, canvasPos.y, state.laserColor);
    }
    state.setDirty();
    return;
  }

  if (state.currentTool === 'spotlight') {
    return;
  }

  const clientPos = { x: e.clientX, y: e.clientY };
  const canvasPos = screenToCanvas(clientPos.x, clientPos.y);

  // Initialize active pointer glow/ripple feedback
  let activeColor = state.strokeColor || '#000000';
  if (state.currentTool === 'eraser') {
    activeColor = '#ff4757';
  } else if (state.currentTool === 'select' || state.currentTool === 'grab') {
    activeColor = '#58a6ff';
  }

  state.activePointer = {
    x: canvasPos.x,
    y: canvasPos.y,
    isDown: true,
    type: e.pointerType,
    rippleRadius: 4,
    rippleOpacity: 1.0,
    glowOpacity: 0.6,
    activeColor: activeColor
  };
  state.setDirty();

  // Spacebar pan, middle button, right button, or grab tool pans
  if (state.isPanning || state.currentTool === 'grab' || e.button === 1 || e.button === 2) {
    state.isPanning = true;
    state.startPanX = e.clientX - state.panX;
    state.startPanY = e.clientY - state.panY;
    canvas.style.cursor = 'grabbing';
    canvas.setPointerCapture(e.pointerId);
    e.preventDefault();
    return;
  }

  if (e.button !== 0) return; // Only left clicks trigger draws/edits

  startPointerPos = canvasPos;
  currentPointerPos = canvasPos;

  canvas.setPointerCapture(e.pointerId);

  // 1. SELECT TOOL BEHAVIOR
  if (state.currentTool === 'select') {
    // Check if we hit a socket first to start a connection
    const nearest = findNearestSocket(canvasPos.x, canvasPos.y, state.shapes, null, null, { threshold: 10 / state.zoom, checkInsideShape: false });
    if (nearest) {
      // Check if clicking on an input socket that already has a connection
      const isInputSocket = nearest.socket === 'left' || nearest.socket === 'top';
      if (isInputSocket) {
        let existingConnector = null;
        for (const s of state.shapes) {
          if (s.type === 'connector') {
            if ((s.fromShapeId === nearest.shapeId && s.fromSocket === nearest.socket) ||
                (s.toShapeId === nearest.shapeId && s.toSocket === nearest.socket)) {
              existingConnector = s;
              break;
            }
          }
        }
        
        if (existingConnector) {
          // Detach the existing connector
          pushHistory();
          let fixedShapeId = null;
          let fixedSocket = null;
          if (existingConnector.fromShapeId === nearest.shapeId && existingConnector.fromSocket === nearest.socket) {
            fixedShapeId = existingConnector.toShapeId;
            fixedSocket = existingConnector.toSocket;
          } else {
            fixedShapeId = existingConnector.fromShapeId;
            fixedSocket = existingConnector.fromSocket;
          }
          
          const deleteId = existingConnector.id;
          state.shapes = state.shapes.filter(s => s.id !== deleteId);
          state.shapesMap.delete(deleteId);
          state.selectedIds.delete(deleteId);
          if (state.connectionState === 'connected') {
            sendShapeDelete(deleteId);
          }
          
          let startX = canvasPos.x;
          let startY = canvasPos.y;
          if (fixedShapeId && fixedSocket) {
            const fixedShape = state.shapesMap.get(fixedShapeId);
            if (fixedShape) {
              const pos = getSocketPosition(fixedShape, fixedSocket);
              startX = pos.x;
              startY = pos.y;
            }
          }
          
          state.activeDrawingShape = createShape(
            'connector',
            startX,
            startY,
            {
              strokeColor: existingConnector.strokeColor || state.strokeColor,
              strokeWidth: existingConnector.strokeWidth || state.strokeWidth,
              strokeStyle: existingConnector.strokeStyle || state.strokeStyle,
              opacity: existingConnector.opacity || state.opacity,
              fromShapeId: fixedShapeId,
              fromSocket: fixedSocket,
              endPoint: { x: canvasPos.x, y: canvasPos.y }
            }
          );
          state.setDirty();
          return;
        }
      }
      
      // Normal start drawing from socket
      const fromShapeId = nearest.shapeId;
      const fromSocket = nearest.socket;
      const startX = nearest.x;
      const startY = nearest.y;
      
      const strokeColor = autoSelectConnectorColor(fromShapeId, null);
      
      state.activeDrawingShape = createShape(
        'connector',
        startX,
        startY,
        {
          strokeColor: strokeColor,
          strokeWidth: state.strokeWidth,
          strokeStyle: state.strokeStyle,
          opacity: state.opacity,
          fromShapeId,
          fromSocket,
          endPoint: { x: canvasPos.x, y: canvasPos.y }
        }
      );
      state.setDirty();
      return;
    }

    // Check if we hit any resize handle first (only if shapes are selected)
    if (state.selectedIds.size === 1) {
      const selectedId = [...state.selectedIds][0];
      const shape = state.shapesMap.get(selectedId);
      if (shape) {
        if (shape.type === 'connector') {
          let p1 = { x: shape.x, y: shape.y };
          let p2 = shape.endPoint ? { ...shape.endPoint } : { x: shape.x + shape.width, y: shape.y + shape.height };

          if (shape.fromShapeId) {
            const fromShape = state.shapesMap.get(shape.fromShapeId);
            if (fromShape) {
              p1 = getSocketPosition(fromShape, shape.fromSocket);
            }
          }
          if (shape.toShapeId) {
            const toShape = state.shapesMap.get(shape.toShapeId);
            if (toShape) {
              p2 = getSocketPosition(toShape, shape.toSocket);
            }
          }

          const clickThreshold = 12 / state.zoom;
          const d1 = Math.hypot(canvasPos.x - p1.x, canvasPos.y - p1.y);
          const d2 = Math.hypot(canvasPos.x - p2.x, canvasPos.y - p2.y);

          if (d1 < clickThreshold || d2 < clickThreshold) {
            pushHistory();
            let startX, startY;
            let fromShapeId = null;
            let fromSocket = null;
            
            if (d1 < clickThreshold) {
              // Dragging start point: swap start and end so it behaves as moving end
              fromShapeId = shape.toShapeId;
              fromSocket = shape.toSocket;
              if (fromShapeId && fromSocket) {
                const fromShape = state.shapesMap.get(fromShapeId);
                if (fromShape) {
                  const pos = getSocketPosition(fromShape, fromSocket);
                  startX = pos.x;
                  startY = pos.y;
                } else {
                  startX = p2.x;
                  startY = p2.y;
                }
              } else {
                startX = p2.x;
                startY = p2.y;
              }
            } else {
              // Dragging end point
              fromShapeId = shape.fromShapeId;
              fromSocket = shape.fromSocket;
              if (fromShapeId && fromSocket) {
                const fromShape = state.shapesMap.get(fromShapeId);
                if (fromShape) {
                  const pos = getSocketPosition(fromShape, fromSocket);
                  startX = pos.x;
                  startY = pos.y;
                } else {
                  startX = p1.x;
                  startY = p1.y;
                }
              } else {
                startX = p1.x;
                startY = p1.y;
              }
            }

            state.activeDrawingShape = createShape(
              'connector',
              startX,
              startY,
              {
                strokeColor: shape.strokeColor || state.strokeColor,
                strokeWidth: shape.strokeWidth || state.strokeWidth,
                strokeStyle: shape.strokeStyle || state.strokeStyle,
                opacity: shape.opacity || state.opacity,
                fromShapeId: fromShapeId,
                fromSocket: fromSocket,
                endPoint: { x: canvasPos.x, y: canvasPos.y }
              }
            );
            
            const oldId = shape.id;
            state.shapes = state.shapes.filter(s => s.id !== oldId);
            state.shapesMap.delete(oldId);
            state.selectedIds.delete(oldId);
            
            if (state.connectionState === 'connected') {
              sendShapeDelete(oldId);
            }
            
            state.setDirty();
            return;
          }
        } else {
          const bounds = getShapeBounds(shape);
          const padding = 6 / state.zoom;
          const paddedBounds = {
            minX: bounds.minX - padding,
            minY: bounds.minY - padding,
            maxX: bounds.maxX + padding,
            maxY: bounds.maxY + padding
          };

          const handle = hitTestHandles(canvasPos.x, canvasPos.y, paddedBounds, state.zoom, shape.rotation, shape);
          if (handle) {
            pushHistory();
            state.isResizing = true;
            state.resizeHandle = handle;
            state.resizeStartBounds = {
              ...shape,
              points: shape.points ? JSON.parse(JSON.stringify(shape.points)) : null
            };
            state.rotateStartAngle = shape.rotation;
            state.rotateCenter = getShapeCenter(shape);
            
            if (handle === 'r') {
              state.isRotating = true;
              state.isResizing = false;
            }
            updateSelectionMenu();
            return;
          }
        }
      }
    }

    // Check if we hit a shape
    let hitShape = null;
    // Iterate reverse (front to back)
    for (let i = state.shapes.length - 1; i >= 0; i--) {
      const shape = state.shapes[i];
      if (isPointInShape(canvasPos.x, canvasPos.y, shape, state.shapesMap)) {
        hitShape = shape;
        break;
      }
    }

    if (hitShape) {
      // Manage multi selection (Shift key)
      if (e.shiftKey) {
        if (state.selectedIds.has(hitShape.id)) {
          state.selectedIds.delete(hitShape.id);
        } else {
          state.selectedIds.add(hitShape.id);
        }
      } else {
        if (!state.selectedIds.has(hitShape.id)) {
          state.selectedIds.clear();
          state.selectedIds.add(hitShape.id);
        }
      }
      
      // Enter drag selection mode
      pushHistory();
      state.isDraggingSelection = true;
      initialShapePositions.clear();
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape) {
          initialShapePositions.set(id, {
            x: shape.x,
            y: shape.y,
            points: shape.points ? JSON.parse(JSON.stringify(shape.points)) : null,
            endPoint: shape.endPoint ? { ...shape.endPoint } : null
          });
        }
      }

      // If any of the selected shapes is a zone, drag all shapes inside it too
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape && shape.type === 'zone') {
          const zoneBounds = getShapeBounds(shape);
          for (const otherShape of state.shapes) {
            if (initialShapePositions.has(otherShape.id)) continue;
            if (otherShape.type === 'zone') continue; // Don't drag other zones unless explicitly selected
            const b = getShapeBounds(otherShape);
            const cx = b.minX + (b.maxX - b.minX) / 2;
            const cy = b.minY + (b.maxY - b.minY) / 2;
            if (
              cx >= zoneBounds.minX &&
              cx <= zoneBounds.maxX &&
              cy >= zoneBounds.minY &&
              cy <= zoneBounds.maxY
            ) {
              initialShapePositions.set(otherShape.id, {
                x: otherShape.x,
                y: otherShape.y,
                points: otherShape.points ? JSON.parse(JSON.stringify(otherShape.points)) : null,
                endPoint: otherShape.endPoint ? { ...otherShape.endPoint } : null
              });
            }
          }
        }
      }

      updateSidebarProperties();
      selectionActions.style.display = 'block';
      updateSelectionMenu();
      state.setDirty();
    } else {
      // Clicked on empty space -> deselect all unless marquee select
      state.selectedIds.clear();
      selectionActions.style.display = 'none';
      
      // Start marquee box select
      state.isDraggingSelection = false;
      state.selectionBox = { minX: canvasPos.x, minY: canvasPos.y, maxX: canvasPos.x, maxY: canvasPos.y };
      updateSelectionMenu();
      state.setDirty();
    }
    return;
  }

  // 2. DRAWING TOOLS BEHAVIOR
  if (state.currentTool === 'pencil' || state.currentTool === 'highlighter' || state.currentTool === 'calligraphy') {
    state.drawPoints = [{ x: canvasPos.x, y: canvasPos.y }];
    state.activeDrawingShape = createShape(
      state.currentTool,
      canvasPos.x,
      canvasPos.y,
      {
        strokeColor: state.strokeColor,
        strokeWidth: state.currentTool === 'calligraphy' ? Math.max(state.strokeWidth, 4) : state.strokeWidth,
        opacity: state.currentTool === 'highlighter' ? 0.4 : state.opacity,
        points: state.drawPoints
      }
    );
    state.setDirty();
    return;
  }

  // 2b. PEN CONNECTOR TOOL – freehand dual-arrow connector
  if (state.currentTool === 'penconnector') {
    // Check if starting near a shape socket
    const nearStart = findNearestSocket(canvasPos.x, canvasPos.y, state.shapes, null, null, { threshold: 20, checkInsideShape: true });
    state.drawPoints = [{ x: canvasPos.x, y: canvasPos.y }];
    state.activeDrawingShape = createShape(
      'penconnector',
      canvasPos.x,
      canvasPos.y,
      {
        strokeColor: state.strokeColor || '#4a9eff',
        strokeWidth: state.strokeWidth,
        opacity: state.opacity,
        points: state.drawPoints,
        fromShapeId: nearStart ? nearStart.shapeId : null,
        fromSocket: nearStart ? nearStart.socket : null,
        startArrowStyle: state.penConnectorStartStyle || 'arrow',
        endArrowStyle: state.penConnectorEndStyle || 'arrow',
      }
    );
    state.setDirty();
    return;
  }

  // Connector Tool
  if (state.currentTool === 'connector') {
    const nearest = findNearestSocket(canvasPos.x, canvasPos.y, state.shapes, null, null, { threshold: 20, checkInsideShape: true });
    
    if (!nearest) {
      // Clicked on empty space -> start canvas panning (like ComfyUI)
      state.isPanning = true;
      state.startPanX = e.clientX - state.panX;
      state.startPanY = e.clientY - state.panY;
      canvas.style.cursor = 'grabbing';
      canvas.setPointerCapture(e.pointerId);
      e.preventDefault();
      return;
    }
    
    // Check if clicking on an input socket that already has a connection
    const isInputSocket = nearest.socket === 'left' || nearest.socket === 'top';
    if (isInputSocket) {
      let existingConnector = null;
      for (const s of state.shapes) {
        if (s.type === 'connector') {
          if ((s.fromShapeId === nearest.shapeId && s.fromSocket === nearest.socket) ||
              (s.toShapeId === nearest.shapeId && s.toSocket === nearest.socket)) {
            existingConnector = s;
            break;
          }
        }
      }
      
      if (existingConnector) {
        // Detach the existing connector
        pushHistory();
        let fixedShapeId = null;
        let fixedSocket = null;
        if (existingConnector.fromShapeId === nearest.shapeId && existingConnector.fromSocket === nearest.socket) {
          fixedShapeId = existingConnector.toShapeId;
          fixedSocket = existingConnector.toSocket;
        } else {
          fixedShapeId = existingConnector.fromShapeId;
          fixedSocket = existingConnector.fromSocket;
        }
        
        const deleteId = existingConnector.id;
        state.shapes = state.shapes.filter(s => s.id !== deleteId);
        state.shapesMap.delete(deleteId);
        state.selectedIds.delete(deleteId);
        if (state.connectionState === 'connected') {
          sendShapeDelete(deleteId);
        }
        
        let startX = canvasPos.x;
        let startY = canvasPos.y;
        if (fixedShapeId && fixedSocket) {
          const fixedShape = state.shapesMap.get(fixedShapeId);
          if (fixedShape) {
            const pos = getSocketPosition(fixedShape, fixedSocket);
            startX = pos.x;
            startY = pos.y;
          }
        }
        
        state.activeDrawingShape = createShape(
          'connector',
          startX,
          startY,
          {
            strokeColor: existingConnector.strokeColor || state.strokeColor,
            strokeWidth: existingConnector.strokeWidth || state.strokeWidth,
            strokeStyle: existingConnector.strokeStyle || state.strokeStyle,
            opacity: existingConnector.opacity || state.opacity,
            fromShapeId: fixedShapeId,
            fromSocket: fixedSocket,
            endPoint: { x: canvasPos.x, y: canvasPos.y }
          }
        );
        state.setDirty();
        return;
      }
    }
    
    // Normal start drawing from socket
    const fromShapeId = nearest.shapeId;
    const fromSocket = nearest.socket;
    const startX = nearest.x;
    const startY = nearest.y;
    
    const strokeColor = autoSelectConnectorColor(fromShapeId, null);
    
    state.activeDrawingShape = createShape(
      'connector',
      startX,
      startY,
      {
        strokeColor: strokeColor,
        strokeWidth: state.strokeWidth,
        strokeStyle: state.strokeStyle,
        opacity: state.opacity,
        fromShapeId,
        fromSocket,
        endPoint: { x: canvasPos.x, y: canvasPos.y }
      }
    );
    state.setDirty();
    return;
  }

  // Clipart Tool
  if (state.currentTool === 'clipart') {
    state.activeDrawingShape = createShape(
      'icon',
      canvasPos.x,
      canvasPos.y,
      {
        strokeColor: state.strokeColor,
        fillColor: state.fillColor,
        fillStyle: state.fillStyle,
        strokeWidth: state.strokeWidth,
        strokeStyle: state.strokeStyle,
        opacity: state.opacity,
        width: 0,
        height: 0,
        iconName: state.activeIconName
      }
    );
    state.setDirty();
    return;
  }

  // Shapes (Standard and Custom shapes)
  const isShapeTool = state.currentTool === 'shape';
  const shapeTypeToCreate = isShapeTool ? state.activeShapeType : state.currentTool;
  const standardOrCustomShapes = [
    'rectangle', 'ellipse', 'line', 'arrow', 'biarrow',
    'triangle', 'right_triangle', 'diamond', 'pentagon', 'hexagon',
    'star', 'heart', 'cloud', 'chevron', 'speech_bubble',
    'rounded_rect', 'octagon', 'parallelogram', 'trapezoid',
    'star6', 'cross', 'no_entry', 'arrow_right_block', 'document_shape', 'manual_input',
    'zone'
  ];

  if (standardOrCustomShapes.includes(shapeTypeToCreate)) {
    state.activeDrawingShape = createShape(
      shapeTypeToCreate,
      canvasPos.x,
      canvasPos.y,
      {
        strokeColor: state.strokeColor,
        fillColor: state.fillColor,
        fillStyle: state.fillStyle,
        strokeWidth: state.strokeWidth,
        strokeStyle: state.strokeStyle,
        opacity: state.opacity,
        width: 0,
        height: 0
      }
    );
    state.setDirty();
    return;
  }

  // Sticky Note Tool
  if (state.currentTool === 'sticky') {
    const stickyColor = getActiveStickyColor();
    const w = 150;
    const h = 150;
    
    pushHistory();
    const newSticky = createShape('sticky', canvasPos.x - w/2, canvasPos.y - h/2, {
      width: w,
      height: h,
      fillColor: stickyColor,
      strokeColor: '#000000',
      text: 'Double click to edit',
      opacity: state.opacity
    });
    
    addLocalShape(newSticky);
    if (state.connectionState === 'connected') {
      sendShapeAdd(newSticky);
    }
    
    // Auto select sticky
    selectTool('select');
    state.selectedIds.add(newSticky.id);
    updateSidebarProperties();
    selectionActions.style.display = 'block';

    // Start editing text instantly
    startInlineEditing(newSticky);
    return;
  }

  // Text Tool
  if (state.currentTool === 'text') {
    pushHistory();
    const newText = createShape('text', canvasPos.x, canvasPos.y, {
      strokeColor: state.strokeColor,
      text: 'Type text here',
      fontSize: 18 + (state.strokeWidth * 2),
      width: 250,
      height: 30,
      opacity: state.opacity
    });

    addLocalShape(newText);
    if (state.connectionState === 'connected') {
      sendShapeAdd(newText);
    }

    // Auto select text shape and edit
    selectTool('select');
    state.selectedIds.add(newText.id);
    updateSidebarProperties();
    selectionActions.style.display = 'block';
    
    startInlineEditing(newText);
    return;
  }

  // Eraser Tool
  if (state.currentTool === 'eraser') {
    pushHistory();
    eraseAtPoint(canvasPos.x, canvasPos.y);
  }
}

// Pointer Move Handler
function handlePointerMove(e) {
  const clientPos = { x: e.clientX, y: e.clientY };
  const canvasPos = screenToCanvas(clientPos.x, clientPos.y);
  
  currentPointerPos = canvasPos;

  // Update active pointer position for glow feedback
  if (state.activePointer && state.activePointer.isDown) {
    state.activePointer.x = canvasPos.x;
    state.activePointer.y = canvasPos.y;
    state.setDirty();
  }

  // Broadcast own cursor position to other users
  sendCursorMove(canvasPos.x, canvasPos.y);

  // Hover socket tracking for connector and select tools
  if ((state.currentTool === 'connector' || state.currentTool === 'select') && !state.activeDrawingShape && !state.isDraggingSelection && !state.isResizing && !state.isRotating) {
    const isSelectMode = state.currentTool === 'select';
    const nearest = findNearestSocket(
      canvasPos.x, canvasPos.y, state.shapes, null, null,
      isSelectMode ? { threshold: 10 / state.zoom, checkInsideShape: false } : { threshold: 20, checkInsideShape: true }
    );
    if (nearest) {
      if (!state.hoveredSocket || state.hoveredSocket.shapeId !== nearest.shapeId || state.hoveredSocket.socket !== nearest.socket) {
        state.hoveredSocket = { shapeId: nearest.shapeId, socket: nearest.socket };
        canvas.style.cursor = 'pointer';
        state.setDirty();
      }
    } else {
      if (state.hoveredSocket) {
        state.hoveredSocket = null;
        resetCursor();
        state.setDirty();
      }
    }
  } else {
    if (state.hoveredSocket) {
      state.hoveredSocket = null;
      resetCursor();
      state.setDirty();
    }
  }

  // Presenter Laser / Spotlight hover tracking (only runs when clicked and dragging)
  if (state.currentTool === 'laser' && state.isLaserActive) {
    if (!state.laserTrails.has('local')) {
      state.laserTrails.set('local', []);
    }
    const localTrail = state.laserTrails.get('local');
    localTrail.push({ x: canvasPos.x, y: canvasPos.y, color: state.laserColor, timestamp: Date.now() });
    
    if (state.connectionState === 'connected') {
      sendLaserMove(canvasPos.x, canvasPos.y, state.laserColor);
    }
    state.setDirty();
  }

  if (state.currentTool === 'spotlight') {
    state.spotlightActive = true;
    state.spotlightPos = { x: clientPos.x, y: clientPos.y }; // Local spotlight uses screen coordinates
    
    if (state.connectionState === 'connected') {
      sendSpotlightMove(true, canvasPos.x, canvasPos.y);
    }
    state.setDirty();
  } else {
    // If not in spotlight tool, make sure it is deactivated
    if (state.spotlightActive) {
      state.spotlightActive = false;
      state.spotlightPos = null;
      if (state.connectionState === 'connected') {
        sendSpotlightMove(false, 0, 0);
      }
      state.setDirty();
    }
  }

  // 1. PANNING ACTION
  if (state.isPanning && canvas.hasPointerCapture(e.pointerId)) {
    state.panX = e.clientX - state.startPanX;
    state.panY = e.clientY - state.startPanY;
    state.setDirty();
    updateSelectionMenu();
    return;
  }

  if (!canvas.hasPointerCapture(e.pointerId)) return;

  // 2. DRAGGING SHAPES ACTION
  if (state.isDraggingSelection) {
    const dx = canvasPos.x - startPointerPos.x;
    const dy = canvasPos.y - startPointerPos.y;

    for (const id of initialShapePositions.keys()) {
      const shape = state.shapesMap.get(id);
      const initial = initialShapePositions.get(id);
      if (shape && initial) {
        if (shape.type === 'pencil' || shape.type === 'highlighter' || shape.type === 'calligraphy') {
          shape.points = initial.points.map(p => ({
            x: p.x + dx,
            y: p.y + dy
          }));
          const bounds = getShapeBounds(shape);
          shape.x = bounds.minX;
          shape.y = bounds.minY;
        } else {
          shape.x = initial.x + dx;
          shape.y = initial.y + dy;
          if (shape.type === 'connector' && initial.endPoint) {
            shape.endPoint = {
              x: initial.endPoint.x + dx,
              y: initial.endPoint.y + dy
            };
          }
        }
        
        updateLocalShape(shape);
        if (state.connectionState === 'connected') {
          sendShapeUpdate(shape);
        }
      }
    }
    state.setDirty();
    updateSelectionMenu();
    return;
  }

  // 3. ROTATING ACTION
  if (state.isRotating) {
    const selectedId = [...state.selectedIds][0];
    const shape = state.shapesMap.get(selectedId);
    if (shape && state.rotateCenter) {
      const screenCenter = canvasToScreen(state.rotateCenter.x, state.rotateCenter.y);
      const dy = clientPos.y - screenCenter.y;
      const dx = clientPos.x - screenCenter.x;
      
      // Calculate angle from center of shape to cursor (add 90 deg offsets)
      let angle = Math.atan2(dy, dx) + Math.PI / 2;
      
      // Snap to 15 degrees if shift key is pressed
      if (e.shiftKey) {
        const snap = Math.PI / 12; // 15 deg
        angle = Math.round(angle / snap) * snap;
      }
      
      shape.rotation = angle;
      updateLocalShape(shape);
      if (state.connectionState === 'connected') {
        sendShapeUpdate(shape);
      }
      state.setDirty();
      updateSelectionMenu();
    }
    return;
  }

  // 4. RESIZING ACTION
  if (state.isResizing) {
    const selectedId = [...state.selectedIds][0];
    const shape = state.shapesMap.get(selectedId);
    const start = state.resizeStartBounds;
    if (shape && start) {
      const dx = canvasPos.x - startPointerPos.x;
      const dy = canvasPos.y - startPointerPos.y;

      const handle = state.resizeHandle;

      // Handle simple scaling of Rectangle/Ellipse and Custom shapes
      const resizableShapeTypes = ['rectangle', 'ellipse', 'sticky', 'text', 'image', 'icon', ...[
        'triangle', 'right_triangle', 'diamond', 'pentagon', 'hexagon',
        'star', 'heart', 'cloud', 'chevron', 'speech_bubble',
        'rounded_rect', 'octagon', 'parallelogram', 'trapezoid',
        'star6', 'cross', 'no_entry', 'arrow_right_block', 'document_shape', 'manual_input',
        'zone'
      ]];
      if (resizableShapeTypes.includes(shape.type)) {
        let newX = start.x;
        let newY = start.y;
        let newW = start.width;
        let newH = start.height;

        // Resize handles cases
        if (handle.includes('e')) newW = Math.max(10, start.width + dx);
        if (handle.includes('s')) newH = Math.max(10, start.height + dy);
        
        if (handle.includes('w')) {
          const possibleW = start.width - dx;
          if (possibleW > 10) {
            newW = possibleW;
            newX = start.x + dx;
          }
        }
        if (handle.includes('n')) {
          const possibleH = start.height - dy;
          if (possibleH > 10) {
            newH = possibleH;
            newY = start.y + dy;
          }
        }

        shape.x = newX;
        shape.y = newY;
        shape.width = newW;
        shape.height = newH;
      } 
      
      // Handle simple lines and arrows
      else if (shape.type === 'line' || shape.type === 'arrow' || shape.type === 'biarrow') {
        if (handle === 'nw') { // start point
          shape.x = start.x + dx;
          shape.y = start.y + dy;
          shape.width = start.width - dx;
          shape.height = start.height - dy;
        } else if (handle === 'se') { // end point
          shape.width = start.width + dx;
          shape.height = start.height + dy;
        }
      }

      // Handle drawings (pencil, highlighter, calligraphy)
      else if (['pencil', 'highlighter', 'calligraphy'].includes(shape.type)) {
        const startBounds = getShapeBounds(start);
        const startW = startBounds.maxX - startBounds.minX;
        const startH = startBounds.maxY - startBounds.minY;
        if (startW > 0 && startH > 0) {
          let newX = startBounds.minX;
          let newY = startBounds.minY;
          let newW = startW;
          let newH = startH;

          if (handle.includes('e')) newW = Math.max(10, startW + dx);
          if (handle.includes('s')) newH = Math.max(10, startH + dy);
          
          if (handle.includes('w')) {
            const possibleW = startW - dx;
            if (possibleW > 10) {
              newW = possibleW;
              newX = startBounds.minX + dx;
            }
          }
          if (handle.includes('n')) {
            const possibleH = startH - dy;
            if (possibleH > 10) {
              newH = possibleH;
              newY = startBounds.minY + dy;
            }
          }

          const scaleX = newW / startW;
          const scaleY = newH / startH;

          shape.points = start.points.map(p => ({
            x: newX + (p.x - startBounds.minX) * scaleX,
            y: newY + (p.y - startBounds.minY) * scaleY
          }));

          shape.x = newX;
          shape.y = newY;
          shape.width = newW;
          shape.height = newH;
        }
      }

      updateLocalShape(shape);
      if (state.connectionState === 'connected') {
        sendShapeUpdate(shape);
      }
      state.setDirty();
      updateSelectionMenu();
    }
    return;
  }

  // 5. DRAWING PENCIL/HIGHLIGHTER/CALLIGRAPHY/PENCONNECTOR ACTION
  if (state.activeDrawingShape && (state.currentTool === 'pencil' || state.currentTool === 'highlighter' || state.currentTool === 'calligraphy' || state.currentTool === 'penconnector')) {
    state.drawPoints.push({ x: canvasPos.x, y: canvasPos.y });
    state.activeDrawingShape.points = [...state.drawPoints];
    
    if (state.currentTool !== 'penconnector' && state.connectionState === 'connected') {
      sendDrawingProgress(state.activeDrawingShape);
    }
    state.setDirty();
    return;
  }

  // 6. DRAWING CORE SHAPE ACTIONS (Standard and Custom shapes)
  if (state.activeDrawingShape) {
    const type = state.activeDrawingShape.type;
    const isStandardOrCustomShape = [
      'rectangle', 'ellipse', 'icon',
      'triangle', 'right_triangle', 'diamond', 'pentagon', 'hexagon',
      'star', 'heart', 'cloud', 'chevron', 'speech_bubble',
      'rounded_rect', 'octagon', 'parallelogram', 'trapezoid',
      'star6', 'cross', 'no_entry', 'arrow_right_block', 'document_shape', 'manual_input',
      'zone'
    ].includes(type);

    if (type === 'connector') {
      const connector = state.activeDrawingShape;
      const excludeShapeId = connector.fromShapeId;
      const fromSocket = connector.fromSocket;
      const isFromInput = fromSocket === 'left' || fromSocket === 'top';
      const restrictType = isFromInput ? 'output' : 'input';
      const nearest = findNearestSocket(canvasPos.x, canvasPos.y, state.shapes, excludeShapeId, restrictType, { threshold: 20, checkInsideShape: true });
      
      if (nearest) {
        connector.endPoint = { x: nearest.x, y: nearest.y };
        state.hoveredSocket = { shapeId: nearest.shapeId, socket: nearest.socket };
      } else {
        connector.endPoint = { x: canvasPos.x, y: canvasPos.y };
        state.hoveredSocket = null;
      }
      
      if (state.connectionState === 'connected') {
        sendDrawingProgress(state.activeDrawingShape);
      }
      state.setDirty();
      return;
    }

    if (isStandardOrCustomShape) {
      const dx = canvasPos.x - startPointerPos.x;
      const dy = canvasPos.y - startPointerPos.y;
      state.activeDrawingShape.width = dx;
      state.activeDrawingShape.height = dy;
      
      if (state.connectionState === 'connected') {
        sendDrawingProgress(state.activeDrawingShape);
      }
      state.setDirty();
      return;
    } else if (['line', 'arrow', 'biarrow'].includes(type)) {
      const dx = canvasPos.x - startPointerPos.x;
      const dy = canvasPos.y - startPointerPos.y;
      state.activeDrawingShape.width = dx;
      state.activeDrawingShape.height = dy;
      
      if (state.connectionState === 'connected') {
        sendDrawingProgress(state.activeDrawingShape);
      }
      state.setDirty();
      return;
    }
  }

  // 7. ERASER DRAGGING ACTION
  if (state.currentTool === 'eraser') {
    eraseAtPoint(canvasPos.x, canvasPos.y);
  }
}

// Pointer Up Handler
function handlePointerUp(e) {
  if (state.activePointer) {
    state.activePointer.isDown = false;
    state.setDirty();
  }

  if (state.isPanning) {
    canvas.releasePointerCapture(e.pointerId);
    state.isPanning = false;
    resetCursor();
    return;
  }

  try {
    canvas.releasePointerCapture(e.pointerId);
  } catch (err) {}

  // Presenter tools
  if (state.currentTool === 'laser') {
    state.isLaserActive = false;
    return;
  }

  if (state.currentTool === 'spotlight') {
    return;
  }

  // Complete Marquee selection
  if (state.selectionBox && state.currentTool === 'select') {
    const sBox = state.selectionBox;
    const minX = Math.min(sBox.minX, sBox.maxX);
    const minY = Math.min(sBox.minY, sBox.maxY);
    const maxX = Math.max(sBox.minX, sBox.maxX);
    const maxY = Math.max(sBox.minY, sBox.maxY);

    // Select all shapes fully within boundaries
    state.selectedIds.clear();
    for (const shape of state.shapes) {
      const bounds = getShapeBounds(shape);
      if (
        bounds.minX >= minX &&
        bounds.maxX <= maxX &&
        bounds.minY >= minY &&
        bounds.maxY <= maxY
      ) {
        state.selectedIds.add(shape.id);
      }
    }

    state.selectionBox = null;
    if (state.selectedIds.size > 0) {
      updateSidebarProperties();
      selectionActions.style.display = 'block';
    } else {
      selectionActions.style.display = 'none';
    }
    updateSelectionMenu();
    state.setDirty();
    return;
  }

  // Complete drawing shape
  if (state.activeDrawingShape) {
    // Clean up negative sizes for rect/circle bounds normalization
    const shape = state.activeDrawingShape;
    const isStandardOrCustomShape = [
      'rectangle', 'ellipse', 'icon',
      'triangle', 'right_triangle', 'diamond', 'pentagon', 'hexagon',
      'star', 'heart', 'cloud', 'chevron', 'speech_bubble',
      'rounded_rect', 'octagon', 'parallelogram', 'trapezoid',
      'star6', 'cross', 'no_entry', 'arrow_right_block', 'document_shape', 'manual_input',
      'zone'
    ].includes(shape.type);

    if (shape.type === 'connector') {
      const canvasPos = currentPointerPos;
      const excludeShapeId = shape.fromShapeId;
      const fromSocket = shape.fromSocket;
      const isFromInput = fromSocket === 'left' || fromSocket === 'top';
      const restrictType = isFromInput ? 'output' : 'input';
      const nearest = findNearestSocket(canvasPos.x, canvasPos.y, state.shapes, excludeShapeId, restrictType, { threshold: 20, checkInsideShape: true });
      
      if (nearest) {
        shape.toShapeId = nearest.shapeId;
        shape.toSocket = nearest.socket;
        shape.endPoint = null;
        
        // Re-evaluate color now that we also know the target node (toShapeId)
        shape.strokeColor = autoSelectConnectorColor(shape.fromShapeId, shape.toShapeId);

        // Delete any pre-existing connection on input sockets (ComfyUI rule: only one connection per input)
        const socketsToClear = [];
        if (shape.fromSocket === 'left' || shape.fromSocket === 'top') {
          socketsToClear.push({ shapeId: shape.fromShapeId, socket: shape.fromSocket });
        }
        if (shape.toSocket === 'left' || shape.toSocket === 'top') {
          socketsToClear.push({ shapeId: shape.toShapeId, socket: shape.toSocket });
        }

        for (const target of socketsToClear) {
          const toDelete = [];
          for (const s of state.shapes) {
            if (s.type === 'connector') {
              if ((s.fromShapeId === target.shapeId && s.fromSocket === target.socket) ||
                  (s.toShapeId === target.shapeId && s.toSocket === target.socket)) {
                toDelete.push(s.id);
              }
            }
          }
          for (const deleteId of toDelete) {
            state.shapes = state.shapes.filter(s => s.id !== deleteId);
            state.shapesMap.delete(deleteId);
            state.selectedIds.delete(deleteId);
            if (state.connectionState === 'connected') {
              sendShapeDelete(deleteId);
            }
          }
        }

        pushHistory();
        addLocalShape(shape);
        if (state.connectionState === 'connected') {
          sendShapeAdd(shape);
        }

        // Select the new connector only if we were already in select mode
        if (state.currentTool === 'select') {
          state.selectedIds.clear();
          state.selectedIds.add(shape.id);
          updateSidebarProperties();
          if (selectionActions) {
            selectionActions.style.display = 'block';
          }
        }
      }
      
      state.activeDrawingShape = null;
      state.hoveredSocket = null;
      state.setDirty();
      updateSelectionMenu();
      return;
    }

    if (shape.type === 'icon') {
      if (Math.abs(shape.width) < 5 && Math.abs(shape.height) < 5) {
        shape.width = 80;
        shape.height = 80;
        shape.x = startPointerPos.x - 40;
        shape.y = startPointerPos.y - 40;
      } else {
        if (shape.width < 0) {
          shape.x += shape.width;
          shape.width = Math.abs(shape.width);
        }
        if (shape.height < 0) {
          shape.y += shape.height;
          shape.height = Math.abs(shape.height);
        }
      }
    } else if (isStandardOrCustomShape) {
      if (shape.width < 0) {
        shape.x += shape.width;
        shape.width = Math.abs(shape.width);
      }
      if (shape.height < 0) {
        shape.y += shape.height;
        shape.height = Math.abs(shape.height);
      }
    }
    // Extra: for penconnector, snap end to a socket
    if (shape.type === 'penconnector') {
      const lastPt = shape.points[shape.points.length - 1];
      const nearEnd = findNearestSocket(lastPt.x, lastPt.y, state.shapes, shape.fromShapeId, null, { threshold: 20, checkInsideShape: true });
      if (nearEnd) {
        shape.toShapeId = nearEnd.shapeId;
        shape.toSocket = nearEnd.socket;
      }
      // Need at least 2 distinct points
      if (shape.points.length < 2) {
        shape.points.push({ x: lastPt.x + 1, y: lastPt.y + 1 });
      }
    }

    pushHistory();
    
    // Add permanently
    addLocalShape(shape);
    if (state.connectionState === 'connected') {
      sendShapeAdd(shape);
    }
    
    state.activeDrawingShape = null;
    state.setDirty();
    updateSelectionMenu();

    // Do not auto-select or reset tool to select, letting user draw continuously
    state.setDirty();
    return;
  }

  // Terminate resizes or rotations
  if (state.isResizing || state.isRotating) {
    state.isResizing = false;
    state.isRotating = false;
    state.resizeHandle = null;
    state.setDirty();
  }

  state.isDraggingSelection = false;
  updateSelectionMenu();
}

// Wheel Zoom / Scroll Panning Handler
function handleWheel(e) {
  e.preventDefault();

  const mouseX = e.clientX;
  const mouseY = e.clientY;
  
  // Track pointer coordinates relative to zoom scaling center
  const canvasMouseBefore = screenToCanvas(mouseX, mouseY);

  if (e.ctrlKey) {
    // 1. PINCH ZOOM or CRTL+WHEEL
    let zoomFactor = 1.08;
    if (e.deltaY > 0) zoomFactor = 1 / 1.08;
    
    let nextZoom = state.zoom * zoomFactor;
    // Cap zoom range
    nextZoom = Math.max(0.08, Math.min(12, nextZoom));
    
    state.zoom = nextZoom;
    
    // Adjust pan offsets to center zoom exactly under cursor pointer
    state.panX = mouseX - canvasMouseBefore.x * state.zoom;
    state.panY = mouseY - canvasMouseBefore.y * state.zoom;
  } else {
    // 2. STANDARD SCROLL PANNING
    state.panX -= e.deltaX * 0.8;
    state.panY -= e.deltaY * 0.8;
  }

  state.setDirty();
  updateZoomUI();
  updateSelectionMenu();
}

// Erase shapes hitting (x,y) coordinates
function eraseAtPoint(x, y) {
  let deletedAny = false;
  // Sweep through shapes from front to back
  for (let i = state.shapes.length - 1; i >= 0; i--) {
    const shape = state.shapes[i];
    if (isPointInShape(x, y, shape, state.shapesMap)) {
      if (!state.shapesMap.has(shape.id)) continue;
      const deletedIds = deleteLocalShape(shape.id);
      if (state.connectionState === 'connected') {
        for (const delId of deletedIds) {
          sendShapeDelete(delId);
        }
      }
      deletedAny = true;
    }
  }

  if (deletedAny) {
    state.setDirty();
  }
}

// Inline Text Editor for Text / Sticky Notes
function startInlineEditing(shape) {
  if (activeInlineEditor) commitInlineEditing();

  // Convert shape pos to screen coordinates
  const screenPos = canvasToScreen(shape.x, shape.y);
  
  const textarea = document.createElement('textarea');
  textarea.className = 'canvas-text-editor';
  textarea.value = shape.text;
  
  // Apply position and zoom transforms
  textarea.style.left = `${screenPos.x}px`;
  textarea.style.top = `${screenPos.y}px`;
  textarea.style.width = `${shape.width * state.zoom}px`;
  textarea.style.height = `${shape.height * state.zoom}px`;
  textarea.style.fontSize = `${shape.fontSize * state.zoom}px`;
  
  // Style matching for sticky notes
  if (shape.type === 'sticky') {
    textarea.style.textAlign = 'center';
    textarea.style.color = '#212529'; // Dark text
    textarea.style.padding = `${12 * state.zoom}px`;
  } else {
    textarea.style.color = shape.strokeColor;
  }

  document.body.appendChild(textarea);
  textarea.focus();
  
  // Auto select all text
  textarea.select();

  activeInlineEditor = {
    element: textarea,
    shapeId: shape.id
  };

  // Prevent keyboard shortcuts from firing during typing
  textarea.addEventListener('keydown', (e) => {
    e.stopPropagation();
    
    // ESC or Shift+Enter commits
    if (e.key === 'Escape' || (e.key === 'Enter' && !e.shiftKey && shape.type !== 'sticky')) {
      commitInlineEditing();
      e.preventDefault();
    }
  });

  // Re-adjust size while typing to prevent overflow
  textarea.addEventListener('input', () => {
    if (shape.type === 'text') {
      // Grow width/height dynamically
      textarea.style.width = 'auto';
      textarea.style.width = `${textarea.scrollWidth}px`;
    }
  });
}

function commitInlineEditing() {
  if (!activeInlineEditor) return;

  const { element, shapeId } = activeInlineEditor;
  const value = element.value.trim();
  const shape = state.shapesMap.get(shapeId);

  if (shape) {
    if (value === '') {
      // Empty text gets removed
      const deletedIds = deleteLocalShape(shapeId);
      if (state.connectionState === 'connected') {
        for (const delId of deletedIds) {
          sendShapeDelete(delId);
        }
      }
    } else {
      pushHistory();
      shape.text = value;
      
      // Re-adjust shape boundaries based on typed text
      if (shape.type === 'text') {
        // Measure text bounds
        const CANVAS_FONT_STACK = "'Outfit', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";
        ctx.font = `${shape.fontSize}px ${CANVAS_FONT_STACK}`;
        const lines = value.split('\n');
        let maxW = 100;
        for (const line of lines) {
          maxW = Math.max(maxW, ctx.measureText(line).width + 20);
        }
        shape.width = maxW;
        shape.height = lines.length * shape.fontSize * 1.3 + 10;
      }

      updateLocalShape(shape);
      if (state.connectionState === 'connected') {
        sendShapeUpdate(shape);
      }
    }
  }

  element.remove();
  activeInlineEditor = null;
  state.setDirty();
  focusCanvas();
}

function focusCanvas() {
  canvas.focus();
}

// Helpers for Sticky Color selection
function getActiveStickyColor() {
  // Pastel colors palette
  const stickyColors = ['#fef5d1', '#cbeefe', '#fecbee', '#d4fecb', '#fed2cb'];
  // Return random preset color to make it look premium and playful
  return stickyColors[Math.floor(Math.random() * stickyColors.length)];
}

// Copy, Paste, Duplicate Selection Actions
function copySelection() {
  if (state.selectedIds.size === 0) return;
  
  const copied = [];
  for (const id of state.selectedIds) {
    const shape = state.shapesMap.get(id);
    if (shape) {
      copied.push(JSON.parse(JSON.stringify(shape)));
    }
  }
  state.clipboard = copied;
  showToast(`Copied ${copied.length} shapes`, 'info');
}

function pasteSelection() {
  if (!state.clipboard || state.clipboard.length === 0) return;

  pushHistory();
  const offset = 25; // Shift pasted items slightly
  const newSelections = new Set();

  const idMap = new Map();
  const shapesToPaste = [];

  for (const copiedShape of state.clipboard) {
    const newId = createShape().id;
    idMap.set(copiedShape.id, newId);
    shapesToPaste.push({ copiedShape, newId });
  }

  for (const { copiedShape, newId } of shapesToPaste) {
    const newShape = JSON.parse(JSON.stringify(copiedShape));
    newShape.id = newId;
    newShape.x += offset;
    newShape.y += offset;
    if (newShape.points) {
      newShape.points = newShape.points.map(p => ({ x: p.x + offset, y: p.y + offset }));
    }

    if (newShape.type === 'connector') {
      if (newShape.endPoint) {
        newShape.endPoint.x += offset;
        newShape.endPoint.y += offset;
      }
      if (newShape.fromShapeId && idMap.has(newShape.fromShapeId)) {
        newShape.fromShapeId = idMap.get(newShape.fromShapeId);
      }
      if (newShape.toShapeId && idMap.has(newShape.toShapeId)) {
        newShape.toShapeId = idMap.get(newShape.toShapeId);
      }
    }

    addLocalShape(newShape);
    newSelections.add(newShape.id);
    
    if (state.connectionState === 'connected') {
      sendShapeAdd(newShape);
    }
  }

  // Switch selection to pasted items
  state.selectedIds.clear();
  for (const id of newSelections) {
    state.selectedIds.add(id);
  }
  
  updateSidebarProperties();
  selectionActions.style.display = 'block';
  state.setDirty();
  showToast(`Pasted ${newSelections.size} shapes`, 'info');
}

function duplicateSelection() {
  copySelection();
  pasteSelection();
}

function deleteSelection() {
  if (state.selectedIds.size === 0) return;

  pushHistory();
  const count = state.selectedIds.size;
  
  for (const id of [...state.selectedIds]) {
    if (!state.shapesMap.has(id)) continue;
    const deletedIds = deleteLocalShape(id);
    if (state.connectionState === 'connected') {
      for (const delId of deletedIds) {
        sendShapeDelete(delId);
      }
    }
  }
  
  state.selectedIds.clear();
  selectionActions.style.display = 'none';
  state.setDirty();
  showToast(`Deleted ${count} shapes`, 'info');
}

// Sidebar updates for styling panel properties
function updateSidebarProperties() {
  if (state.selectedIds.size === 0) return;

  // Show/Expand properties panel on mobile/tablet <= 1400px when shapes are selected
  const propertiesPanel = document.getElementById('propertiesPanel');
  if (propertiesPanel && window.innerWidth <= 1400) {
    propertiesPanel.classList.remove('collapsed');
    const btnOpenProperties = document.getElementById('btnOpenProperties');
    if (btnOpenProperties) {
      btnOpenProperties.classList.remove('visible');
    }
  }

  // Read properties of the first selected shape to sync controls
  const selectedId = [...state.selectedIds][0];
  const shape = state.shapesMap.get(selectedId);
  if (!shape) return;

  // Sync stroke color swatches
  const strokeSwatches = strokePalette.querySelectorAll('.color-swatch');
  strokeSwatches.forEach(sw => {
    if (sw.getAttribute('data-color') === shape.strokeColor) {
      sw.classList.add('active');
    } else {
      sw.classList.remove('active');
    }
  });

  if (clipartColorPalette) {
    const clipartSwatches = clipartColorPalette.querySelectorAll('.color-swatch');
    clipartSwatches.forEach(sw => {
      if (sw.getAttribute('data-color') === shape.strokeColor) {
        sw.classList.add('active');
      } else {
        sw.classList.remove('active');
      }
    });
  }

  if (strokeCustomColor) {
    strokeCustomColor.value = shape.strokeColor;
  }
  if (clipartCustomColor) {
    clipartCustomColor.value = shape.strokeColor;
  }

  // Sync fill styles
  const fillBtns = propertiesPanel.querySelectorAll('.fill-style-options .btn');
  fillBtns.forEach(btn => {
    if (btn.getAttribute('data-fill') === shape.fillStyle) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Sync stroke widths
  const widthBtns = propertiesPanel.querySelectorAll('.stroke-width-options .btn');
  widthBtns.forEach(btn => {
    if (Number(btn.getAttribute('data-width')) === shape.strokeWidth) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Sync stroke styles
  const styleBtns = propertiesPanel.querySelectorAll('.stroke-style-options .btn');
  styleBtns.forEach(btn => {
    if (btn.getAttribute('data-style') === shape.strokeStyle) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });

  // Sync opacity
  const pct = Math.round(shape.opacity * 100);
  opacitySlider.value = pct;
  opacityValueDisplay.innerText = `${pct}%`;
  
  // Sync fill color palette panel visibility
  if (shape.fillStyle !== 'none') {
    fillPalette.style.display = 'grid';
    const fillSwatches = fillPalette.querySelectorAll('.color-swatch');
    fillSwatches.forEach(sw => {
      if (sw.getAttribute('data-color') === shape.fillColor) {
        sw.classList.add('active');
      } else {
        sw.classList.remove('active');
      }
    });
  } else {
    fillPalette.style.display = 'none';
  }

  // Show/hide pen connector arrow style picker
  const penConnectorStyleSection = document.getElementById('penConnectorStyleSection');
  if (penConnectorStyleSection) {
    if (shape.type === 'penconnector') {
      penConnectorStyleSection.style.display = 'block';
      // Sync start arrow style
      document.querySelectorAll('#startArrowStyleOptions .arrow-style-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-style') === (shape.startArrowStyle || 'arrow'));
      });
      // Sync end arrow style
      document.querySelectorAll('#endArrowStyleOptions .arrow-style-btn').forEach(btn => {
        btn.classList.toggle('active', btn.getAttribute('data-style') === (shape.endArrowStyle || 'arrow'));
      });
    } else {
      penConnectorStyleSection.style.display = 'none';
    }
  }
}

// Modify styling parameters for selection shapes
function modifySelectedStyles(key, value) {
  if (state.selectedIds.size === 0) return;

  pushHistory();
  for (const id of state.selectedIds) {
    const shape = state.shapesMap.get(id);
    if (shape) {
      shape[key] = value;
      updateLocalShape(shape);
      if (state.connectionState === 'connected') {
        sendShapeUpdate(shape);
      }
    }
  }
  state.setDirty();
}

// Sync stroke color UI across all panels
function updateStrokeColor(color, sourceElement) {
  state.strokeColor = color;

  // Sync strokePalette swatches
  if (strokePalette) {
    const strokeSwatches = strokePalette.querySelectorAll('.color-swatch');
    strokeSwatches.forEach(sw => {
      if (sw.getAttribute('data-color') === color) {
        sw.classList.add('active');
      } else {
        sw.classList.remove('active');
      }
    });
  }

  // Sync clipartColorPalette swatches
  if (clipartColorPalette) {
    const clipartSwatches = clipartColorPalette.querySelectorAll('.color-swatch');
    clipartSwatches.forEach(sw => {
      if (sw.getAttribute('data-color') === color) {
        sw.classList.add('active');
      } else {
        sw.classList.remove('active');
      }
    });
  }

  // Sync inputs
  if (strokeCustomColor && sourceElement !== strokeCustomColor) {
    strokeCustomColor.value = color;
  }
  if (clipartCustomColor && sourceElement !== clipartCustomColor) {
    clipartCustomColor.value = color;
  }

  // Modify styles if shapes are selected
  if (state.selectedIds.size > 0) {
    modifySelectedStyles('strokeColor', color);
  }
}

// Setup GUI UI Event Actions
function setupUIEvents() {
  // Tool buttons clicking
  const toolBtns = toolbar.querySelectorAll('.tool-btn[data-tool]');
  toolBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      selectTool(btn.getAttribute('data-tool'));
    });
  });

  // Toggle Clipart Panel Button
  if (btnToggleClipart) {
    btnToggleClipart.addEventListener('click', () => {
      if (state.currentTool === 'clipart') {
        selectTool('select');
      } else {
        selectTool('clipart');
      }
    });
  }

  // Image Upload Button Trigger
  btnUploadImage.addEventListener('click', () => {
    imageInput.click();
  });

  imageInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        // Place image in center of viewport
        const centerPos = screenToCanvas(window.innerWidth / 2, window.innerHeight / 2);
        
        pushHistory();
        const imgShape = createShape('image', centerPos.x - 150, centerPos.y - 150, {
          width: 300,
          height: 300,
          imgSrc: event.target.result,
          opacity: state.opacity
        });

        addLocalShape(imgShape);
        if (state.connectionState === 'connected') {
          sendShapeAdd(imgShape);
        }

        // Select the newly added image
        selectTool('select');
        state.selectedIds.add(imgShape.id);
        updateSidebarProperties();
        selectionActions.style.display = 'block';
        state.setDirty();

        // Reset file input value
        imageInput.value = '';
      };
      reader.readAsDataURL(file);
    }
  });

  // Stroke Color Swatches
  strokePalette.addEventListener('click', (e) => {
    const swatch = e.target.closest('.color-swatch[data-color]');
    if (swatch) {
      const color = swatch.getAttribute('data-color');
      updateStrokeColor(color, swatch);
    }
  });

  strokeCustomColor.addEventListener('input', (e) => {
    const color = e.target.value;
    updateStrokeColor(color, strokeCustomColor);
  });

  // Clipart Color Swatches
  if (clipartColorPalette) {
    clipartColorPalette.addEventListener('click', (e) => {
      const swatch = e.target.closest('.color-swatch[data-color]');
      if (swatch) {
        const color = swatch.getAttribute('data-color');
        updateStrokeColor(color, swatch);
      }
    });
  }

  if (clipartCustomColor) {
    clipartCustomColor.addEventListener('input', (e) => {
      const color = e.target.value;
      updateStrokeColor(color, clipartCustomColor);
    });
  }

  // Laser Color Swatches
  const laserPalette = document.getElementById('laserPalette');
  if (laserPalette) {
    laserPalette.addEventListener('click', (e) => {
      const swatch = e.target.closest('.color-swatch[data-color]');
      if (swatch) {
        const color = swatch.getAttribute('data-color');
        state.laserColor = color;
        // Update active class
        laserPalette.querySelectorAll('.color-swatch').forEach(sw => {
          if (sw === swatch) {
            sw.classList.add('active');
            sw.style.border = '1px solid var(--border-hover)';
          } else {
            sw.classList.remove('active');
            sw.style.border = '1px solid var(--border-color)';
          }
        });
      }
    });
  }

  // Fill Style Toggles
  const fillBtns = propertiesPanel.querySelectorAll('.fill-style-options .btn');
  fillBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const fillStyle = btn.getAttribute('data-fill');
      state.fillStyle = fillStyle;

      fillBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (fillStyle !== 'none') {
        fillPalette.style.display = 'grid';
        if (state.fillColor === 'transparent') {
          state.fillColor = state.strokeColor;
        }
      } else {
        fillPalette.style.display = 'none';
      }

      if (state.selectedIds.size > 0) {
        modifySelectedStyles('fillStyle', fillStyle);
        if (fillStyle !== 'none') {
          modifySelectedStyles('fillColor', state.fillColor);
        }
      }
      state.setDirty();
    });
  });

  // Fill Color Swatches
  fillPalette.addEventListener('click', (e) => {
    const swatch = e.target.closest('.color-swatch[data-color]');
    if (swatch) {
      const color = swatch.getAttribute('data-color');
      state.fillColor = color;

      fillPalette.querySelectorAll('.color-swatch').forEach(sw => sw.classList.remove('active'));
      swatch.classList.add('active');

      if (state.selectedIds.size > 0) {
        modifySelectedStyles('fillColor', color);
      }
    }
  });

  fillCustomColor.addEventListener('input', (e) => {
    const color = e.target.value;
    state.fillColor = color;
    fillPalette.querySelectorAll('.color-swatch').forEach(sw => sw.classList.remove('active'));
    if (state.selectedIds.size > 0) {
      modifySelectedStyles('fillColor', color);
    }
  });

  // Stroke Width Selection
  const widthBtns = propertiesPanel.querySelectorAll('.stroke-width-options .btn');
  widthBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const width = Number(btn.getAttribute('data-width'));
      state.strokeWidth = width;

      widthBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (state.selectedIds.size > 0) {
        modifySelectedStyles('strokeWidth', width);
      }
    });
  });

  // Stroke Dash Styles
  const styleBtns = propertiesPanel.querySelectorAll('.stroke-style-options .btn');
  styleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const styleName = btn.getAttribute('data-style');
      state.strokeStyle = styleName;

      styleBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      if (state.selectedIds.size > 0) {
        modifySelectedStyles('strokeStyle', styleName);
      }
    });
  });

  // Opacity Slider
  opacitySlider.addEventListener('input', (e) => {
    const val = Number(e.target.value);
    opacityValueDisplay.innerText = `${val}%`;
    const opacity = val / 100;
    state.opacity = opacity;

    if (state.selectedIds.size > 0) {
      modifySelectedStyles('opacity', opacity);
    }
  });

  // Selection actions: layers front/back
  document.getElementById('btnBringToFront').addEventListener('click', () => {
    if (state.selectedIds.size === 0) return;
    pushHistory();
    // Sort array keeping selected shapes at front/end of shapes list
    const selected = state.shapes.filter(s => state.selectedIds.has(s.id));
    const unselected = state.shapes.filter(s => !state.selectedIds.has(s.id));
    
    updateShapesList([...unselected, ...selected]);
    
    // Broadcast updates
    if (state.connectionState === 'connected') {
      selected.forEach(s => sendShapeUpdate(s));
    }
    showToast('Brought selections to front', 'info');
  });

  document.getElementById('btnSendToBack').addEventListener('click', () => {
    if (state.selectedIds.size === 0) return;
    pushHistory();
    const selected = state.shapes.filter(s => state.selectedIds.has(s.id));
    const unselected = state.shapes.filter(s => !state.selectedIds.has(s.id));
    
    updateShapesList([...selected, ...unselected]);

    // Broadcast updates
    if (state.connectionState === 'connected') {
      selected.forEach(s => sendShapeUpdate(s));
    }
    showToast('Sent selections to back', 'info');
  });

  // Duplicate button
  document.getElementById('btnDuplicate').addEventListener('click', duplicateSelection);

  // Delete Selection button
  document.getElementById('btnDeleteSelected').addEventListener('click', deleteSelection);

  // Viewport Zooming Controls
  btnZoomIn.addEventListener('click', () => {
    state.zoom = Math.min(10, state.zoom * 1.2);
    state.setDirty();
    updateZoomUI();
  });

  btnZoomOut.addEventListener('click', () => {
    state.zoom = Math.max(0.1, state.zoom / 1.2);
    state.setDirty();
    updateZoomUI();
  });

  btnResetZoom.addEventListener('click', () => {
    state.zoom = 1.0;
    state.panX = 0;
    state.panY = 0;
    state.setDirty();
    updateZoomUI();
  });

  zoomVal.addEventListener('click', () => {
    state.zoom = 1.0;
    state.panX = 0;
    state.panY = 0;
    state.setDirty();
    updateZoomUI();
  });

  // Grid type toggling
  btnGridToggle.addEventListener('click', () => {
    const modes = ['dots', 'grid', 'none'];
    const currIndex = modes.indexOf(state.gridMode);
    const nextIndex = (currIndex + 1) % modes.length;
    state.gridMode = modes[nextIndex];
    state.setDirty();
    showToast(`Grid: ${state.gridMode.toUpperCase()}`, 'info');
  });

  // Dark/Light theme toggling
  btnThemeToggle.addEventListener('click', () => {
    const html = document.documentElement;
    const isDark = html.getAttribute('data-theme') === 'dark';
    const nextTheme = isDark ? 'light' : 'dark';
    
    html.setAttribute('data-theme', nextTheme);
    state.theme = nextTheme;
    
    // Toggle sun/moon icons
    const sun = btnThemeToggle.querySelector('.theme-icon-sun');
    const moon = btnThemeToggle.querySelector('.theme-icon-moon');
    if (nextTheme === 'light') {
      sun.style.display = 'none';
      moon.style.display = 'block';
    } else {
      sun.style.display = 'block';
      moon.style.display = 'none';
    }
    
    state.setDirty();
  });

  // Undo / Redo Click actions
  btnUndo.addEventListener('click', undo);
  btnRedo.addEventListener('click', redo);

  // Clear Canvas trigger
  btnClearBoard.addEventListener('click', () => {
    if (confirm('Clear the entire whiteboard canvas? This action cannot be undone.')) {
      pushHistory();
      clearLocalShapes();
      if (state.connectionState === 'connected') {
        sendClearBoard();
      }
      showToast('Canvas cleared', 'info');
    }
  });

  // Double Click Text Editor triggers
  canvas.addEventListener('dblclick', (e) => {
    if (state.currentTool !== 'select') return;
    
    const canvasPos = screenToCanvas(e.clientX, e.clientY);
    
    // Check if we hit a text/sticky shape to edit
    let editTarget = null;
    for (let i = state.shapes.length - 1; i >= 0; i--) {
      const s = state.shapes[i];
      if ((s.type === 'text' || s.type === 'sticky') && isPointInShape(canvasPos.x, canvasPos.y, s, state.shapesMap)) {
        editTarget = s;
        break;
      }
    }

    if (editTarget) {
      startInlineEditing(editTarget);
    } else {
      // Double click on empty space spawns a new text shape
      pushHistory();
      const newText = createShape('text', canvasPos.x, canvasPos.y, {
        strokeColor: state.strokeColor,
        text: '',
        fontSize: 18 + (state.strokeWidth * 2),
        width: 200,
        height: 28,
        opacity: state.opacity
      });

      addLocalShape(newText);
      if (state.connectionState === 'connected') {
        sendShapeAdd(newText);
      }
      startInlineEditing(newText);
    }
  });

  // Help menu trigger
  btnShowHelp.addEventListener('click', () => helpModal.classList.add('active'));
  btnCloseHelpModal.addEventListener('click', () => helpModal.classList.remove('remove') || helpModal.classList.remove('active'));

  // Collaboration Modal toggle triggers
  btnShowCollabModal.addEventListener('click', () => collabModal.classList.add('active'));
  btnCloseCollabModal.addEventListener('click', () => collabModal.classList.remove('active'));
  
  // Close Modals on overlay click
  [collabModal, helpModal].forEach(modal => {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  });

  btnGenerateRoomId.addEventListener('click', () => {
    roomInput.value = Math.random().toString(36).substring(2, 8) + '-' + Math.random().toString(36).substring(2, 8);
  });

  btnJoinRoom.addEventListener('click', () => {
    const roomId = roomInput.value.trim();
    const nickname = usernameInput.value.trim();
    if (!roomId) {
      showToast('Room ID cannot be empty', 'warning');
      return;
    }
    
    // Connect WebSocket
    connectWebSocket(roomId, nickname);
    collabModal.classList.remove('active');
  });

  btnLeaveCollab.addEventListener('click', () => {
    disconnectWebSocket();
    collabModal.classList.remove('active');
    btnLeaveCollab.style.display = 'none';
  });

  // Copy share invite link
  btnCopyInvite.addEventListener('click', () => {
    const inviteUrl = `${window.location.origin}${window.location.pathname}?room=${state.roomId}`;
    navigator.clipboard.writeText(inviteUrl).then(() => {
      showToast('Invite link copied to clipboard!', 'success');
    }).catch(err => {
      console.error('Copy link failed:', err);
    });
  });

  // Export Drops
  btnExportMenu.addEventListener('mouseenter', () => exportDropdown.classList.add('active'));
  btnExportMenu.addEventListener('mouseleave', () => setTimeout(() => {
    if (!exportDropdown.matches(':hover')) {
      exportDropdown.classList.remove('active');
    }
  }, 300));
  
  exportDropdown.addEventListener('mouseleave', () => exportDropdown.classList.remove('active'));

  btnExportPNG.addEventListener('click', exportToPNG);
  btnExportSVG.addEventListener('click', exportToSVG);
  btnSaveJSON.addEventListener('click', saveProjectJSON);
  btnLoadJSON.addEventListener('change', loadProjectJSON);

  // Multi-Board Add Board Button
  const btnAddBoard = document.getElementById('btnAddBoard');
  if (btnAddBoard) {
    btnAddBoard.addEventListener('click', () => {
      createBoard();
      renderBoardTabs();
      updateSelectionMenu();
    });
  }

  // Grid dropdown toggle button
  if (btnGridToggle) {
    btnGridToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      const gridDropdown = document.getElementById('gridDropdown');
      if (gridDropdown) {
        gridDropdown.classList.toggle('active');
      }
    });
  }

  // Grid dropdown items selection
  const gridDropdown = document.getElementById('gridDropdown');
  if (gridDropdown) {
    const gridItems = gridDropdown.querySelectorAll('.dropdown-item');
    gridItems.forEach(item => {
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        const mode = item.getAttribute('data-grid');
        state.gridMode = mode;
        updateGridDropdownUI();
        state.setDirty();
        gridDropdown.classList.remove('active');
        showToast(`Grid: ${mode.toUpperCase()}`, 'info');
      });
    });
  }

  // Shape tool trigger and popover display toggle
  const toolShape = document.getElementById('tool-shape');
  if (toolShape) {
    toolShape.addEventListener('click', (e) => {
      e.stopPropagation();
      selectTool('shape');
      const popover = document.getElementById('shapePickerPopover');
      if (popover) {
        popover.classList.toggle('active');
      }
    });
  }

  // Shape picker button selection clicks
  const shapePickerBtns = document.querySelectorAll('.shape-picker-btn');
  shapePickerBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const shapeType = btn.getAttribute('data-shape');
      state.activeShapeType = shapeType;
      
      shapePickerBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      
      // Update active shape icon on the tool-shape button
      const activeShapeIcon = document.getElementById('active-shape-icon');
      if (activeShapeIcon) {
        const clickedSvg = btn.querySelector('svg');
        if (clickedSvg) {
          activeShapeIcon.innerHTML = clickedSvg.innerHTML;
          activeShapeIcon.setAttribute('viewBox', clickedSvg.getAttribute('viewBox') || '0 0 24 24');
        }
      }
      
      selectTool('shape');
      
      // Close shape picker popover
      const popover = document.getElementById('shapePickerPopover');
      if (popover) {
        popover.classList.remove('active');
      }
    });
  });

  // Floating Context Menu Actions
  const ctxBringToFront = document.getElementById('ctxBringToFront');
  if (ctxBringToFront) {
    ctxBringToFront.addEventListener('click', () => {
      document.getElementById('btnBringToFront').click();
      updateSelectionMenu();
    });
  }

  const ctxSendToBack = document.getElementById('ctxSendToBack');
  if (ctxSendToBack) {
    ctxSendToBack.addEventListener('click', () => {
      document.getElementById('btnSendToBack').click();
      updateSelectionMenu();
    });
  }

  const ctxDuplicate = document.getElementById('ctxDuplicate');
  if (ctxDuplicate) {
    ctxDuplicate.addEventListener('click', () => {
      duplicateSelection();
      updateSelectionMenu();
    });
  }

  const ctxDelete = document.getElementById('ctxDelete');
  if (ctxDelete) {
    ctxDelete.addEventListener('click', () => {
      deleteSelection();
      updateSelectionMenu();
    });
  }

  // Document clicks to auto-close popovers/menus
  document.addEventListener('click', (e) => {
    const shapePickerPopover = document.getElementById('shapePickerPopover');
    const toolShapeBtn = document.getElementById('tool-shape');
    if (shapePickerPopover && shapePickerPopover.classList.contains('active')) {
      if (!shapePickerPopover.contains(e.target) && (!toolShapeBtn || !toolShapeBtn.contains(e.target))) {
        shapePickerPopover.classList.remove('active');
      }
    }

    const gridMenu = document.getElementById('gridDropdown');
    if (gridMenu && gridMenu.classList.contains('active')) {
      if (!gridMenu.contains(e.target) && (!btnGridToggle || !btnGridToggle.contains(e.target))) {
        gridMenu.classList.remove('active');
      }
    }
  });

  // === New Feature Wiring ===

  // Fullscreen Toggle
  const btnFullscreen = document.getElementById('btnFullscreen');
  if (btnFullscreen) {
    btnFullscreen.addEventListener('click', toggleFullscreen);
  }

  // Canvas Background Color Picker
  const canvasBgColor = document.getElementById('canvasBgColor');
  const btnCanvasBg = document.getElementById('btnCanvasBg');
  if (btnCanvasBg && canvasBgColor) {
    btnCanvasBg.addEventListener('click', () => canvasBgColor.click());
    canvasBgColor.addEventListener('input', (e) => {
      state.canvasBgColor = e.target.value;
      state.setDirty();
    });
  }

  // PDF Export
  const btnExportPDF = document.getElementById('btnExportPDF');
  if (btnExportPDF) {
    btnExportPDF.addEventListener('click', exportToPDF);
  }

  // Context Menu Opacity Slider
  const ctxOpacity = document.getElementById('ctxOpacity');
  if (ctxOpacity) {
    ctxOpacity.addEventListener('input', (e) => {
      const val = parseInt(e.target.value) / 100;
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape) {
          shape.opacity = val;
          updateLocalShape(shape);
          if (state.connectionState === 'connected') sendShapeUpdate(shape);
        }
      }
      state.setDirty();
    });
  }

  // Typography controls (Bold / Italic / Underline)
  const ctxBold = document.getElementById('ctxBold');
  if (ctxBold) {
    ctxBold.addEventListener('click', () => {
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape && (shape.type === 'text' || shape.type === 'sticky')) {
          shape.fontWeight = shape.fontWeight === 'bold' ? 'normal' : 'bold';
          updateLocalShape(shape);
          if (state.connectionState === 'connected') sendShapeUpdate(shape);
        }
      }
      state.setDirty();
    });
  }

  const ctxItalic = document.getElementById('ctxItalic');
  if (ctxItalic) {
    ctxItalic.addEventListener('click', () => {
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape && (shape.type === 'text' || shape.type === 'sticky')) {
          shape.fontStyle = shape.fontStyle === 'italic' ? 'normal' : 'italic';
          updateLocalShape(shape);
          if (state.connectionState === 'connected') sendShapeUpdate(shape);
        }
      }
      state.setDirty();
    });
  }

  const ctxUnderline = document.getElementById('ctxUnderline');
  if (ctxUnderline) {
    ctxUnderline.addEventListener('click', () => {
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape && (shape.type === 'text' || shape.type === 'sticky')) {
          shape.textDecoration = shape.textDecoration === 'underline' ? 'none' : 'underline';
          updateLocalShape(shape);
          if (state.connectionState === 'connected') sendShapeUpdate(shape);
        }
      }
      state.setDirty();
    });
  }

  // Text alignment
  ['ctxAlignLeft', 'ctxAlignCenter', 'ctxAlignRight'].forEach(btnId => {
    const btn = document.getElementById(btnId);
    if (btn) {
      btn.addEventListener('click', () => {
        const align = btnId.replace('ctxAlign', '').toLowerCase();
        for (const id of state.selectedIds) {
          const shape = state.shapesMap.get(id);
          if (shape && (shape.type === 'text' || shape.type === 'sticky')) {
            shape.textAlign = align;
            updateLocalShape(shape);
            if (state.connectionState === 'connected') sendShapeUpdate(shape);
          }
        }
        state.setDirty();
      });
    }
  });

  // Font Size +/- controls
  const ctxFontPlus = document.getElementById('ctxFontPlus');
  const ctxFontMinus = document.getElementById('ctxFontMinus');
  const ctxFontSizeVal = document.getElementById('ctxFontSizeVal');
  if (ctxFontPlus) {
    ctxFontPlus.addEventListener('click', () => {
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape && (shape.type === 'text' || shape.type === 'sticky')) {
          shape.fontSize = Math.min(120, (shape.fontSize || 16) + 2);
          if (ctxFontSizeVal) ctxFontSizeVal.textContent = shape.fontSize;
          updateLocalShape(shape);
          if (state.connectionState === 'connected') sendShapeUpdate(shape);
        }
      }
      state.setDirty();
    });
  }
  if (ctxFontMinus) {
    ctxFontMinus.addEventListener('click', () => {
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape && (shape.type === 'text' || shape.type === 'sticky')) {
          shape.fontSize = Math.max(8, (shape.fontSize || 16) - 2);
          if (ctxFontSizeVal) ctxFontSizeVal.textContent = shape.fontSize;
          updateLocalShape(shape);
          if (state.connectionState === 'connected') sendShapeUpdate(shape);
        }
      }
      state.setDirty();
    });
  }

  // Sticky color dots in context menu
  document.querySelectorAll('.ctx-color-dot[data-sticky-color]').forEach(dot => {
    dot.addEventListener('click', () => {
      const color = dot.getAttribute('data-sticky-color');
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape && shape.type === 'sticky') {
          shape.fillColor = color;
          updateLocalShape(shape);
          if (state.connectionState === 'connected') sendShapeUpdate(shape);
        }
      }
      document.querySelectorAll('.ctx-color-dot').forEach(d => d.classList.remove('active'));
      dot.classList.add('active');
      state.setDirty();
    });
  });

  // Sticky color swatches in properties panel
  document.querySelectorAll('.sticky-color-swatch[data-sticky-color]').forEach(swatch => {
    swatch.addEventListener('click', () => {
      const color = swatch.getAttribute('data-sticky-color');
      state.fillColor = color;
      document.querySelectorAll('.sticky-color-swatch').forEach(s => s.classList.remove('active'));
      swatch.classList.add('active');
      // Update selected sticky if any
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape && shape.type === 'sticky') {
          shape.fillColor = color;
          updateLocalShape(shape);
          if (state.connectionState === 'connected') sendShapeUpdate(shape);
        }
      }
      state.setDirty();
    });
  });

  // --- Pen Connector: start arrow style ---
  document.querySelectorAll('#startArrowStyleOptions .arrow-style-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const styleVal = btn.getAttribute('data-style');
      state.penConnectorStartStyle = styleVal;
      document.querySelectorAll('#startArrowStyleOptions .arrow-style-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      pushHistory();
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape && shape.type === 'penconnector') {
          shape.startArrowStyle = styleVal;
          updateLocalShape(shape);
          if (state.connectionState === 'connected') sendShapeUpdate(shape);
        }
      }
      state.setDirty();
    });
  });

  // --- Pen Connector: end arrow style ---
  document.querySelectorAll('#endArrowStyleOptions .arrow-style-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const styleVal = btn.getAttribute('data-style');
      state.penConnectorEndStyle = styleVal;
      document.querySelectorAll('#endArrowStyleOptions .arrow-style-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      pushHistory();
      for (const id of state.selectedIds) {
        const shape = state.shapesMap.get(id);
        if (shape && shape.type === 'penconnector') {
          shape.endArrowStyle = styleVal;
          updateLocalShape(shape);
          if (state.connectionState === 'connected') sendShapeUpdate(shape);
        }
      }
      state.setDirty();
    });
  });
}


// Update viewport Zoom indicator
function updateZoomUI() {
  zoomVal.innerText = `${Math.round(state.zoom * 100)}%`;
}

// Update collaborative status panel UI
function updateCollabUI() {
  if (state.connectionState === 'connected') {
    connIndicator.className = 'connection-indicator connected';
    connText.innerText = 'Connected';
    roomIdDisplay.innerText = state.roomId;
    roomDetails.style.display = 'flex';
    // Show standalone invite button (visible on mobile even when room-details is hidden)
    if (btnCopyInvite) btnCopyInvite.style.display = 'flex';
    btnLeaveCollab.style.display = 'block';
    
    // Change Collaborate button text
    btnShowCollabModal.querySelector('span').innerText = 'Connected';
  } else if (state.connectionState === 'connecting') {
    connIndicator.className = 'connection-indicator connecting';
    connText.innerText = 'Connecting...';
    roomDetails.style.display = 'none';
    if (btnCopyInvite) btnCopyInvite.style.display = 'none';
    btnShowCollabModal.querySelector('span').innerText = 'Connecting...';
  } else {
    connIndicator.className = 'connection-indicator offline';
    connText.innerText = 'Offline Mode';
    roomDetails.style.display = 'none';
    if (btnCopyInvite) btnCopyInvite.style.display = 'none';
    btnShowCollabModal.querySelector('span').innerText = 'Collaborate';
  }
}

// Toggle Fullscreen Mode
function toggleFullscreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen().then(() => {
      state.isFullscreen = true;
      showToast('Entered fullscreen mode', 'info');
    }).catch(() => {
      showToast('Fullscreen not supported', 'warning');
    });
  } else {
    document.exitFullscreen().then(() => {
      state.isFullscreen = false;
      showToast('Exited fullscreen mode', 'info');
    });
  }
}

// Export as PDF matching the exact viewport canvas size
function exportToPDF() {
  if (state.shapes.length === 0) {
    showToast('Canvas is empty, cannot export', 'warning');
    return;
  }
  if (!window.jspdf) {
    showToast('PDF library loading... Please try again in a moment.', 'warning');
    return;
  }

  showToast('Generating PDF export...', 'info');

  // Match the canvas screen size (visible viewport)
  const exportW = window.innerWidth;
  const exportH = window.innerHeight;

  // Create offscreen canvas
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = exportW;
  exportCanvas.height = exportH;
  const exportCtx = exportCanvas.getContext('2d');

  // Fill background according to current state/theme
  const defaultBg = state.theme === 'dark' ? '#0d1117' : '#ffffff';
  exportCtx.fillStyle = state.canvasBgColor || defaultBg;
  exportCtx.fillRect(0, 0, exportW, exportH);

  // Draw all shapes onto offscreen canvas
  Promise.all([
    import('./shapes.js'),
    import('./renderer.js')
  ]).then(([shapesModule, rendererModule]) => {
    // Render the grid onto the offscreen canvas
    rendererModule.drawGrid(exportCtx, exportW, exportH);

    // Apply the exact zoom and pan camera transforms
    exportCtx.save();
    exportCtx.translate(state.panX, state.panY);
    exportCtx.scale(state.zoom, state.zoom);

    // Draw all shapes
    for (const shape of state.shapes) {
      shapesModule.drawShape(exportCtx, shape, rendererModule.imageCache, state.shapesMap);
    }

    // Draw active drawing shape if any (so the user gets exactly what's on screen)
    if (state.activeDrawingShape) {
      shapesModule.drawShape(exportCtx, state.activeDrawingShape, rendererModule.imageCache, state.shapesMap);
    }

    exportCtx.restore();

    const imgData = exportCanvas.toDataURL('image/png');
    const { jsPDF } = window.jspdf;
    
    // Construct PDF with custom page size matching canvas dimensions (in points)
    const pdf = new jsPDF({
      orientation: exportW > exportH ? 'l' : 'p',
      unit: 'pt',
      format: [exportW, exportH]
    });
    
    pdf.addImage(imgData, 'PNG', 0, 0, exportW, exportH);
    pdf.save(`whiteboard-${state.roomId}-${Date.now()}.pdf`);
    showToast('Exported PDF successfully', 'success');
  }).catch(err => {
    console.error('Error generating PDF:', err);
    showToast('Failed to export PDF', 'error');
  });
}

// Export as PNG image file
function exportToPNG() {
  if (state.shapes.length === 0) {
    showToast('Canvas is empty, cannot export', 'warning');
    return;
  }

  // Calculate strict bounding box of all shapes
  let minX = Infinity, minY = Infinity;
  let maxX = -Infinity, maxY = -Infinity;

  for (const shape of state.shapes) {
    const bounds = getShapeBounds(shape);
    minX = Math.min(minX, bounds.minX);
    minY = Math.min(minY, bounds.minY);
    maxX = Math.max(maxX, bounds.maxX);
    maxY = Math.max(maxY, bounds.maxY);
  }

  // Padding
  const padding = 20;
  minX -= padding;
  minY -= padding;
  maxX += padding;
  maxY += padding;

  const exportW = maxX - minX;
  const exportH = maxY - minY;

  // Create offscreen canvas
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = exportW;
  exportCanvas.height = exportH;
  const exportCtx = exportCanvas.getContext('2d');

  // Fill background
  exportCtx.fillStyle = state.theme === 'dark' ? '#0d1117' : '#ffffff';
  exportCtx.fillRect(0, 0, exportW, exportH);

  // Set transform offset relative to min bounding box
  exportCtx.translate(-minX, -minY);

  // Draw all shapes onto offscreen canvas
  Promise.all([
    import('./shapes.js'),
    import('./renderer.js')
  ]).then(([shapesModule, rendererModule]) => {
    for (const shape of state.shapes) {
      shapesModule.drawShape(exportCtx, shape, rendererModule.imageCache, state.shapesMap);
    }

    // Trigger file download
    const link = document.createElement('a');
    link.download = `whiteboard-${state.roomId}-${Date.now()}.png`;
    link.href = exportCanvas.toDataURL('image/png');
    link.click();
    showToast('Exported PNG successfully', 'success');
  });
}

// Export as vector SVG file
function exportToSVG() {
  if (state.shapes.length === 0) {
    showToast('Canvas is empty, cannot export', 'warning');
    return;
  }

  // Calculate union bounding box of all shapes
  let minX = Infinity, minY = Infinity;
  let maxX = -Infinity, maxY = -Infinity;

  for (const shape of state.shapes) {
    const bounds = getShapeBounds(shape);
    minX = Math.min(minX, bounds.minX);
    minY = Math.min(minY, bounds.minY);
    maxX = Math.max(maxX, bounds.maxX);
    maxY = Math.max(maxY, bounds.maxY);
  }

  const padding = 20;
  minX -= padding;
  minY -= padding;
  maxX += padding;
  maxY += padding;

  const exportW = maxX - minX;
  const exportH = maxY - minY;

  let svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${minX} ${minY} ${exportW} ${exportH}" width="${exportW}" height="${exportH}">\n`;
  
  // Background rect
  const bg = state.theme === 'dark' ? '#0d1117' : '#ffffff';
  svgContent += `  <rect x="${minX}" y="${minY}" width="${exportW}" height="${exportH}" fill="${bg}" />\n`;

  // Draw shapes to SVG elements
  for (const shape of state.shapes) {
    const opacity = shape.opacity !== undefined ? shape.opacity : 1.0;
    const stroke = shape.strokeColor;
    const fill = shape.fillStyle === 'none' ? 'none' : (shape.fillStyle === 'semi' ? hexToRgba(shape.strokeColor, 0.2) : (shape.fillColor !== 'transparent' ? shape.fillColor : shape.strokeColor));
    const width = shape.strokeWidth;
    let dash = '';
    if (shape.strokeStyle === 'dashed') dash = ` stroke-dasharray="${width * 3}, ${width * 2}"`;
    if (shape.strokeStyle === 'dotted') dash = ` stroke-dasharray="1, ${width * 2}"`;

    let rotationAttr = '';
    if (shape.rotation && shape.rotation !== 0) {
      const center = getShapeCenter(shape);
      rotationAttr = ` transform="rotate(${shape.rotation * 180 / Math.PI} ${center.x} ${center.y})"`;
    }

    if (shape.type === 'rectangle') {
      svgContent += `  <rect x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}" stroke="${stroke}" fill="${fill}" stroke-width="${width}" opacity="${opacity}"${dash}${rotationAttr} />\n`;
    } 
    
    else if (shape.type === 'ellipse') {
      const rx = Math.abs(shape.width / 2);
      const ry = Math.abs(shape.height / 2);
      const cx = shape.x + shape.width / 2;
      const cy = shape.y + shape.height / 2;
      svgContent += `  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke="${stroke}" fill="${fill}" stroke-width="${width}" opacity="${opacity}"${dash}${rotationAttr} />\n`;
    } 
    
    else if (shape.type === 'line') {
      svgContent += `  <line x1="${shape.x}" y1="${shape.y}" x2="${shape.x + shape.width}" y2="${shape.y + shape.height}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"${dash}${rotationAttr} />\n`;
    } 
    
    else if (shape.type === 'arrow') {
      const x2 = shape.x + shape.width;
      const y2 = shape.y + shape.height;
      svgContent += `  <line x1="${shape.x}" y1="${shape.y}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"${rotationAttr} />\n`;
      // Draw arrowhead triangle
      const angle = Math.atan2(shape.height, shape.width);
      const arrowSize = Math.max(10, shape.strokeWidth * 3.5);
      const x3 = x2 - arrowSize * Math.cos(angle - Math.PI / 6);
      const y3 = y2 - arrowSize * Math.sin(angle - Math.PI / 6);
      const x4 = x2 - arrowSize * Math.cos(angle + Math.PI / 6);
      const y4 = y2 - arrowSize * Math.sin(angle + Math.PI / 6);
      svgContent += `  <polygon points="${x2},${y2} ${x3},${y3} ${x4},${y4}" fill="${stroke}"${rotationAttr} />\n`;
    } 
    
    else if (shape.type === 'pencil' || shape.type === 'highlighter' || shape.type === 'calligraphy') {
      if (shape.points.length > 1) {
        let d = `M ${shape.points[0].x} ${shape.points[0].y} `;
        for (let i = 1; i < shape.points.length - 2; i++) {
          const xc = (shape.points[i].x + shape.points[i + 1].x) / 2;
          const yc = (shape.points[i].y + shape.points[i + 1].y) / 2;
          d += `Q ${shape.points[i].x} ${shape.points[i].y}, ${xc} ${yc} `;
        }
        const len = shape.points.length;
        d += `Q ${shape.points[len - 2].x} ${shape.points[len - 2].y}, ${shape.points[len - 1].x} ${shape.points[len - 1].y}`;
        
        let pathStroke = stroke;
        let pathW = width;
        let cap = 'round';
        if (shape.type === 'highlighter') {
          pathStroke = hexToRgba(stroke, 0.4);
          pathW = Math.max(12, width * 4);
          cap = 'square';
        } else if (shape.type === 'calligraphy') {
          pathW = Math.max(width, 4);
        }

        svgContent += `  <path d="${d}" fill="none" stroke="${pathStroke}" stroke-width="${pathW}" stroke-linecap="${cap}" stroke-linejoin="round" opacity="${opacity}"${dash}${rotationAttr} />\n`;
      }
    } 
    
    else if (shape.type === 'sticky') {
      svgContent += `  <g${rotationAttr}>\n`;
      svgContent += `    <rect x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}" fill="${shape.fillColor || '#fef5d1'}" stroke="#0000" stroke-width="1" />\n`;
      // Multi line text
      const lines = shape.text.split('\n');
      let startY = shape.y + shape.height / 2 - (lines.length - 1) * shape.fontSize * 1.3 / 2;
      for (const line of lines) {
        svgContent += `    <text x="${shape.x + shape.width / 2}" y="${startY}" font-family="sans-serif" font-size="${shape.fontSize}" fill="#212529" font-weight="500" text-anchor="middle" dominant-baseline="middle">${line}</text>\n`;
        startY += shape.fontSize * 1.3;
      }
      svgContent += `  </g>\n`;
    } 
    
    else if (shape.type === 'text') {
      svgContent += `  <g${rotationAttr}>\n`;
      const lines = shape.text.split('\n');
      let startY = shape.y;
      for (const line of lines) {
        svgContent += `    <text x="${shape.x}" y="${startY}" font-family="sans-serif" font-size="${shape.fontSize}" fill="${stroke}" dominant-baseline="hanging" opacity="${opacity}">${line}</text>\n`;
        startY += shape.fontSize * 1.3;
      }
      svgContent += `  </g>\n`;
    } 
    
    else if (shape.type === 'image') {
      svgContent += `  <image href="${shape.imgSrc}" x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}" opacity="${opacity}"${rotationAttr} />\n`;
    }
    
    else if (shape.type === 'icon') {
      if (shape.imgSrc) {
        svgContent += `  <image href="${shape.imgSrc}" x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}" opacity="${opacity}"${rotationAttr} />\n`;
      } else if (shape.iconName && ICON_PATHS[shape.iconName]) {
        const pathD = ICON_PATHS[shape.iconName];
        const scaleX = shape.width / 24;
        const scaleY = shape.height / 24;
        const avgScale = (Math.abs(scaleX) + Math.abs(scaleY)) / 2;
        const strokeW = avgScale > 0 ? (width / avgScale) : width;
        
        let groupTransform = `transform="translate(${shape.x} ${shape.y}) scale(${scaleX} ${scaleY})"`;
        if (rotationAttr) {
          svgContent += `  <g ${rotationAttr}>\n`;
          svgContent += `    <g ${groupTransform} opacity="${opacity}">\n`;
          svgContent += `      <path d="${pathD}" stroke="${stroke}" fill="${fill}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" />\n`;
          svgContent += `    </g>\n`;
          svgContent += `  </g>\n`;
        } else {
          svgContent += `  <g ${groupTransform} opacity="${opacity}">\n`;
          svgContent += `    <path d="${pathD}" stroke="${stroke}" fill="${fill}" stroke-width="${strokeW}" stroke-linecap="round" stroke-linejoin="round" />\n`;
          svgContent += `  </g>\n`;
        }
      }
    }

    else if (shape.type === 'connector') {
      let p1 = { x: shape.x, y: shape.y };
      let p2 = shape.endPoint ? { ...shape.endPoint } : { x: shape.x + shape.width, y: shape.y + shape.height };
      
      if (shape.fromShapeId) {
        const fromShape = state.shapesMap.get(shape.fromShapeId);
        if (fromShape) {
          p1 = getSocketPosition(fromShape, shape.fromSocket);
        }
      }
      if (shape.toShapeId) {
        const toShape = state.shapesMap.get(shape.toShapeId);
        if (toShape) {
          p2 = getSocketPosition(toShape, shape.toSocket);
        }
      }

      svgContent += `  <line x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"${dash} />\n`;
      
      const angle = Math.atan2(p2.y - p1.y, p2.x - p1.x);
      const arrowSize = Math.max(10, width * 3.5);
      const x3 = p2.x - arrowSize * Math.cos(angle - Math.PI / 6);
      const y3 = p2.y - arrowSize * Math.sin(angle - Math.PI / 6);
      const x4 = p2.x - arrowSize * Math.cos(angle + Math.PI / 6);
      const y4 = p2.y - arrowSize * Math.sin(angle + Math.PI / 6);
      
      svgContent += `  <polygon points="${p2.x},${p2.y} ${x3},${y3} ${x4},${y4}" fill="${stroke}" opacity="${opacity}" />\n`;
    }

    else if (shape.type === 'calligraphy') {
      if (shape.points.length > 1) {
        svgContent += `  <g fill="${stroke}" opacity="${opacity}">\n`;
        for (let i = 0; i < shape.points.length - 1; i++) {
          const p1 = shape.points[i];
          const p2 = shape.points[i + 1];
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const segAngle = Math.atan2(dy, dx);

          const verticalness = Math.abs(Math.sin(segAngle));
          const thickness = 2 + (width * 2 - 2) * verticalness;

          const perpX = -Math.sin(segAngle) * thickness / 2;
          const perpY = Math.cos(segAngle) * thickness / 2;

          const pt1 = `${p1.x + perpX},${p1.y + perpY}`;
          const pt2 = `${p2.x + perpX},${p2.y + perpY}`;
          const pt3 = `${p2.x - perpX},${p2.y - perpY}`;
          const pt4 = `${p1.x - perpX},${p1.y - perpY}`;

          svgContent += `    <polygon points="${pt1} ${pt2} ${pt3} ${pt4}" />\n`;
        }
        svgContent += `  </g>\n`;
      } else if (shape.points.length === 1) {
        svgContent += `  <circle cx="${shape.points[0].x}" cy="${shape.points[0].y}" r="${width}" fill="${stroke}" opacity="${opacity}" />\n`;
      }
    }

    else if (shape.type === 'rounded_rect') {
      const r = Math.min(Math.abs(shape.width), Math.abs(shape.height)) * 0.15;
      svgContent += `  <rect x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}" rx="${r}" ry="${r}" stroke="${stroke}" fill="${fill}" stroke-width="${width}" opacity="${opacity}"${dash}${rotationAttr} />\n`;
    }

    else if (shape.type === 'no_entry') {
      const rx = Math.abs(shape.width / 2);
      const ry = Math.abs(shape.height / 2);
      const cx = shape.x + shape.width / 2;
      const cy = shape.y + shape.height / 2;
      const barInset = rx * 0.15;
      const barW = Math.max(width * 2, 4);
      svgContent += `  <g${rotationAttr}>\n`;
      svgContent += `    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" stroke="${stroke}" fill="${fill}" stroke-width="${width}" opacity="${opacity}"${dash} />\n`;
      svgContent += `    <line x1="${cx - rx + barInset}" y1="${cy}" x2="${cx + rx - barInset}" y2="${cy}" stroke="${stroke}" stroke-width="${barW}" stroke-linecap="round" opacity="${opacity}" />\n`;
      svgContent += `  </g>\n`;
    }

    else if (shape.type === 'biarrow') {
      const x1 = shape.x;
      const y1 = shape.y;
      const x2 = shape.x + shape.width;
      const y2 = shape.y + shape.height;
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const arrowSize = Math.max(10, width * 3.5);

      const ex1 = x2 - arrowSize * Math.cos(angle - Math.PI / 6);
      const ey1 = y2 - arrowSize * Math.sin(angle - Math.PI / 6);
      const ex2 = x2 - arrowSize * Math.cos(angle + Math.PI / 6);
      const ey2 = y2 - arrowSize * Math.sin(angle + Math.PI / 6);

      const sx1 = x1 + arrowSize * Math.cos(angle - Math.PI / 6);
      const sy1 = y1 + arrowSize * Math.sin(angle - Math.PI / 6);
      const sx2 = x1 + arrowSize * Math.cos(angle + Math.PI / 6);
      const sy2 = y1 + arrowSize * Math.sin(angle + Math.PI / 6);

      svgContent += `  <g${rotationAttr}>\n`;
      svgContent += `    <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" opacity="${opacity}"${dash} />\n`;
      svgContent += `    <polygon points="${x2},${y2} ${ex1},${ey1} ${ex2},${ey2}" fill="${stroke}" opacity="${opacity}" />\n`;
      svgContent += `    <polygon points="${x1},${y1} ${sx1},${sy1} ${sx2},${sy2}" fill="${stroke}" opacity="${opacity}" />\n`;
      svgContent += `  </g>\n`;
    }

    else if (shape.type === 'zone') {
      const r = Math.min(12, Math.abs(shape.width) * 0.05, Math.abs(shape.height) * 0.05);
      const zoneFill = hexToRgba(stroke || '#ffffff', 0.05);
      svgContent += `  <g${rotationAttr}>\n`;
      svgContent += `    <rect x="${shape.x}" y="${shape.y}" width="${shape.width}" height="${shape.height}" rx="${r}" ry="${r}" stroke="${stroke}" fill="${zoneFill}" stroke-width="${width || 2}" stroke-dasharray="2, 2" opacity="${opacity}" />\n`;
      svgContent += `    <text x="${shape.x + 8}" y="${shape.y + 16}" font-family="sans-serif" font-size="11" fill="${stroke || '#ffffff'}" font-weight="600" opacity="${opacity}">Group</text>\n`;
      svgContent += `  </g>\n`;
    }

    else if ([
      'triangle', 'right_triangle', 'diamond', 'pentagon', 'hexagon',
      'star', 'heart', 'cloud', 'chevron', 'speech_bubble',
      'octagon', 'parallelogram', 'trapezoid', 'star6', 'cross',
      'arrow_right_block', 'document_shape', 'manual_input'
    ].includes(shape.type)) {
      const vertices = getShapeVertices(shape);
      const pointsStr = vertices.map(v => `${v.x},${v.y}`).join(' ');
      svgContent += `  <polygon points="${pointsStr}" stroke="${stroke}" fill="${fill}" stroke-width="${width}" opacity="${opacity}"${dash}${rotationAttr} />\n`;
    }
  }

  svgContent += `</svg>`;

  // Trigger download
  const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `whiteboard-${state.roomId}-${Date.now()}.svg`;
  link.href = url;
  link.click();
  showToast('Exported SVG successfully', 'success');
}

// Convert Hex color to RGBA for SVG
function hexToRgba(hex, alpha) {
  if (hex.startsWith('rgb')) return hex;
  let r = 0, g = 0, b = 0;
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } else if (hex.length === 7) {
    r = parseInt(hex.substring(1, 3), 16);
    g = parseInt(hex.substring(3, 5), 16);
    b = parseInt(hex.substring(5, 7), 16);
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Save project shapes list as JSON file
function saveProjectJSON() {
  if (state.shapes.length === 0) {
    showToast('Canvas is empty, nothing to save', 'warning');
    return;
  }

  const projectData = {
    version: '1.0.0',
    roomId: state.roomId,
    shapes: state.shapes,
    theme: state.theme,
    gridMode: state.gridMode
  };

  const blob = new Blob([JSON.stringify(projectData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `board-${state.roomId}-${Date.now()}.json`;
  link.href = url;
  link.click();
  showToast('Project file saved', 'success');
}

// Load project shapes list from uploaded JSON file
function loadProjectJSON(e) {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const data = JSON.parse(event.target.result);
      if (data.shapes && Array.isArray(data.shapes)) {
        pushHistory();
        
        // Load shapes list
        updateShapesList(data.shapes);

        // Load visual board configs
        if (data.theme) {
          state.theme = data.theme;
          document.documentElement.setAttribute('data-theme', data.theme);
        }
        if (data.gridMode) {
          state.gridMode = data.gridMode;
        }

        // Broadcast entire set of loaded shapes if online
        if (state.connectionState === 'connected') {
          // Tell server to clear board first, then send each shape
          sendClearBoard();
          for (const s of data.shapes) {
            sendShapeAdd(s);
          }
        } else {
          saveToLocalStorage();
        }

        state.setDirty();
        showToast(`Loaded ${data.shapes.length} shapes from file`, 'success');
      } else {
        showToast('Invalid whiteboard project file structure', 'danger');
      }
    } catch (err) {
      console.error(err);
      showToast('Error parsing project JSON file', 'danger');
    }

    // Reset file input
    btnLoadJSON.value = '';
  };
  reader.readAsText(file);
}

// Automatically generate and check/save PNG clipart icons on server
async function generateAndSavePNGClipart() {
  try {
    // 1. Check which clipart PNGs already exist on the server
    const checkRes = await fetch('/api/check-clipart');
    if (!checkRes.ok) return;
    const { files = [] } = await checkRes.json();
    
    // Convert to Set for faster lookup
    const existingSet = new Set(files);
    
    // Combine all icons we need
    const allIcons = [...webdevIcons, ...creativeIcons];
    const missingIcons = allIcons.filter(name => !existingSet.has(name));
    
    if (missingIcons.length === 0) {
      console.log('All PNG clipart assets are already packed and present on server.');
      return;
    }
    
    console.log(`Generating and packing ${missingIcons.length} missing clipart PNGs...`);
    
    // Create offscreen canvas to draw icons
    const canvas = document.createElement('canvas');
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext('2d');
    
    for (const name of missingIcons) {
      drawIconToCanvas(ctx, name, 256, 256);
      const dataUrl = canvas.toDataURL('image/png');
      
      // Upload to server
      const saveRes = await fetch('/api/save-clipart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ iconName: name, dataUrl })
      });
      
      if (!saveRes.ok) {
        console.error(`Failed to save PNG clipart: ${name}`);
      } else {
        console.log(`Successfully generated and packed PNG clipart: ${name}`);
      }
    }
    
    // After packing missing ones, refresh panel preview
    initClipartPanel();
  } catch (err) {
    console.error('Error generating and packing clipart:', err);
  }
}

function drawIconToCanvas(ctx, iconName, width, height) {
  // Clear canvas
  ctx.clearRect(0, 0, width, height);
  
  // Set up shadow for the logo card
  ctx.shadowColor = 'rgba(0, 0, 0, 0.4)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 6;
  
  // Choose background style based on icon name
  let bgGradient = ctx.createLinearGradient(0, 0, 0, height);
  let pathColor = '#ffffff';
  
  switch(iconName) {
    case 'vs_code':
      bgGradient.addColorStop(0, '#1f9cf0');
      bgGradient.addColorStop(1, '#0066b2');
      break;
    case 'cursor_editor':
      bgGradient.addColorStop(0, '#1a1a24');
      bgGradient.addColorStop(1, '#0b0b0e');
      pathColor = '#38bdf8';
      break;
    case 'antigravity':
      bgGradient.addColorStop(0, '#ec4899');
      bgGradient.addColorStop(1, '#8b5cf6');
      break;
    case 'codex':
      bgGradient.addColorStop(0, '#059669');
      bgGradient.addColorStop(1, '#10b981');
      break;
    case 'localhost':
      bgGradient.addColorStop(0, '#2d3748');
      bgGradient.addColorStop(1, '#1a202c');
      pathColor = '#48bb78';
      break;
    case 'terminal':
      bgGradient.addColorStop(0, '#1f2937');
      bgGradient.addColorStop(1, '#111827');
      pathColor = '#10b981';
      break;
    case 'wordpress':
      bgGradient.addColorStop(0, '#0087be');
      bgGradient.addColorStop(1, '#21759b');
      break;
    case 'custom_website':
      bgGradient.addColorStop(0, '#3b82f6');
      bgGradient.addColorStop(1, '#1d4ed8');
      break;
    case 'git_logo':
    case 'git_branch':
      bgGradient.addColorStop(0, '#f1502f');
      bgGradient.addColorStop(1, '#d53f20');
      break;
    case 'hostinger':
      bgGradient.addColorStop(0, '#673ab7');
      bgGradient.addColorStop(1, '#4f23a0');
      break;
    case 'vercel':
      bgGradient.addColorStop(0, '#111111');
      bgGradient.addColorStop(1, '#000000');
      break;
    case 'domain':
      bgGradient.addColorStop(0, '#0066ff');
      bgGradient.addColorStop(1, '#0033aa');
      break;
    case 'dns':
      bgGradient.addColorStop(0, '#4b5563');
      bgGradient.addColorStop(1, '#1f2937');
      pathColor = '#60a5fa';
      break;
    case 'database':
      bgGradient.addColorStop(0, '#4a5568');
      bgGradient.addColorStop(1, '#2d3748');
      pathColor = '#38bdf8';
      break;
    case 'photography':
      bgGradient.addColorStop(0, '#3f3f46');
      bgGradient.addColorStop(1, '#18181b');
      pathColor = '#f59e0b';
      break;
    case 'comfyui':
      bgGradient.addColorStop(0, '#4c1d95');
      bgGradient.addColorStop(1, '#1e1b4b');
      pathColor = '#fb923c';
      break;
    case 'photoshop':
      bgGradient.addColorStop(0, '#001e36');
      bgGradient.addColorStop(1, '#000c17');
      pathColor = '#31a8ff';
      break;
    case 'illustrator':
      bgGradient.addColorStop(0, '#331c00');
      bgGradient.addColorStop(1, '#1a0d00');
      pathColor = '#ff9a00';
      break;
    case 'premiere':
      bgGradient.addColorStop(0, '#1d0030');
      bgGradient.addColorStop(1, '#0e0018');
      pathColor = '#ea77ff';
      break;
    case 'after_effects':
      bgGradient.addColorStop(0, '#100026');
      bgGradient.addColorStop(1, '#080013');
      pathColor = '#d19aff';
      break;
    case 'canva':
      bgGradient.addColorStop(0, '#00c4cc');
      bgGradient.addColorStop(1, '#7d2ae8');
      break;
    default:
      bgGradient.addColorStop(0, '#4f46e5');
      bgGradient.addColorStop(1, '#3730a3');
  }
  
  // Draw card background (rounded rectangle)
  ctx.fillStyle = bgGradient;
  const radius = 48; // corner radius
  ctx.beginPath();
  if (typeof ctx.roundRect === 'function') {
    ctx.roundRect(16, 16, width - 32, height - 32, radius);
  } else {
    const x = 16, y = 16, w = width - 32, h = height - 32;
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + w, y, x + w, y + h, radius);
    ctx.arcTo(x + w, y + h, x, y + h, radius);
    ctx.arcTo(x, y + h, x, y, radius);
    ctx.arcTo(x, y, x + w, y, radius);
    ctx.closePath();
  }
  ctx.fill();
  
  // Disable shadow for internal paths
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.shadowOffsetX = 0;
  ctx.shadowOffsetY = 0;
  
  // Draw the SVG Path inside the card
  const pathD = ICON_PATHS[iconName];
  if (pathD) {
    ctx.save();
    // Center of the card is (128, 128)
    ctx.translate(128, 128);
    // Scale from 24x24 viewport to fill about 56% of the card
    const targetSize = 135;
    const scale = targetSize / 24;
    ctx.scale(scale, scale);
    ctx.translate(-12, -12); // Center 24x24 shape
    
    const path = new Path2D(pathD);
    
    // Styling the lines / fills
    if (['photoshop', 'illustrator', 'premiere', 'after_effects'].includes(iconName)) {
      ctx.fillStyle = pathColor;
      ctx.fill(path);
    } else {
      ctx.strokeStyle = pathColor;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      
      // Fill Vercel, WordPress, Canva, Git logo, and VS Code with white
      if (['vercel', 'vs_code', 'wordpress', 'canva', 'git_logo', 'git_branch'].includes(iconName)) {
        ctx.fillStyle = '#ffffff';
        ctx.fill(path);
        ctx.stroke(path);
      } else {
        ctx.stroke(path);
      }
    }
    ctx.restore();
  }
}

// Auto-select a connector color that doesn't conflict with existing connectors on the same node
function autoSelectConnectorColor(fromShapeId, toShapeId) {
  const connectedColors = new Set();
  
  if (state.shapes) {
    for (const shape of state.shapes) {
      if (shape.type === 'connector') {
        // Skip the current drawing shape if it's already in the list
        if (state.activeDrawingShape && shape.id === state.activeDrawingShape.id) {
          continue;
        }
        
        const isFromMatch = fromShapeId && (shape.fromShapeId === fromShapeId || shape.toShapeId === fromShapeId);
        const isToMatch = toShapeId && (shape.fromShapeId === toShapeId || shape.toShapeId === toShapeId);
        
        if (isFromMatch || isToMatch) {
          if (shape.strokeColor) {
            connectedColors.add(shape.strokeColor.toLowerCase());
          }
        }
      }
    }
  }

  // Palette of premium distinct connector colors
  const palette = [
    '#1e90ff', // Electric Blue
    '#ff4757', // Coral Red
    '#2ed573', // Lime Green
    '#ffa502', // Orange Gold
    '#9b59b6', // Amethyst Purple
    '#00d2d3', // Turquoise
    '#ff6b81', // Pink
    '#2f3542'  // Dark Charcoal
  ];

  for (const color of palette) {
    if (!connectedColors.has(color.toLowerCase())) {
      return color;
    }
  }

  // Fallback to cycling if all are used
  return palette[connectedColors.size % palette.length];
}

// Launch application
init();
