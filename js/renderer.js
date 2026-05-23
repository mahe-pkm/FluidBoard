// Canvas Renderer and Animation Loop
import { state } from './state.js';
import { drawShape, getShapeBounds, getSelectionHandles, hexToRgba, getSocketPosition, isSocketSupported } from './shapes.js';

// Resolved font stack for Canvas2D context (canvas cannot parse CSS variables)
const CANVAS_FONT_STACK = "'Outfit', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";

// Image elements cache
export const imageCache = new Map();

// Pre-load images in shapes
export function cacheImage(shape) {
  if ((shape.type !== 'image' && shape.type !== 'icon') || !shape.imgSrc) return;
  if (imageCache.has(shape.id)) {
    const cached = imageCache.get(shape.id);
    if (cached.src === shape.imgSrc) return; // Already cached
  }

  const img = new Image();
  img.src = shape.imgSrc;
  img.onload = () => {
    imageCache.set(shape.id, img);
    state.setDirty();
  };
  img.onerror = () => {
    console.error('Failed to load image:', shape.imgSrc);
  };
}

// Trigger image caching for all shapes
export function cacheAllImages() {
  for (const s of state.shapes) {
    if (s.type === 'image' || (s.type === 'icon' && s.imgSrc)) {
      cacheImage(s);
    }
  }
}

// Render the infinite grid/dot background
export function drawGrid(ctx, width, height) {
  if (state.gridMode === 'none') return;

  ctx.save();
  
  // Calculate grid spacing adaptive to zoom level
  let spacing = 50;
  const z = state.zoom;
  
  if (z < 0.15) spacing = 400;
  else if (z < 0.35) spacing = 200;
  else if (z < 0.75) spacing = 100;
  else if (z > 2.5) spacing = 10;
  else if (z > 1.5) spacing = 25;

  const scaledSpacing = spacing * z;
  
  // Start drawing relative to offset pan
  const startX = state.panX % scaledSpacing;
  const startY = state.panY % scaledSpacing;

  ctx.strokeStyle = state.theme === 'dark' ? 'rgba(255, 255, 255, 0.04)' : 'rgba(0, 0, 0, 0.04)';
  ctx.fillStyle = state.theme === 'dark' ? 'rgba(255, 255, 255, 0.12)' : 'rgba(0, 0, 0, 0.08)';
  ctx.lineWidth = 1;

  if (state.gridMode === 'grid') {
    // Draw vertical lines
    ctx.beginPath();
    for (let x = startX; x < width; x += scaledSpacing) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    // Draw horizontal lines
    for (let y = startY; y < height; y += scaledSpacing) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  } 
  
  else if (state.gridMode === 'dots') {
    // Draw dots
    const radius = 1.25 * Math.max(0.5, Math.min(1.5, z)); // scale dot size slightly
    
    for (let x = startX; x < width; x += scaledSpacing) {
      for (let y = startY; y < height; y += scaledSpacing) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  else if (state.gridMode === 'ruled') {
    // Ruled lines: horizontal lines (like school notebook)
    ctx.strokeStyle = state.theme === 'dark' ? 'rgba(255, 255, 255, 0.06)' : 'rgba(0, 0, 0, 0.06)';
    ctx.beginPath();
    for (let y = startY; y < height; y += scaledSpacing) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }
    ctx.stroke();
  }

  else if (state.gridMode === 'isometric') {
    const slope = 0.577; // tan(30 degrees)
    const hSpacing = scaledSpacing;
    const vSpacing = scaledSpacing * slope * 2;
    
    ctx.strokeStyle = state.theme === 'dark' ? 'rgba(255, 255, 255, 0.035)' : 'rgba(0, 0, 0, 0.035)';
    ctx.beginPath();
    
    // 1. Draw vertical lines
    const startXVert = state.panX % hSpacing;
    for (let x = startXVert; x < width; x += hSpacing) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }

    // 2. Draw lines going down-right: x = x0 + y/slope
    const xOffsetDownRight = (state.panX - (state.panY / slope)) % hSpacing;
    for (let x0 = xOffsetDownRight - height / slope - hSpacing; x0 < width; x0 += hSpacing) {
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 + height / slope, height);
    }

    // 3. Draw lines going down-left: x = x0 - y/slope
    const xOffsetDownLeft = (state.panX + (state.panY / slope)) % hSpacing;
    for (let x0 = xOffsetDownLeft - hSpacing; x0 < width + height / slope + hSpacing; x0 += hSpacing) {
      ctx.moveTo(x0, 0);
      ctx.lineTo(x0 - height / slope, height);
    }
    ctx.stroke();
  }

  ctx.restore();
}

// Draw selection bounds and handles around selected shapes
function drawSelectionBox(ctx) {
  if (state.selectedIds.size === 0) return;

  // For multi-select: calculate bounding union
  let minX = Infinity, minY = Infinity;
  let maxX = -Infinity, maxY = -Infinity;
  let singleSelectedShape = null;

  for (const id of state.selectedIds) {
    const shape = state.shapesMap.get(id);
    if (shape) {
      if (state.selectedIds.size === 1) {
        singleSelectedShape = shape;
      }
      const bounds = getShapeBounds(shape);
      minX = Math.min(minX, bounds.minX);
      minY = Math.min(minY, bounds.minY);
      maxX = Math.max(maxX, bounds.maxX);
      maxY = Math.max(maxY, bounds.maxY);
    }
  }

  if (minX === Infinity) return;

  const padding = 6 / state.zoom;
  const bounds = {
    minX: minX - padding,
    minY: minY - padding,
    maxX: maxX + padding,
    maxY: maxY + padding
  };

  ctx.save();
  
  // Apply rotation if single shape is selected and has rotation
  const selectRot = singleSelectedShape ? (singleSelectedShape.rotation || 0) : 0;
  if (singleSelectedShape && selectRot !== 0) {
    const center = {
      x: singleSelectedShape.x + singleSelectedShape.width / 2,
      y: singleSelectedShape.y + singleSelectedShape.height / 2
    };
    if (singleSelectedShape.type === 'pencil' || singleSelectedShape.type === 'highlighter' || singleSelectedShape.type === 'calligraphy') {
      // For drawings, get bounds center
      const b = getShapeBounds(singleSelectedShape);
      center.x = b.minX + (b.maxX - b.minX) / 2;
      center.y = b.minY + (b.maxY - b.minY) / 2;
    }

    ctx.translate(center.x, center.y);
    ctx.rotate(selectRot);
    ctx.translate(-center.x, -center.y);
  }

  const isSingleConnector = state.selectedIds.size === 1 && singleSelectedShape && singleSelectedShape.type === 'connector';
  const isSingleLine = state.selectedIds.size === 1 && singleSelectedShape && (singleSelectedShape.type === 'line' || singleSelectedShape.type === 'arrow' || singleSelectedShape.type === 'biarrow');
  const isSinglePenConnector = state.selectedIds.size === 1 && singleSelectedShape && singleSelectedShape.type === 'penconnector';

  // Draw selection bounding rectangle with subtle fill (only for normal shapes, not single connector/line/penconnector)
  if (!isSingleConnector && !isSingleLine && !isSinglePenConnector) {
    ctx.fillStyle = 'rgba(88, 166, 255, 0.04)';
    ctx.strokeStyle = '#58a6ff';
    ctx.lineWidth = 1.5 / state.zoom;
    ctx.setLineDash([6 / state.zoom, 4 / state.zoom]);
    ctx.beginPath();
    ctx.rect(bounds.minX, bounds.minY, bounds.maxX - bounds.minX, bounds.maxY - bounds.minY);
    ctx.fill();
    ctx.stroke();
  }

  if (isSingleConnector) {
    let p1 = { x: singleSelectedShape.x, y: singleSelectedShape.y };
    let p2 = singleSelectedShape.endPoint ? { ...singleSelectedShape.endPoint } : { x: singleSelectedShape.x + singleSelectedShape.width, y: singleSelectedShape.y + singleSelectedShape.height };
    
    if (singleSelectedShape.fromShapeId) {
      const fromShape = state.shapesMap.get(singleSelectedShape.fromShapeId);
      if (fromShape) {
        p1 = getSocketPosition(fromShape, singleSelectedShape.fromSocket);
      }
    }
    if (singleSelectedShape.toShapeId) {
      const toShape = state.shapesMap.get(singleSelectedShape.toShapeId);
      if (toShape) {
        p2 = getSocketPosition(toShape, singleSelectedShape.toSocket);
      }
    }

    ctx.save();
    // Draw selection glow outline along the connector's bezier path
    ctx.strokeStyle = 'rgba(88, 166, 255, 0.3)';
    ctx.lineWidth = (singleSelectedShape.strokeWidth + 4) / state.zoom;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // ComfyUI style bezier control points
    const distance = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const offset = Math.max(40, Math.min(150, distance * 0.4));
    
    let c1 = { x: p1.x, y: p1.y };
    let c2 = { x: p2.x, y: p2.y };
    
    if (singleSelectedShape.fromSocket === 'right') c1.x += offset;
    else if (singleSelectedShape.fromSocket === 'left') c1.x -= offset;
    else if (singleSelectedShape.fromSocket === 'bottom') c1.y += offset;
    else if (singleSelectedShape.fromSocket === 'top') c1.y -= offset;
    else c1.x += (p2.x > p1.x ? offset : -offset);
    
    if (singleSelectedShape.toSocket === 'right') c2.x += offset;
    else if (singleSelectedShape.toSocket === 'left') c2.x -= offset;
    else if (singleSelectedShape.toSocket === 'bottom') c2.y += offset;
    else if (singleSelectedShape.toSocket === 'top') c2.y -= offset;
    else {
      if (singleSelectedShape.fromSocket === 'right') c2.x -= offset;
      else if (singleSelectedShape.fromSocket === 'left') c2.x += offset;
      else if (singleSelectedShape.fromSocket === 'bottom') c2.y -= offset;
      else if (singleSelectedShape.fromSocket === 'top') c2.y += offset;
      else c2.x -= (p2.x > p1.x ? offset : -offset);
    }

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p2.x, p2.y);
    ctx.stroke();

    // Draw circular edit handles at start and end points
    const size = 10 / state.zoom;
    const radius = size / 2;

    ctx.fillStyle = state.theme === 'dark' ? '#0d1117' : '#ffffff';
    ctx.strokeStyle = '#58a6ff';
    ctx.lineWidth = 2 / state.zoom;

    // Start handle
    ctx.beginPath();
    ctx.arc(p1.x, p1.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // End handle
    ctx.beginPath();
    ctx.arc(p2.x, p2.y, radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.restore();
  } else if (isSinglePenConnector) {
    // Draw glow along the freehand path
    const shape = singleSelectedShape;
    const pts = shape.points && shape.points.length >= 2 ? shape.points.map(p => ({ x: p.x, y: p.y })) : null;
    if (pts) {
      // Override endpoints with live socket positions
      if (shape.fromShapeId) {
        const fs = state.shapesMap.get(shape.fromShapeId);
        if (fs) { const pos = getSocketPosition(fs, shape.fromSocket); pts[0] = pos; }
      }
      if (shape.toShapeId) {
        const ts = state.shapesMap.get(shape.toShapeId);
        if (ts) { const pos = getSocketPosition(ts, shape.toSocket); pts[pts.length - 1] = pos; }
      }

      ctx.save();
      ctx.strokeStyle = 'rgba(88, 166, 255, 0.35)';
      ctx.lineWidth = (shape.strokeWidth + 6) / state.zoom;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(pts[0].x, pts[0].y);
      if (pts.length === 2) {
        ctx.lineTo(pts[1].x, pts[1].y);
      } else {
        for (let i = 1; i < pts.length - 1; i++) {
          const mx = (pts[i].x + pts[i + 1].x) / 2;
          const my = (pts[i].y + pts[i + 1].y) / 2;
          ctx.quadraticCurveTo(pts[i].x, pts[i].y, mx, my);
        }
        ctx.lineTo(pts[pts.length - 1].x, pts[pts.length - 1].y);
      }
      ctx.stroke();

      // Endpoint handles at start and end
      const handleR = 5 / state.zoom;
      ctx.fillStyle = state.theme === 'dark' ? '#0d1117' : '#ffffff';
      ctx.strokeStyle = '#58a6ff';
      ctx.lineWidth = 2 / state.zoom;

      ctx.beginPath();
      ctx.arc(pts[0].x, pts[0].y, handleR, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      ctx.beginPath();
      ctx.arc(pts[pts.length - 1].x, pts[pts.length - 1].y, handleR, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();

      ctx.restore();
    }
  } else {
    // Draw rotation handle connector line (only for non-single-line selections)
    if (!isSingleLine) {
      const midX = bounds.minX + (bounds.maxX - bounds.minX) / 2;
      ctx.strokeStyle = '#58a6ff';
      ctx.lineWidth = 1 / state.zoom;
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(midX, bounds.minY);
      ctx.lineTo(midX, bounds.minY - 24 / state.zoom);
      ctx.stroke();
    }

    // Draw 8 resize handles & 1 rotation handle (or 2 handles for lines/arrows)
    const handles = getSelectionHandles(bounds, state.zoom, singleSelectedShape);
    ctx.fillStyle = state.theme === 'dark' ? '#0d1117' : '#ffffff';
    ctx.strokeStyle = '#58a6ff';
    ctx.lineWidth = 2 / state.zoom;

    for (const [key, rect] of Object.entries(handles)) {
      ctx.beginPath();
      // All handles are circles now
      ctx.arc(rect.x + rect.width / 2, rect.y + rect.height / 2, rect.width / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }
  }

  ctx.restore();
}

// Draw remote user cursors and name badges
function drawRemoteCursors(ctx) {
  const now = Date.now();
  const timeout = 10000; // 10s timeout to remove inactive users

  for (const [userId, user] of state.collaborators.entries()) {
    if (now - user.lastSeen > timeout) {
      state.collaborators.delete(userId);
      continue;
    }

    // Silky Smooth Interpolation (lerp)
    const dx = user.targetX - user.x;
    const dy = user.targetY - user.y;
    
    // If we haven't reached target, slide towards it and keep canvas dirty
    if (Math.abs(dx) > 0.05 || Math.abs(dy) > 0.05) {
      user.x += dx * 0.2; // Lerp factor
      user.y += dy * 0.2;
      state.setDirty();
    } else {
      user.x = user.targetX;
      user.y = user.targetY;
    }

    ctx.save();
    
    // Draw cursor in workspace coordinates
    ctx.translate(user.x, user.y);

    // Draw pointer arrow path
    ctx.fillStyle = user.color;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 16);
    ctx.lineTo(4.5, 12.5);
    ctx.lineTo(10, 18);
    ctx.lineTo(12, 16);
    ctx.lineTo(6.5, 11);
    ctx.lineTo(12, 11);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Draw Username Tag
    ctx.font = `11px ${CANVAS_FONT_STACK}`;
    const textWidth = ctx.measureText(user.name).width;
    const paddingX = 8;
    const paddingY = 4;
    const badgeW = textWidth + paddingX * 2;
    const badgeH = 18 + paddingY;

    // Draw badge background
    ctx.fillStyle = user.color;
    ctx.beginPath();
    ctx.roundRect(10, 18, badgeW, badgeH, 4);
    ctx.fill();

    // Draw username text
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText(user.name, 10 + paddingX, 18 + paddingY);

    ctx.restore();
  }
}

// Draw active selections of other collaborators
function drawRemoteSelections(ctx) {
  // Let's implement this if we want to show remote selections
  // If we want to show it, we can scan active shape targets
}

// Draw presenter laser pointer trails in workspace coordinates
function drawLaserTrails(ctx) {
  const now = Date.now();
  const trailDuration = 1000; // 1s fading duration
  let hasLaserTrails = false;

  for (const [userId, points] of state.laserTrails.entries()) {
    const activePoints = points.filter(p => now - p.timestamp < trailDuration);
    state.laserTrails.set(userId, activePoints);

    if (activePoints.length === 0) continue;
    hasLaserTrails = true;

    ctx.save();
    
    // Choose color of the trail
    let color = '#ff4757'; // default neon red
    if (userId === 'local') {
      color = state.laserColor || '#ff4757';
    } else {
      // Find the last point's color or collaborator color or default
      const lastPoint = activePoints[activePoints.length - 1];
      if (lastPoint && lastPoint.color) {
        color = lastPoint.color;
      } else {
        const coll = state.collaborators.get(userId);
        if (coll) color = coll.color;
      }
    }

    // 1. Draw smooth segments using midpoint quadratic bezier curves with fading opacity and thickness
    if (activePoints.length >= 2) {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.shadowBlur = 12 / state.zoom;
      ctx.shadowColor = color;

      // Draw first segment from point 0 to mid-point between 0 and 1
      const p0 = activePoints[0];
      const p1 = activePoints[1];
      const xc0 = (p0.x + p1.x) / 2;
      const yc0 = (p0.y + p1.y) / 2;
      const age0 = (now - p0.timestamp) / trailDuration;
      const opacity0 = Math.max(0, 1 - age0);

      // White laser light-theme contrast underlay
      if (color.toLowerCase() === '#ffffff' && state.theme === 'light') {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = hexToRgba('#1a1d20', opacity0 * 0.5);
        ctx.lineWidth = (6 * (1 - age0) + 2) / state.zoom;
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(xc0, yc0);
        ctx.stroke();
        ctx.restore();
      }

      ctx.strokeStyle = hexToRgba(color, opacity0);
      ctx.lineWidth = (6 * (1 - age0)) / state.zoom;
      ctx.beginPath();
      ctx.moveTo(p0.x, p0.y);
      ctx.lineTo(xc0, yc0);
      ctx.stroke();

      // Draw middle segments
      for (let i = 1; i < activePoints.length - 1; i++) {
        const pPrev = activePoints[i - 1];
        const pCurr = activePoints[i];
        const pNext = activePoints[i + 1];

        const xcStart = (pPrev.x + pCurr.x) / 2;
        const ycStart = (pPrev.y + pCurr.y) / 2;
        const xcEnd = (pCurr.x + pNext.x) / 2;
        const ycEnd = (pCurr.y + pNext.y) / 2;

        const age = (now - pCurr.timestamp) / trailDuration;
        const opacity = Math.max(0, 1 - age);

        // White laser light-theme contrast underlay
        if (color.toLowerCase() === '#ffffff' && state.theme === 'light') {
          ctx.save();
          ctx.shadowBlur = 0;
          ctx.strokeStyle = hexToRgba('#1a1d20', opacity * 0.5);
          ctx.lineWidth = (6 * (1 - age) + 2) / state.zoom;
          ctx.beginPath();
          ctx.moveTo(xcStart, ycStart);
          ctx.quadraticCurveTo(pCurr.x, pCurr.y, xcEnd, ycEnd);
          ctx.stroke();
          ctx.restore();
        }

        ctx.strokeStyle = hexToRgba(color, opacity);
        ctx.lineWidth = (6 * (1 - age)) / state.zoom;
        ctx.beginPath();
        ctx.moveTo(xcStart, ycStart);
        ctx.quadraticCurveTo(pCurr.x, pCurr.y, xcEnd, ycEnd);
        ctx.stroke();
      }

      // Draw last segment from mid-point between second-last and last to last point
      const pLastPrev = activePoints[activePoints.length - 2];
      const pLast = activePoints[activePoints.length - 1];
      const xcLast = (pLastPrev.x + pLast.x) / 2;
      const ycLast = (pLastPrev.y + pLast.y) / 2;
      const ageLast = (now - pLast.timestamp) / trailDuration;
      const opacityLast = Math.max(0, 1 - ageLast);

      // White laser light-theme contrast underlay
      if (color.toLowerCase() === '#ffffff' && state.theme === 'light') {
        ctx.save();
        ctx.shadowBlur = 0;
        ctx.strokeStyle = hexToRgba('#1a1d20', opacityLast * 0.5);
        ctx.lineWidth = (6 * (1 - ageLast) + 2) / state.zoom;
        ctx.beginPath();
        ctx.moveTo(xcLast, ycLast);
        ctx.lineTo(pLast.x, pLast.y);
        ctx.stroke();
        ctx.restore();
      }

      ctx.strokeStyle = hexToRgba(color, opacityLast);
      ctx.lineWidth = (6 * (1 - ageLast)) / state.zoom;
      ctx.beginPath();
      ctx.moveTo(xcLast, ycLast);
      ctx.lineTo(pLast.x, pLast.y);
      ctx.stroke();

      ctx.restore();
    }

    // 2. Draw a beautiful glowing laser dot/halo at the active tip (the latest point)
    const tip = activePoints[activePoints.length - 1];
    
    // Glowing Halo (Radial Gradient)
    ctx.beginPath();
    const radiusHalo = 12 / state.zoom;
    const grad = ctx.createRadialGradient(tip.x, tip.y, 1 / state.zoom, tip.x, tip.y, radiusHalo);
    
    let resolvedShadowColor = color;
    if (color.toLowerCase() === '#ffffff' && state.theme === 'light') {
      resolvedShadowColor = '#6c757d'; // use dark grey shadow on white bg
    }

    grad.addColorStop(0, hexToRgba(resolvedShadowColor, 0.8));
    grad.addColorStop(0.3, hexToRgba(resolvedShadowColor, 0.4));
    grad.addColorStop(1, hexToRgba(resolvedShadowColor, 0));
    ctx.fillStyle = grad;
    ctx.arc(tip.x, tip.y, radiusHalo, 0, Math.PI * 2);
    ctx.fill();

    // Solid core with shadow glow
    ctx.beginPath();
    ctx.fillStyle = '#ffffff';
    ctx.shadowBlur = 8 / state.zoom;
    ctx.shadowColor = resolvedShadowColor;
    ctx.arc(tip.x, tip.y, 4 / state.zoom, 0, Math.PI * 2);
    ctx.fill();

    // White outline for light theme
    if (color.toLowerCase() === '#ffffff' && state.theme === 'light') {
      ctx.shadowBlur = 0;
      ctx.strokeStyle = '#1a1d20';
      ctx.lineWidth = 1 / state.zoom;
      ctx.stroke();
    }

    ctx.restore();
  }

  // Force redrawing to animate the fading trail
  if (hasLaserTrails) {
    state.setDirty();
  }
}

// Draw spotlight mask overlay centered at presenter's cursor
function drawSpotlight(canvas, ctx) {
  let activeSpotlight = null;
  let isRemote = false;

  if (state.spotlightActive && state.spotlightPos) {
    activeSpotlight = state.spotlightPos; // Screen coordinates
  } else {
    // Check if any remote collaborator has spotlight active
    for (const [userId, user] of state.collaborators.entries()) {
      if (user.spotlightActive && user.x !== undefined && user.y !== undefined) {
        activeSpotlight = {
          x: user.x * state.zoom + state.panX,
          y: user.y * state.zoom + state.panY
        };
        isRemote = true;
        break;
      }
    }
  }

  if (!activeSpotlight) return;

  ctx.save();
  const { x, y } = activeSpotlight;
  const radius = 140;

  // Draw radial gradient mask
  const grad = ctx.createRadialGradient(x, y, radius * 0.8, x, y, radius * 1.15);
  grad.addColorStop(0, 'rgba(0, 0, 0, 0)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0.78)');
  
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  
  if (isRemote) {
    let userName = 'Presenter';
    let userColor = '#ff4757';
    for (const user of state.collaborators.values()) {
      if (user.spotlightActive) {
        userName = user.name;
        userColor = user.color;
        break;
      }
    }
    
    ctx.font = `500 12px ${CANVAS_FONT_STACK}`;
    const text = `👀 ${userName}'s Spotlight`;
    const tw = ctx.measureText(text).width;
    
    ctx.fillStyle = 'rgba(13, 17, 23, 0.85)';
    ctx.beginPath();
    ctx.roundRect(x - tw/2 - 12, y + radius + 15, tw + 24, 24, 6);
    ctx.fill();
    
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, x, y + radius + 27);
  }
  
  ctx.restore();
}

// Helper function to draw interactive connection sockets on shapes
function drawShapeSockets(ctx) {
  if (state.currentTool !== 'connector' && state.currentTool !== 'select' && state.currentTool !== 'penconnector') return;
  if (state.isDraggingSelection || state.isResizing || state.isRotating) return;

  let restrictType = null;
  if (state.activeDrawingShape && state.activeDrawingShape.type === 'connector') {
    const fromSocket = state.activeDrawingShape.fromSocket;
    const isFromInput = fromSocket === 'left' || fromSocket === 'top';
    restrictType = isFromInput ? 'output' : 'input';
  }

  for (const shape of state.shapes) {
    if (!isSocketSupported(shape.type)) continue;

    const sockets = ['top', 'right', 'bottom', 'left'];
    for (const socketName of sockets) {
      const pos = getSocketPosition(shape, socketName);
      
      const isHovered = state.hoveredSocket && 
                        state.hoveredSocket.shapeId === shape.id && 
                        state.hoveredSocket.socket === socketName;
      
      let isCompatible = true;
      if (restrictType) {
        if (shape.id === state.activeDrawingShape.fromShapeId) {
          isCompatible = false;
        } else {
          const isInput = socketName === 'left' || socketName === 'top';
          if (restrictType === 'input' && !isInput) isCompatible = false;
          if (restrictType === 'output' && isInput) isCompatible = false;
        }
      }

      ctx.save();
      if (!isCompatible) {
        ctx.globalAlpha = 0.1;
      }

      ctx.beginPath();
      const radius = 6 / state.zoom;
      ctx.arc(pos.x, pos.y, radius, 0, Math.PI * 2);
      
      if (isHovered) {
        ctx.fillStyle = '#2ecc71';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2 / state.zoom;
      } else if (restrictType && isCompatible) {
        // Glowing highlight for compatible sockets during dragging
        ctx.fillStyle = '#3498db';
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2 / state.zoom;
        ctx.shadowColor = '#3498db';
        ctx.shadowBlur = 8;
      } else {
        ctx.fillStyle = 'rgba(52, 152, 219, 0.6)';
        ctx.strokeStyle = '#3498db';
        ctx.lineWidth = 1.5 / state.zoom;
      }
      
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }
  }
}

// Draw beautiful glowing ripple feedback for active clicks/touches
function drawPointerGlow(ctx) {
  if (!state.activePointer) return;

  const p = state.activePointer;
  let animated = false;

  // Animate the ripple (expanding ring)
  if (p.rippleOpacity > 0.01) {
    p.rippleRadius += 1.5; // expands outward
    p.rippleOpacity -= 0.035; // fades out
    if (p.rippleOpacity < 0) p.rippleOpacity = 0;
    animated = true;
  }

  // Animate the continuous glow (solid center core and shadow)
  if (p.isDown) {
    p.glowOpacity = 0.6;
  } else {
    if (p.glowOpacity > 0.01) {
      p.glowOpacity -= 0.06; // fade out quickly on release
      if (p.glowOpacity < 0) p.glowOpacity = 0;
      animated = true;
    }
  }

  const sizeMultiplier = 1 / state.zoom;
  const color = p.activeColor || '#000000';

  // 1. Draw glowing radial gradient halo
  if (p.glowOpacity > 0.01) {
    ctx.save();
    ctx.beginPath();
    const radiusHalo = 24 * sizeMultiplier;
    const grad = ctx.createRadialGradient(p.x, p.y, 1 * sizeMultiplier, p.x, p.y, radiusHalo);
    
    // Support theme/background visibility for light colors
    let resolvedColor = color;
    if (color === '#ffffff' || color.toLowerCase() === '#fff') {
      resolvedColor = state.theme === 'dark' ? '#ffffff' : '#000000';
    }
    
    grad.addColorStop(0, hexToRgba(resolvedColor, p.glowOpacity * 0.7));
    grad.addColorStop(0.3, hexToRgba(resolvedColor, p.glowOpacity * 0.3));
    grad.addColorStop(1, hexToRgba(resolvedColor, 0));
    
    ctx.fillStyle = grad;
    ctx.arc(p.x, p.y, radiusHalo, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 2. Draw expanding ring ripple
  if (p.rippleOpacity > 0.01) {
    ctx.save();
    ctx.beginPath();
    let resolvedColor = color;
    if (color === '#ffffff' || color.toLowerCase() === '#fff') {
      resolvedColor = state.theme === 'dark' ? '#ffffff' : '#000000';
    }
    ctx.strokeStyle = hexToRgba(resolvedColor, p.rippleOpacity);
    ctx.lineWidth = (2.5 * p.rippleOpacity) * sizeMultiplier;
    ctx.arc(p.x, p.y, p.rippleRadius * sizeMultiplier, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  // If animations are active, schedule next frame redraw
  if (animated) {
    state.setDirty();
  } else if (!p.isDown && p.glowOpacity <= 0.01 && p.rippleOpacity <= 0.01) {
    // Completely clean up when finished
    state.activePointer = null;
  }
}

// Main Render Function
export function draw(canvas, ctx) {
  if (!state.isDirty) return;

  const w = canvas.width;
  const h = canvas.height;

  // 1. Clear background (custom color or theme default)
  const defaultBg = state.theme === 'dark' ? '#0d1117' : '#ffffff';
  ctx.fillStyle = state.canvasBgColor || defaultBg;
  ctx.fillRect(0, 0, w, h);

  // 2. Render static background grid
  drawGrid(ctx, w, h);

  // 3. Apply Zoom & Pan Camera transforms
  ctx.save();
  ctx.translate(state.panX, state.panY);
  ctx.scale(state.zoom, state.zoom);

  // Cache any new images
  cacheAllImages();

  // 4. Draw all board shapes
  for (const shape of state.shapes) {
    drawShape(ctx, shape, imageCache, state.shapesMap);
  }

  // 5. Draw active local drawing preview (transient shape)
  if (state.activeDrawingShape) {
    drawShape(ctx, state.activeDrawingShape, imageCache, state.shapesMap);
  }

  // 6. Draw active remote user transient shapes (drawing-in-progress)
  for (const user of state.collaborators.values()) {
    if (user.activeShape) {
      drawShape(ctx, user.activeShape, imageCache, state.shapesMap);
    }
  }

  // 7. Draw local selection bounding box and handles
  drawSelectionBox(ctx);

  // 7.5. Draw connection sockets on all shapes if using connector tool
  drawShapeSockets(ctx);

  // 8. Draw remote user cursors (with position interpolation)
  drawRemoteCursors(ctx);

  // Draw fading laser trails inside workspace transforms
  drawLaserTrails(ctx);

  // Draw pointer glow/ripple feedback
  drawPointerGlow(ctx);

  // 9. Restore transform context
  ctx.restore();

  // Draw spotlight mask on top of everything in screen space coordinates
  drawSpotlight(canvas, ctx);

  // Mark drawing cycle as completed
  state.isDirty = false;
}

// RequestAnimationFrame animation orchestrator loop
let animFrameId = null;

export function startAnimationLoop(canvas, ctx) {
  function loop() {
    draw(canvas, ctx);
    animFrameId = requestAnimationFrame(loop);
  }
  // Initial frame
  state.setDirty();
  loop();
}

export function stopAnimationLoop() {
  if (animFrameId) {
    cancelAnimationFrame(animFrameId);
  }
}
