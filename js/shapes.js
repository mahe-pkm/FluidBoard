// Whiteboard Shapes & Geometry Module

// Resolved font stack for Canvas2D context (canvas cannot parse CSS variables)
const CANVAS_FONT_STACK = "'Outfit', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif";

export const ICON_PATHS = {
  vs_code: "M17 2 L22 5.5 V18.5 L17 22 L6.5 14 L2 17.5 V6.5 L6.5 10 Z M6.5 10 L17 18 V6 L6.5 14 Z",
  cursor_editor: "M 3 3 L 3 17 L 7.5 13.5 L 11 19 L 13 17.8 L 9.5 12.5 L 14 12 Z M 16 4 L 17 6.5 L 19.5 7.5 L 17 8.5 L 16 11 L 15 8.5 L 12.5 7.5 L 15 6.5 Z",
  antigravity: "M 12 2 C 7 2 5 6 5 11 C 5 15 7 18 10 19.5 L 10.5 22 H 13.5 L 14 19.5 C 17 18 19 15 19 11 C 19 6 17 2 12 2 Z M 8 7 C 9.5 7 10 9 10 11 C 10 13 9.5 15 8 15 M 16 7 C 14.5 7 14 9 14 11 C 14 13 14.5 15 16 15 M 11 22 H 13 V 24 H 11 Z",
  codex: "M 2 5 C 6 5 10 7 12 8 C 14 7 18 5 22 5 V 19 C 18 19 14 21 12 22 C 10 21 6 19 2 19 Z M 12 8 V 22 M 8 11 L 6 13 L 8 15 M 16 11 L 18 13 L 16 15 M 13 10 L 11 16",
  localhost: "M 2 3 H 22 V 15 H 2 Z M 5 6 H 19 V 12 H 5 Z M 8 15 L 6 21 H 18 L 16 15 Z M 5 21 H 19 V 22 H 5 Z",
  terminal: "M 2 4 H 22 V 20 H 2 Z M 6 8 L 10 11 L 6 14 M 12 14 H 17",
  wordpress: "M 12 2 C 6.5 2 2 6.5 2 12 C 2 17.5 6.5 22 12 22 C 17.5 22 22 17.5 22 12 C 22 6.5 17.5 2 12 2 Z M 5.5 8 L 9 17 L 12 10 L 15 17 L 18.5 8 M 7 8 L 9.5 15 L 12 9 L 14.5 15 L 17 8",
  custom_website: "M 2 4 H 22 V 20 H 2 Z M 2 8 H 22 M 4 6 A 0.8 0.8 0 1 1 4 5.9 M 6.5 6 A 0.8 0.8 0 1 1 6.5 5.9 M 9 6 A 0.8 0.8 0 1 1 9 5.9 M 8 8 V 20 M 10 11 H 20 M 10 14 H 17 M 10 17 H 19",
  git_logo: "M 12 2 L 22 12 L 12 22 L 2 12 Z M 12 7 V 17 M 12 12 C 12 12 14 13 14 15 M 12 7.5 A 1.5 1.5 0 1 1 12 7.4 M 12 16.5 A 1.5 1.5 0 1 1 12 16.4 M 14 16.5 A 1.5 1.5 0 1 1 14 16.4",
  git_branch: "M 6 4 V 20 M 6 12 C 10 12 14 14 14 17 M 6 5 A 2 2 0 1 1 6 4.9 M 6 19 A 2 2 0 1 1 6 18.9 M 14 18 A 2 2 0 1 1 14 17.9",
  hostinger: "M 3 4 H 21 V 8 H 3 Z M 6 6 H 7 M 9 6 H 18 M 3 10 H 21 V 14 H 3 Z M 6 12 H 7 M 9 12 H 18 M 3 16 H 21 V 20 H 3 Z M 6 18 H 7 M 9 18 H 18",
  vercel: "M 12 2 L 23 21 H 1 Z",
  domain: "M 12 2 C 17.5 2 22 6.5 22 12 C 22 17.5 17.5 22 12 22 C 6.5 22 2 17.5 2 12 C 2 6.5 6.5 2 12 2 Z M 4 12 H 20 M 12 2 V 22 M 12 2 C 15 5 15 19 12 22 C 9 19 9 5 12 2 Z M 13 13 H 23 V 21 H 13 Z M 16 17 A 1 1 0 1 1 16 16.9",
  dns: "M 2 4 H 8 V 10 H 2 Z M 16 4 H 22 V 10 H 16 Z M 9 14 H 15 V 20 H 9 Z M 5 10 V 17 H 9 M 15 17 H 19 V 10",
  database: "M 4 3 C 4 1.5 7.5 1 12 1 C 16.5 1 20 1.5 20 3 V 21 C 20 22.5 16.5 23 12 23 C 7.5 23 4 22.5 4 21 Z M 4 9 C 4 10.5 7.5 11 12 11 C 16.5 11 20 10.5 20 9 M 4 15 C 4 16.5 7.5 17 12 17 C 16.5 17 20 16.5 20 15",
  photography: "M 2 6 H 7 L 9 3 H 15 L 17 6 H 22 V 21 H 2 Z M 12 13.5 A 4 4 0 1 1 12 13.4 M 12 13.5 A 2 2 0 1 1 12 13.4 M 5 8 A 1 1 0 1 1 5 7.9",
  comfyui: "M 2 6 H 6 M 2 18 H 6 M 6 3 H 18 V 21 H 6 Z M 6 8 H 18 M 18 12 H 22",
  photoshop: "M 2 2 H 22 V 22 H 2 Z M 5 6 V 18 M 5 6 H 9 C 11 6 12 7 12 9 C 12 11 11 12 9 12 H 5 M 14 14.5 C 14 13.5 15 13 16.5 13 C 18 13 19 13.5 19 14.5 C 19 16 14 15.5 14 17 C 14 18 15 18.5 16.5 18.5 C 18 18.5 19 18 19 17",
  illustrator: "M 2 2 H 22 V 22 H 2 Z M 8.5 6 L 5 17 M 8.5 6 L 12 17 M 6.5 13 H 10.5 M 16 10 V 17 M 16 7 A 0.8 0.8 0 1 1 16 6.9",
  premiere: "M 2 2 H 22 V 22 H 2 Z M 6 6 V 18 M 6 6 H 11 C 13.5 6 14.5 7.5 14.5 9.5 C 14.5 11.5 13.5 13 11 13 H 6 M 17 10 V 18 M 17 12 C 18 10.5 19.5 10.5 20.5 11",
  after_effects: "M 2 2 H 22 V 22 H 2 Z M 8.5 6 L 5 17 M 8.5 6 L 12 17 M 6.5 13 H 10.5 M 19 14 H 14.5 C 14.5 12 16.5 11.5 17.5 11.5 C 19 11.5 19.5 12.5 19.5 13.5 M 19 15 C 19 17 18 18 16.5 18 C 15 18 14.5 17 14.5 15",
  canva: "M 19 7 C 17 4.5 13 4 10 5.5 C 6 7.5 4 11 4 15 C 4 19 7 21 11.5 21 C 15 21 18.5 19 19.5 16 M 17 11 C 15 9 12 9 10 11 C 8.5 12.5 8.5 15 10 16.5 C 12 18 15 18 17 16"
};

// Generate a random ID
export const generateId = () => Math.random().toString(36).substring(2, 9);

// Create shape factories
export function createShape(type, x, y, options = {}) {
  const shape = {
    id: options.id || generateId(),
    type,
    x,
    y,
    width: options.width || 0,
    height: options.height || 0,
    strokeColor: options.strokeColor || '#000000',
    fillColor: options.fillColor || 'transparent',
    fillStyle: options.fillStyle || 'none',
    strokeWidth: options.strokeWidth || 2,
    strokeStyle: options.strokeStyle || 'solid', // 'solid', 'dashed', 'dotted'
    opacity: options.opacity !== undefined ? options.opacity : 1.0,
    rotation: options.rotation || 0, // In radians
    points: options.points ? [...options.points] : [], // For pencil/highlighter
    text: options.text || '',
    fontSize: options.fontSize || 18,
    imgSrc: options.imgSrc || null,
    aspectRatio: options.aspectRatio || 1.0,
    iconName: options.iconName || null,
    fromShapeId: options.fromShapeId || null,
    toShapeId: options.toShapeId || null,
    fromSocket: options.fromSocket || null,
    toSocket: options.toSocket || null,
    endPoint: options.endPoint ? { ...options.endPoint } : null,
    startArrowStyle: options.startArrowStyle || 'arrow', // 'arrow','open','dot','diamond','anchor','none'
    endArrowStyle: options.endArrowStyle || 'arrow',
  };

  return shape;
}

// Get the center point of a shape
export function getShapeCenter(shape) {
  const bounds = getShapeBounds(shape);
  return {
    x: bounds.minX + (bounds.maxX - bounds.minX) / 2,
    y: bounds.minY + (bounds.maxY - bounds.minY) / 2,
  };
}

// Calculate the axis-aligned bounding box of a shape (before rotation)
export function getShapeBounds(shape) {
  if (shape.type === 'pencil' || shape.type === 'highlighter' || shape.type === 'calligraphy' || shape.type === 'penconnector') {
    if (!shape.points || shape.points.length === 0) {
      return { minX: shape.x, minY: shape.y, maxX: shape.x, maxY: shape.y };
    }
    let minX = Infinity, minY = Infinity;
    let maxX = -Infinity, maxY = -Infinity;
    for (const p of shape.points) {
      minX = Math.min(minX, p.x);
      minY = Math.min(minY, p.y);
      maxX = Math.max(maxX, p.x);
      maxY = Math.max(maxY, p.y);
    }
    return { minX, minY, maxX, maxY };
  }

  if (shape.type === 'line' || shape.type === 'arrow' || shape.type === 'biarrow') {
    return {
      minX: Math.min(shape.x, shape.x + shape.width),
      minY: Math.min(shape.y, shape.y + shape.height),
      maxX: Math.max(shape.x, shape.x + shape.width),
      maxY: Math.max(shape.y, shape.y + shape.height),
    };
  }

  // Rectangle, Ellipse, Text, Sticky, Image
  const x1 = shape.x;
  const y1 = shape.y;
  const x2 = shape.x + shape.width;
  const y2 = shape.y + shape.height;

  return {
    minX: Math.min(x1, x2),
    minY: Math.min(y1, y2),
    maxX: Math.max(x1, x2),
    maxY: Math.max(y1, y2),
  };
}

// Distance from point to line segment
function distToSegment(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) return Math.hypot(px - x1, py - y1);
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

// Convert coordinates to shape local coordinates (anti-rotate around shape center)
export function toLocalCoords(px, py, shape) {
  const center = getShapeCenter(shape);
  const dx = px - center.x;
  const dy = py - center.y;
  
  // Rotate anti-clockwise by shape.rotation
  const rot = shape.rotation || 0;
  const cos = Math.cos(-rot);
  const sin = Math.sin(-rot);
  
  const rx = center.x + dx * cos - dy * sin;
  const ry = center.y + dx * sin + dy * cos;
  
  return { x: rx, y: ry };
}

// Get the absolute coordinate of a named socket on a shape
export function getSocketPosition(shape, socketName) {
  if (!shape) return { x: 0, y: 0 };
  
  const bounds = getShapeBounds(shape);
  const cx = bounds.minX + (bounds.maxX - bounds.minX) / 2;
  const cy = bounds.minY + (bounds.maxY - bounds.minY) / 2;
  
  let sx = cx;
  let sy = cy;
  
  if (socketName === 'top') {
    sx = cx;
    sy = bounds.minY;
  } else if (socketName === 'right') {
    sx = bounds.maxX;
    sy = cy;
  } else if (socketName === 'bottom') {
    sx = cx;
    sy = bounds.maxY;
  } else if (socketName === 'left') {
    sx = bounds.minX;
    sy = cy;
  }
  
  // Rotate (sx, sy) around (cx, cy) by shape.rotation
  const dx = sx - cx;
  const dy = sy - cy;
  const cos = Math.cos(shape.rotation || 0);
  const sin = Math.sin(shape.rotation || 0);
  
  return {
    x: cx + dx * cos - dy * sin,
    y: cy + dx * sin + dy * cos
  };
}

// Check if a shape type supports interactive sockets/connections
export function isSocketSupported(type) {
  const unsupported = [
    'pencil', 'highlighter', 'calligraphy', 'line', 'arrow', 'biarrow',
    'connector', 'penconnector'
  ];
  return !unsupported.includes(type);
}

// Find the nearest socket on any shape within a threshold, optionally snapping to containing shape
export function findNearestSocket(px, py, shapes, excludeShapeId = null, restrictType = null, options = {}) {
  const threshold = options.threshold !== undefined ? options.threshold : 20;
  const checkInsideShape = options.checkInsideShape || false;

  // 1. Check if the point is inside any shape that supports sockets
  if (checkInsideShape) {
    // Iterate reverse (front to back)
    for (let i = shapes.length - 1; i >= 0; i--) {
      const shape = shapes[i];
      if (shape.id === excludeShapeId || shape.type === 'connector') continue;
      if (!isSocketSupported(shape.type)) continue;

      if (isPointInShape(px, py, shape, null)) {
        // Find nearest socket on this shape (no distance threshold since point is inside)
        let nearestSocket = null;
        let minDist = Infinity;
        const sockets = ['top', 'right', 'bottom', 'left'];
        for (const socketName of sockets) {
          if (restrictType) {
            const isInput = socketName === 'left' || socketName === 'top';
            if (restrictType === 'input' && !isInput) continue;
            if (restrictType === 'output' && isInput) continue;
          }
          const pos = getSocketPosition(shape, socketName);
          const dist = Math.hypot(px - pos.x, py - pos.y);
          if (dist < minDist) {
            minDist = dist;
            nearestSocket = {
              shapeId: shape.id,
              socket: socketName,
              x: pos.x,
              y: pos.y
            };
          }
        }
        if (nearestSocket) {
          return nearestSocket;
        }
      }
    }
  }

  // 2. Fall back to standard proximity check
  let nearest = null;
  let minDist = threshold;
  
  for (const shape of shapes) {
    if (shape.id === excludeShapeId || shape.type === 'connector') continue;
    
    // Only check shapes that support sockets
    if (!isSocketSupported(shape.type)) continue;
    
    const sockets = ['top', 'right', 'bottom', 'left'];
    for (const socketName of sockets) {
      if (restrictType) {
        const isInput = socketName === 'left' || socketName === 'top';
        if (restrictType === 'input' && !isInput) continue;
        if (restrictType === 'output' && isInput) continue;
      }

      const pos = getSocketPosition(shape, socketName);
      const dist = Math.hypot(px - pos.x, py - pos.y);
      if (dist < minDist) {
        minDist = dist;
        nearest = {
          shapeId: shape.id,
          socket: socketName,
          x: pos.x,
          y: pos.y
        };
      }
    }
  }
  return nearest;
}

// Hit-Testing: Check if coordinate (x,y) hits a shape
export function isPointInShape(px, py, shape, shapesMap = null) {
  if (shape.type === 'connector') {
    let p1 = { x: shape.x, y: shape.y };
    let p2 = shape.endPoint ? { ...shape.endPoint } : { x: shape.x + shape.width, y: shape.y + shape.height };
    
    if (shape.fromShapeId && shapesMap) {
      const fromShape = shapesMap.get(shape.fromShapeId);
      if (fromShape) {
        p1 = getSocketPosition(fromShape, shape.fromSocket);
      }
    }
    if (shape.toShapeId && shapesMap) {
      const toShape = shapesMap.get(shape.toShapeId);
      if (toShape) {
        p2 = getSocketPosition(toShape, shape.toSocket);
      }
    }
    
    // Calculate control points
    const distance = Math.hypot(p2.x - p1.x, p2.y - p1.y);
    const offset = Math.max(40, Math.min(150, distance * 0.4));
    
    let c1 = { x: p1.x, y: p1.y };
    let c2 = { x: p2.x, y: p2.y };
    
    if (shape.fromSocket === 'right') {
      c1.x += offset;
    } else if (shape.fromSocket === 'left') {
      c1.x -= offset;
    } else if (shape.fromSocket === 'bottom') {
      c1.y += offset;
    } else if (shape.fromSocket === 'top') {
      c1.y -= offset;
    } else {
      c1.x += (p2.x > p1.x ? offset : -offset);
    }
    
    if (shape.toSocket === 'right') {
      c2.x += offset;
    } else if (shape.toSocket === 'left') {
      c2.x -= offset;
    } else if (shape.toSocket === 'bottom') {
      c2.y += offset;
    } else if (shape.toSocket === 'top') {
      c2.y -= offset;
    } else {
      if (shape.fromSocket === 'right') {
        c2.x -= offset;
      } else if (shape.fromSocket === 'left') {
        c2.x += offset;
      } else if (shape.fromSocket === 'bottom') {
        c2.y -= offset;
      } else if (shape.fromSocket === 'top') {
        c2.y += offset;
      } else {
        c2.x -= (p2.x > p1.x ? offset : -offset);
      }
    }
    
    const threshold = 8;
    // Sample segments along the cubic bezier curve
    let lastPoint = { ...p1 };
    let minCurveDist = Infinity;
    const steps = 10;
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const mt = 1 - t;
      const w1 = mt * mt * mt;
      const w2 = 3 * mt * mt * t;
      const w3 = 3 * mt * t * t;
      const w4 = t * t * t;
      
      const currPoint = {
        x: w1 * p1.x + w2 * c1.x + w3 * c2.x + w4 * p2.x,
        y: w1 * p1.y + w2 * c1.y + w3 * c2.y + w4 * p2.y
      };
      
      const dist = distToSegment(px, py, lastPoint.x, lastPoint.y, currPoint.x, currPoint.y);
      if (dist < minCurveDist) {
        minCurveDist = dist;
      }
      lastPoint = currPoint;
    }
    return minCurveDist <= threshold + (shape.strokeWidth / 2);
  }

  // 1. Transform coordinates to local space to handle rotation
  const local = toLocalCoords(px, py, shape);
  const lx = local.x;
  const ly = local.y;

  const bounds = getShapeBounds(shape);
  const threshold = 8; // Margin of error for clicks

  switch (shape.type) {
    case 'pencil':
    case 'highlighter': {
      // Check if near any segment
      if (shape.points.length < 2) return false;
      for (let i = 0; i < shape.points.length - 1; i++) {
        const p1 = shape.points[i];
        const p2 = shape.points[i + 1];
        const dist = distToSegment(lx, ly, p1.x, p1.y, p2.x, p2.y); // Fix: this was using p1.x, p2.y previously. Wait, let's fix it to p1.x, p1.y, p2.x, p2.y!
        if (dist <= threshold + (shape.strokeWidth / 2)) {
          return true;
        }
      }
      return false;
    }

    case 'line':
    case 'arrow': {
      const x2 = shape.x + shape.width;
      const y2 = shape.y + shape.height;
      const dist = distToSegment(lx, ly, shape.x, shape.y, x2, y2);
      return dist <= threshold + (shape.strokeWidth / 2);
    }

    case 'rectangle':
    case 'sticky':
    case 'image':
    case 'icon': {
      return (
        lx >= bounds.minX &&
        lx <= bounds.maxX &&
        ly >= bounds.minY &&
        ly <= bounds.maxY
      );
    }

    case 'ellipse': {
      const rx = shape.width / 2;
      const ry = shape.height / 2;
      if (rx === 0 || ry === 0) return false;
      const cx = shape.x + rx;
      const cy = shape.y + ry;
      const dx = lx - cx;
      const dy = ly - cy;
      // Ellipse formula: (x-cx)^2 / rx^2 + (y-cy)^2 / ry^2 <= 1
      const normalizedDist = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      
      // If filled, check inside. If transparent, check outline with threshold.
      if (shape.fillStyle !== 'none') {
        return normalizedDist <= 1.05; // Slightly padded
      } else {
        // Outline only hit test
        const rRatio = Math.sqrt(normalizedDist);
        const thicknessRatio = (threshold + shape.strokeWidth) / Math.max(rx, ry);
        return Math.abs(rRatio - 1) <= thicknessRatio;
      }
    }

    case 'text': {
      return (
        lx >= bounds.minX &&
        lx <= bounds.maxX &&
        ly >= bounds.minY &&
        ly <= bounds.maxY
      );
    }

    case 'triangle':
    case 'right_triangle':
    case 'diamond':
    case 'pentagon':
    case 'hexagon':
    case 'star':
    case 'heart':
    case 'cloud':
    case 'chevron':
    case 'speech_bubble':
    case 'octagon':
    case 'parallelogram':
    case 'trapezoid':
    case 'star6':
    case 'cross':
    case 'arrow_right_block':
    case 'document_shape':
    case 'manual_input': {
      const vertices = getShapeVertices(shape);
      if (shape.fillStyle !== 'none') {
        return isPointInPolygon(lx, ly, vertices);
      } else {
        return isPointNearPolygonOutline(lx, ly, vertices, threshold + (shape.strokeWidth / 2));
      }
    }

    case 'rounded_rect':
    case 'no_entry':
    case 'zone': {
      return (
        lx >= bounds.minX &&
        lx <= bounds.maxX &&
        ly >= bounds.minY &&
        ly <= bounds.maxY
      );
    }

    case 'biarrow': {
      const x2 = shape.x + shape.width;
      const y2 = shape.y + shape.height;
      const dist = distToSegment(lx, ly, shape.x, shape.y, x2, y2);
      return dist <= threshold + (shape.strokeWidth / 2);
    }

    case 'calligraphy': {
      if (shape.points.length < 2) return false;
      for (let i = 0; i < shape.points.length - 1; i++) {
        const p1 = shape.points[i];
        const p2 = shape.points[i + 1];
        const dist = distToSegment(lx, ly, p1.x, p1.y, p2.x, p2.y);
        if (dist <= threshold + (shape.strokeWidth)) {
          return true;
        }
      }
      return false;
    }

    default:
      return false;
  }
}

// Helper: Point in polygon ray-casting
function isPointInPolygon(px, py, vertices) {
  let inside = false;
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
    const xi = vertices[i].x, yi = vertices[i].y;
    const xj = vertices[j].x, yj = vertices[j].y;
    const intersect = ((yi > py) !== (yj > py))
        && (px < (xj - xi) * (py - yi) / (yj - yi) + xi);
    if (intersect) inside = !inside;
  }
  return inside;
}

// Helper: Point near polygon outline
function isPointNearPolygonOutline(px, py, vertices, maxDist) {
  for (let i = 0; i < vertices.length; i++) {
    const p1 = vertices[i];
    const p2 = vertices[(i + 1) % vertices.length];
    if (distToSegment(px, py, p1.x, p1.y, p2.x, p2.y) <= maxDist) {
      return true;
    }
  }
  return false;
}

// Helper: Cubic Bezier sampler
function sampleBezier(x1, y1, cp1x, cp1y, cp2x, cp2y, x2, y2, numPoints = 6) {
  const points = [];
  for (let i = 0; i <= numPoints; i++) {
    const t = i / numPoints;
    const mt = 1 - t;
    const w1 = mt * mt * mt;
    const w2 = 3 * mt * mt * t;
    const w3 = 3 * mt * t * t;
    const w4 = t * t * t;
    points.push({
      x: w1 * x1 + w2 * cp1x + w3 * cp2x + w4 * x2,
      y: w1 * y1 + w2 * cp1y + w3 * cp2y + w4 * y2
    });
  }
  return points;
}

export function getTriangleVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  return [
    { x: x + w / 2, y: y },
    { x: x + w, y: y + h },
    { x: x, y: y + h }
  ];
}

export function getRightTriangleVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  return [
    { x: x, y: y },
    { x: x + w, y: y + h },
    { x: x, y: y + h }
  ];
}

export function getDiamondVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  return [
    { x: x + w / 2, y: y },
    { x: x + w, y: y + h / 2 },
    { x: x + w / 2, y: y + h },
    { x: x, y: y + h / 2 }
  ];
}

export function getPentagonVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  return [
    { x: x + w / 2, y: y },
    { x: x + w, y: y + h * 0.38 },
    { x: x + w * 0.81, y: y + h },
    { x: x + w * 0.19, y: y + h },
    { x: x, y: y + h * 0.38 }
  ];
}

export function getHexagonVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  return [
    { x: x + w / 2, y: y },
    { x: x + w, y: y + h * 0.25 },
    { x: x + w, y: y + h * 0.75 },
    { x: x + w / 2, y: y + h },
    { x: x, y: y + h * 0.75 },
    { x: x, y: y + h * 0.25 }
  ];
}

export function getStarVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rx = w / 2;
  const ry = h / 2;
  const rix = rx * 0.4;
  const riy = ry * 0.4;
  const vertices = [];
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const rCurrX = i % 2 === 0 ? rx : rix;
    const rCurrY = i % 2 === 0 ? ry : riy;
    vertices.push({
      x: cx + rCurrX * Math.cos(angle),
      y: cy + rCurrY * Math.sin(angle)
    });
  }
  return vertices;
}

export function getChevronVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  return [
    { x: x, y: y },
    { x: x + w * 0.6, y: y },
    { x: x + w, y: y + h / 2 },
    { x: x + w * 0.6, y: y + h },
    { x: x, y: y + h },
    { x: x + w * 0.4, y: y + h / 2 }
  ];
}

export function getHeartVertices(shape, numSamples = 6) {
  const { x, y, width: w, height: h } = shape;
  const pts = [];
  pts.push(...sampleBezier(
    x + w/2, y + h,
    x - w*0.05, y + h*0.6,
    x - w*0.05, y,
    x + w*0.25, y,
    numSamples
  ));
  pts.push(...sampleBezier(
    x + w*0.25, y,
    x + w*0.45, y,
    x + w/2, y + h*0.2,
    x + w/2, y + h*0.2,
    numSamples
  ));
  pts.push(...sampleBezier(
    x + w/2, y + h*0.2,
    x + w/2, y + h*0.2,
    x + w*0.55, y,
    x + w*0.75, y,
    numSamples
  ));
  pts.push(...sampleBezier(
    x + w*0.75, y,
    x + w*1.05, y,
    x + w*1.05, y + h*0.6,
    x + w/2, y + h,
    numSamples
  ));
  return pts;
}

export function getCloudVertices(shape, numSamples = 6) {
  const { x, y, width: w, height: h } = shape;
  const pts = [];
  pts.push(...sampleBezier(
    x + w * 0.25, y + h * 0.8,
    x + w * 0.05, y + h * 0.8,
    x + w * 0.05, y + h * 0.5,
    x + w * 0.2, y + h * 0.45,
    numSamples
  ));
  pts.push(...sampleBezier(
    x + w * 0.2, y + h * 0.45,
    x + w * 0.15, y + h * 0.2,
    x + w * 0.4, y + h * 0.15,
    x + w * 0.5, y + h * 0.3,
    numSamples
  ));
  pts.push(...sampleBezier(
    x + w * 0.5, y + h * 0.3,
    x + w * 0.6, y + h * 0.1,
    x + w * 0.85, y + h * 0.2,
    x + w * 0.8, y + h * 0.45,
    numSamples
  ));
  pts.push(...sampleBezier(
    x + w * 0.8, y + h * 0.45,
    x + w * 0.95, y + h * 0.5,
    x + w * 0.95, y + h * 0.8,
    x + w * 0.75, y + h * 0.8,
    numSamples
  ));
  pts.push(...sampleBezier(
    x + w * 0.75, y + h * 0.8,
    x + w * 0.6, y + h * 0.9,
    x + w * 0.4, y + h * 0.9,
    x + w * 0.25, y + h * 0.8,
    numSamples
  ));
  return pts;
}

export function getSpeechBubbleVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  const r = Math.min(12, w * 0.1, h * 0.1);
  const bh = h * 0.8;
  return [
    { x: x + r, y: y },
    { x: x + w - r, y: y },
    { x: x + w, y: y + r },
    { x: x + w, y: y + bh - r },
    { x: x + w - r, y: y + bh },
    { x: x + w * 0.4, y: y + bh },
    { x: x + w * 0.1, y: y + h },
    { x: x + w * 0.25, y: y + bh },
    { x: x + r, y: y + bh },
    { x: x, y: y + bh - r },
    { x: x, y: y + r }
  ];
}

export function getOctagonVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  const inset = Math.min(w, h) * 0.2929; // 1 - cos(45°) ≈ 0.2929
  return [
    { x: x + inset, y: y },
    { x: x + w - inset, y: y },
    { x: x + w, y: y + inset },
    { x: x + w, y: y + h - inset },
    { x: x + w - inset, y: y + h },
    { x: x + inset, y: y + h },
    { x: x, y: y + h - inset },
    { x: x, y: y + inset }
  ];
}

export function getParallelogramVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  const offset = w * 0.2;
  return [
    { x: x + offset, y: y },
    { x: x + w, y: y },
    { x: x + w - offset, y: y + h },
    { x: x, y: y + h }
  ];
}

export function getTrapezoidVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  const inset = w * 0.2;
  return [
    { x: x + inset, y: y },
    { x: x + w - inset, y: y },
    { x: x + w, y: y + h },
    { x: x, y: y + h }
  ];
}

export function getStar6Vertices(shape) {
  const { x, y, width: w, height: h } = shape;
  const cx = x + w / 2;
  const cy = y + h / 2;
  const rx = w / 2;
  const ry = h / 2;
  const rix = rx * 0.5;
  const riy = ry * 0.5;
  const vertices = [];
  for (let i = 0; i < 12; i++) {
    const angle = -Math.PI / 2 + i * Math.PI / 6;
    const rCurrX = i % 2 === 0 ? rx : rix;
    const rCurrY = i % 2 === 0 ? ry : riy;
    vertices.push({
      x: cx + rCurrX * Math.cos(angle),
      y: cy + rCurrY * Math.sin(angle)
    });
  }
  return vertices;
}

export function getCrossVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  const armW = Math.min(w, h) * 0.3;
  const left = x;
  const right = x + w;
  const top = y;
  const bottom = y + h;
  const cx = x + w / 2;
  const cy = y + h / 2;
  return [
    { x: cx - armW / 2, y: top },
    { x: cx + armW / 2, y: top },
    { x: cx + armW / 2, y: cy - armW / 2 },
    { x: right, y: cy - armW / 2 },
    { x: right, y: cy + armW / 2 },
    { x: cx + armW / 2, y: cy + armW / 2 },
    { x: cx + armW / 2, y: bottom },
    { x: cx - armW / 2, y: bottom },
    { x: cx - armW / 2, y: cy + armW / 2 },
    { x: left, y: cy + armW / 2 },
    { x: left, y: cy - armW / 2 },
    { x: cx - armW / 2, y: cy - armW / 2 }
  ];
}

export function getArrowRightBlockVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  const notchX = w * 0.6;
  const arrowInset = h * 0.2;
  return [
    { x: x, y: y + arrowInset },
    { x: x + notchX, y: y + arrowInset },
    { x: x + notchX, y: y },
    { x: x + w, y: y + h / 2 },
    { x: x + notchX, y: y + h },
    { x: x + notchX, y: y + h - arrowInset },
    { x: x, y: y + h - arrowInset }
  ];
}

export function getDocumentShapeVertices(shape, numSamples = 10) {
  const { x, y, width: w, height: h } = shape;
  const pts = [];
  pts.push({ x: x, y: y });
  pts.push({ x: x + w, y: y });
  pts.push({ x: x + w, y: y + h * 0.85 });
  // Sample the wavy bottom edge
  for (let i = numSamples; i >= 0; i--) {
    const t = i / numSamples;
    const px = x + w * t;
    const waveY = y + h * 0.85 + Math.sin(t * Math.PI * 2) * h * 0.1;
    pts.push({ x: px, y: waveY });
  }
  return pts;
}

export function getManualInputVertices(shape) {
  const { x, y, width: w, height: h } = shape;
  const slant = h * 0.2;
  return [
    { x: x, y: y + slant },
    { x: x + w, y: y },
    { x: x + w, y: y + h },
    { x: x, y: y + h }
  ];
}

export function getShapeVertices(shape) {
  switch (shape.type) {
    case 'triangle': return getTriangleVertices(shape);
    case 'right_triangle': return getRightTriangleVertices(shape);
    case 'diamond': return getDiamondVertices(shape);
    case 'pentagon': return getPentagonVertices(shape);
    case 'hexagon': return getHexagonVertices(shape);
    case 'star': return getStarVertices(shape);
    case 'heart': return getHeartVertices(shape);
    case 'cloud': return getCloudVertices(shape);
    case 'chevron': return getChevronVertices(shape);
    case 'speech_bubble': return getSpeechBubbleVertices(shape);
    case 'octagon': return getOctagonVertices(shape);
    case 'parallelogram': return getParallelogramVertices(shape);
    case 'trapezoid': return getTrapezoidVertices(shape);
    case 'star6': return getStar6Vertices(shape);
    case 'cross': return getCrossVertices(shape);
    case 'arrow_right_block': return getArrowRightBlockVertices(shape);
    case 'document_shape': return getDocumentShapeVertices(shape);
    case 'manual_input': return getManualInputVertices(shape);
    default: return [];
  }
}

// Draw a specific shape onto the canvas 2D context
export function drawShape(ctx, shape, imageCache = null, shapesMap = null) {
  ctx.save();

  // Set opacity
  ctx.globalAlpha = shape.opacity;

  // Apply rotation around center
  const rot = shape.rotation || 0;
  if (rot !== 0 && shape.type !== 'connector') {
    const center = getShapeCenter(shape);
    ctx.translate(center.x, center.y);
    ctx.rotate(rot);
    ctx.translate(-center.x, -center.y);
  }

  // Set line styling
  ctx.strokeStyle = shape.strokeColor;
  ctx.lineWidth = shape.strokeWidth;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Apply line styles
  if (shape.strokeStyle === 'dashed') {
    ctx.setLineDash([shape.strokeWidth * 3, shape.strokeWidth * 2]);
  } else if (shape.strokeStyle === 'dotted') {
    ctx.setLineDash([1, shape.strokeWidth * 2]);
  } else {
    ctx.setLineDash([]);
  }

  // Prepare fill color based on style
  let fillColor = shape.fillColor;
  if (shape.fillStyle === 'none') {
    fillColor = 'transparent';
  } else if (shape.fillStyle === 'semi') {
    // Add alpha translucency
    ctx.fillStyle = hexToRgba(shape.strokeColor, 0.2);
  } else {
    ctx.fillStyle = shape.fillColor !== 'transparent' ? shape.fillColor : shape.strokeColor;
  }

  switch (shape.type) {
    case 'pencil':
    case 'highlighter': {
      if (shape.points.length === 0) break;
      
      // If highlighter, use destination-over composition or alpha
      if (shape.type === 'highlighter') {
        ctx.strokeStyle = hexToRgba(shape.strokeColor, 0.4);
        ctx.lineWidth = Math.max(12, shape.strokeWidth * 4);
        ctx.lineCap = 'square';
      }

      ctx.beginPath();
      
      // Bezier curve smoothing using midpoints
      if (shape.points.length > 2) {
        ctx.moveTo(shape.points[0].x, shape.points[0].y);
        for (let i = 1; i < shape.points.length - 2; i++) {
          const xc = (shape.points[i].x + shape.points[i + 1].x) / 2;
          const yc = (shape.points[i].y + shape.points[i + 1].y) / 2;
          ctx.quadraticCurveTo(shape.points[i].x, shape.points[i].y, xc, yc);
        }
        // curve to last two points
        ctx.quadraticCurveTo(
          shape.points[shape.points.length - 2].x,
          shape.points[shape.points.length - 2].y,
          shape.points[shape.points.length - 1].x,
          shape.points[shape.points.length - 1].y
        );
      } else if (shape.points.length === 2) {
        ctx.moveTo(shape.points[0].x, shape.points[0].y);
        ctx.lineTo(shape.points[1].x, shape.points[1].y);
      } else {
        ctx.arc(shape.points[0].x, shape.points[0].y, ctx.lineWidth / 2, 0, Math.PI * 2);
        ctx.fill();
        break;
      }
      ctx.stroke();
      break;
    }

    case 'rectangle': {
      ctx.beginPath();
      ctx.rect(shape.x, shape.y, shape.width, shape.height);
      
      if (shape.fillStyle !== 'none') {
        ctx.fill();
      }
      ctx.stroke();
      break;
    }

    case 'ellipse': {
      ctx.beginPath();
      const rx = Math.abs(shape.width / 2);
      const ry = Math.abs(shape.height / 2);
      const cx = shape.x + shape.width / 2;
      const cy = shape.y + shape.height / 2;
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      
      if (shape.fillStyle !== 'none') {
        ctx.fill();
      }
      ctx.stroke();
      break;
    }

    case 'triangle': {
      const vertices = getTriangleVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'right_triangle': {
      const vertices = getRightTriangleVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'diamond': {
      const vertices = getDiamondVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'pentagon': {
      const vertices = getPentagonVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'hexagon': {
      const vertices = getHexagonVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'star': {
      const vertices = getStarVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'chevron': {
      const vertices = getChevronVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'heart': {
      const { x, y, width: w, height: h } = shape;
      ctx.beginPath();
      ctx.moveTo(x + w / 2, y + h);
      ctx.bezierCurveTo(x - w * 0.05, y + h * 0.6, x - w * 0.05, y, x + w * 0.25, y);
      ctx.bezierCurveTo(x + w * 0.45, y, x + w / 2, y + h * 0.2, x + w / 2, y + h * 0.2);
      ctx.bezierCurveTo(x + w / 2, y + h * 0.2, x + w * 0.55, y, x + w * 0.75, y);
      ctx.bezierCurveTo(x + w * 1.05, y, x + w * 1.05, y + h * 0.6, x + w / 2, y + h);
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'cloud': {
      const { x, y, width: w, height: h } = shape;
      ctx.beginPath();
      ctx.moveTo(x + w * 0.25, y + h * 0.8);
      ctx.bezierCurveTo(x + w * 0.05, y + h * 0.8, x + w * 0.05, y + h * 0.5, x + w * 0.2, y + h * 0.45);
      ctx.bezierCurveTo(x + w * 0.15, y + h * 0.2, x + w * 0.4, y + h * 0.15, x + w * 0.5, y + h * 0.3);
      ctx.bezierCurveTo(x + w * 0.6, y + h * 0.1, x + w * 0.85, y + h * 0.2, x + w * 0.8, y + h * 0.45);
      ctx.bezierCurveTo(x + w * 0.95, y + h * 0.5, x + w * 0.95, y + h * 0.8, x + w * 0.75, y + h * 0.8);
      ctx.bezierCurveTo(x + w * 0.6, y + h * 0.9, x + w * 0.4, y + h * 0.9, x + w * 0.25, y + h * 0.8);
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'speech_bubble': {
      const { x, y, width: w, height: h } = shape;
      const r = Math.min(12, w * 0.1, h * 0.1);
      const bh = h * 0.8;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + bh - r);
      ctx.quadraticCurveTo(x + w, y + bh, x + w - r, y + bh);
      ctx.lineTo(x + w * 0.4, y + bh);
      ctx.lineTo(x + w * 0.1, y + h);
      ctx.lineTo(x + w * 0.25, y + bh);
      ctx.lineTo(x + r, y + bh);
      ctx.quadraticCurveTo(x, y + bh, x, y + bh - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'line': {
      ctx.beginPath();
      ctx.moveTo(shape.x, shape.y);
      ctx.lineTo(shape.x + shape.width, shape.y + shape.height);
      ctx.stroke();
      break;
    }

    case 'arrow': {
      const x1 = shape.x;
      const y1 = shape.y;
      const x2 = shape.x + shape.width;
      const y2 = shape.y + shape.height;

      // Draw Main Line
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Calculate Arrowhead points
      const angle = Math.atan2(y2 - y1, x2 - x1);
      const arrowSize = Math.max(10, shape.strokeWidth * 3.5);

      // Points of arrowhead triangle
      const x3 = x2 - arrowSize * Math.cos(angle - Math.PI / 6);
      const y3 = y2 - arrowSize * Math.sin(angle - Math.PI / 6);
      const x4 = x2 - arrowSize * Math.cos(angle + Math.PI / 6);
      const y4 = y2 - arrowSize * Math.sin(angle + Math.PI / 6);

      // Draw arrowhead
      ctx.save();
      ctx.fillStyle = shape.strokeColor;
      ctx.lineJoin = 'miter';
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x3, y3);
      ctx.lineTo(x4, y4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'sticky': {
      const { x, y, width: w, height: h } = shape;
      const foldSize = Math.min(24, w * 0.16, h * 0.16);
      const baseColor = shape.fillColor !== 'transparent' ? shape.fillColor : '#fef5d1';

      // 1. Draw a realistic, soft ambient shadow first
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.08)';
      ctx.shadowBlur = 12;
      ctx.shadowOffsetY = 6;
      ctx.fillStyle = baseColor;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h - foldSize);
      ctx.lineTo(x + w - foldSize, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 2. Draw a curved contact shadow at the bottom to simulate paper curl
      ctx.save();
      ctx.shadowColor = 'rgba(0, 0, 0, 0.15)';
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 8;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.1)';
      ctx.beginPath();
      // Draw a thin curved path that bulges in the center bottom to simulate page curl
      ctx.moveTo(x + 6, y + h - 8);
      ctx.quadraticCurveTo(x + w / 2, y + h + 2, x + w - foldSize - 6, y + h - 4);
      ctx.lineTo(x + w - foldSize - 6, y + h - 8);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // 3. Draw main sticky note background polygon with a subtle linear gradient
      ctx.save();
      const grad = ctx.createLinearGradient(x, y, x + w, y + h);
      grad.addColorStop(0, shadeColor(baseColor, 5));
      grad.addColorStop(1, shadeColor(baseColor, -8));
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h - foldSize);
      ctx.lineTo(x + w - foldSize, y + h);
      ctx.lineTo(x, y + h);
      ctx.closePath();
      ctx.fill();

      // Draw subtle border
      ctx.strokeStyle = hexToRgba(shape.strokeColor, 0.06);
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // 4. Draw the folded corner flap with a premium gradient
      ctx.save();
      const flapGrad = ctx.createLinearGradient(x + w - foldSize, y + h - foldSize, x + w, y + h);
      flapGrad.addColorStop(0, shadeColor(baseColor, -18)); // crease shadow
      flapGrad.addColorStop(1, shadeColor(baseColor, 8));   // light reflecting off fold
      ctx.fillStyle = flapGrad;
      ctx.beginPath();
      ctx.moveTo(x + w - foldSize, y + h);
      ctx.lineTo(x + w - foldSize, y + h - foldSize);
      ctx.lineTo(x + w, y + h - foldSize);
      ctx.closePath();
      ctx.fill();

      // A small subtle stroke/crease line for the fold
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // 5. Draw a beautiful translucent "washi tape" at the top center
      ctx.save();
      
      const tapeW = Math.min(w * 0.45, 90);
      const tapeH = 20;
      const tapeX = x + (w - tapeW) / 2;
      const tapeY = y - tapeH + 8; // overlap top edge
      
      // Translate to center of tape and rotate slightly based on shape ID
      ctx.translate(tapeX + tapeW / 2, tapeY + tapeH / 2);
      const seed = (shape.id.charCodeAt(0) || 0) + (shape.id.charCodeAt(shape.id.length - 1) || 0);
      const angle = -0.04 + (seed % 9) * 0.01; // pseudo-random tilt
      ctx.rotate(angle);
      
      // Matte translucent texture gradient for the tape
      const tapeGrad = ctx.createLinearGradient(-tapeW / 2, -tapeH / 2, tapeW / 2, tapeH / 2);
      tapeGrad.addColorStop(0, 'rgba(255, 255, 255, 0.5)');
      tapeGrad.addColorStop(0.5, 'rgba(255, 255, 255, 0.35)');
      tapeGrad.addColorStop(1, 'rgba(255, 255, 255, 0.5)');
      ctx.fillStyle = tapeGrad;
      
      // Jagged edge path
      ctx.beginPath();
      ctx.moveTo(-tapeW / 2, -tapeH / 2);
      
      const segments = 4;
      const step = tapeH / segments;
      for (let i = 1; i <= segments; i++) {
        const py = -tapeH / 2 + i * step;
        const px = -tapeW / 2 + (i % 2 === 0 ? 3 : -1);
        ctx.lineTo(px, py);
      }
      
      ctx.lineTo(tapeW / 2, tapeH / 2);
      
      for (let i = segments - 1; i >= 0; i--) {
        const py = -tapeH / 2 + i * step;
        const px = tapeW / 2 + (i % 2 === 0 ? -1 : 3);
        ctx.lineTo(px, py);
      }
      
      ctx.closePath();
      ctx.fill();
      
      // Subtle borders
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.lineWidth = 1;
      ctx.stroke();
      
      // Tape creases
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.04)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-tapeW / 3, -tapeH / 4);
      ctx.lineTo(-tapeW / 4, tapeH / 4);
      ctx.moveTo(tapeW / 4, -tapeH / 3);
      ctx.lineTo(tapeW / 3, tapeH / 3);
      ctx.stroke();
      
      ctx.restore();

      // Render centered text inside
      ctx.fillStyle = '#1e293b'; // Slate 800 for high readability
      ctx.font = `600 ${shape.fontSize + 4}px 'Caveat', cursive`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      
      wrapText(ctx, shape.text, x + w / 2, y + h / 2 - 4, w - 24, (shape.fontSize + 4) * 1.2);
      break;
    }

    case 'text': {
      ctx.fillStyle = shape.strokeColor;
      ctx.font = `${shape.fontSize}px ${CANVAS_FONT_STACK}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';

      wrapText(ctx, shape.text, shape.x, shape.y, shape.width || 400, shape.fontSize * 1.3, false);
      break;
    }

    case 'image': {
      // If we have cached HTMLImageElement
      if (imageCache && imageCache.has(shape.id)) {
        const img = imageCache.get(shape.id);
        ctx.drawImage(img, shape.x, shape.y, shape.width, shape.height);
      } else {
        // Draw placeholder border while image loads
        ctx.strokeStyle = '#8b949e';
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
        
        ctx.fillStyle = '#8b949e';
        ctx.font = `12px ${CANVAS_FONT_STACK}`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('Loading Image...', shape.x + shape.width / 2, shape.y + shape.height / 2);
      }
      break;
    }

    case 'icon': {
      if (shape.imgSrc) {
        if (imageCache && imageCache.has(shape.id)) {
          const img = imageCache.get(shape.id);
          ctx.drawImage(img, shape.x, shape.y, shape.width, shape.height);
        } else {
          // Draw a clean placeholder container
          ctx.save();
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.15)';
          ctx.lineWidth = 1;
          ctx.setLineDash([4, 4]);
          ctx.strokeRect(shape.x, shape.y, shape.width, shape.height);
          
          ctx.fillStyle = '#8b949e';
          ctx.font = `10px ${CANVAS_FONT_STACK}`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('Loading...', shape.x + shape.width / 2, shape.y + shape.height / 2);
          ctx.restore();
        }
      } else if (shape.iconName && ICON_PATHS[shape.iconName]) {
        ctx.save();
        ctx.translate(shape.x, shape.y);
        const scaleX = shape.width / 24;
        const scaleY = shape.height / 24;
        ctx.scale(scaleX, scaleY);
        
        // Prevent line width from scaling with the context
        const avgScale = (Math.abs(scaleX) + Math.abs(scaleY)) / 2;
        if (avgScale > 0) {
          ctx.lineWidth = shape.strokeWidth / avgScale;
        }

        const path = new Path2D(ICON_PATHS[shape.iconName]);
        
        if (shape.fillStyle !== 'none') {
          ctx.fill(path);
        }
        ctx.stroke(path);
        ctx.restore();
      }
      break;
    }

    case 'rounded_rect': {
      const { x, y, width: w, height: h } = shape;
      const r = Math.min(Math.abs(w), Math.abs(h)) * 0.15;
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'octagon': {
      const vertices = getOctagonVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'parallelogram': {
      const vertices = getParallelogramVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'trapezoid': {
      const vertices = getTrapezoidVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'star6': {
      const vertices = getStar6Vertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'cross': {
      const vertices = getCrossVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'no_entry': {
      const { x, y, width: w, height: h } = shape;
      const rx = Math.abs(w / 2);
      const ry = Math.abs(h / 2);
      const cx = x + w / 2;
      const cy = y + h / 2;
      // Draw circle
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      // Draw horizontal bar through center
      const barY = cy;
      const barInset = rx * 0.15;
      ctx.beginPath();
      ctx.moveTo(cx - rx + barInset, barY);
      ctx.lineTo(cx + rx - barInset, barY);
      ctx.lineWidth = Math.max(shape.strokeWidth * 2, 4);
      ctx.stroke();
      break;
    }

    case 'arrow_right_block': {
      const vertices = getArrowRightBlockVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'document_shape': {
      const { x, y, width: w, height: h } = shape;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + w, y);
      ctx.lineTo(x + w, y + h * 0.85);
      // Wavy bottom edge using quadratic bezier
      ctx.quadraticCurveTo(x + w * 0.75, y + h * 0.65, x + w * 0.5, y + h * 0.85);
      ctx.quadraticCurveTo(x + w * 0.25, y + h * 1.05, x, y + h * 0.85);
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'manual_input': {
      const vertices = getManualInputVertices(shape);
      ctx.beginPath();
      ctx.moveTo(vertices[0].x, vertices[0].y);
      for (let i = 1; i < vertices.length; i++) {
        ctx.lineTo(vertices[i].x, vertices[i].y);
      }
      ctx.closePath();
      if (shape.fillStyle !== 'none') ctx.fill();
      ctx.stroke();
      break;
    }

    case 'biarrow': {
      const x1 = shape.x;
      const y1 = shape.y;
      const x2 = shape.x + shape.width;
      const y2 = shape.y + shape.height;

      // Draw Main Line
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const angle = Math.atan2(y2 - y1, x2 - x1);
      const arrowSize = Math.max(10, shape.strokeWidth * 3.5);

      // Arrowhead at end (p2)
      const ex1 = x2 - arrowSize * Math.cos(angle - Math.PI / 6);
      const ey1 = y2 - arrowSize * Math.sin(angle - Math.PI / 6);
      const ex2 = x2 - arrowSize * Math.cos(angle + Math.PI / 6);
      const ey2 = y2 - arrowSize * Math.sin(angle + Math.PI / 6);

      ctx.save();
      ctx.fillStyle = shape.strokeColor;
      ctx.lineJoin = 'miter';
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(ex1, ey1);
      ctx.lineTo(ex2, ey2);
      ctx.closePath();
      ctx.fill();

      // Arrowhead at start (p1) - mirrored
      const sx1 = x1 + arrowSize * Math.cos(angle - Math.PI / 6);
      const sy1 = y1 + arrowSize * Math.sin(angle - Math.PI / 6);
      const sx2 = x1 + arrowSize * Math.cos(angle + Math.PI / 6);
      const sy2 = y1 + arrowSize * Math.sin(angle + Math.PI / 6);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(sx1, sy1);
      ctx.lineTo(sx2, sy2);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'calligraphy': {
      if (shape.points.length === 0) break;
      if (shape.points.length < 2) {
        ctx.beginPath();
        ctx.arc(shape.points[0].x, shape.points[0].y, shape.strokeWidth, 0, Math.PI * 2);
        ctx.fillStyle = shape.strokeColor;
        ctx.fill();
        break;
      }

      ctx.save();
      ctx.fillStyle = shape.strokeColor;
      for (let i = 0; i < shape.points.length - 1; i++) {
        const p1 = shape.points[i];
        const p2 = shape.points[i + 1];
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const segAngle = Math.atan2(dy, dx);

        // Thickness varies: horizontal = thin (2px), vertical = thick (strokeWidth * 2)
        const verticalness = Math.abs(Math.sin(segAngle));
        const thickness = 2 + (shape.strokeWidth * 2 - 2) * verticalness;

        // Perpendicular offset
        const perpX = -Math.sin(segAngle) * thickness / 2;
        const perpY = Math.cos(segAngle) * thickness / 2;

        // Draw parallelogram quad for each segment
        ctx.beginPath();
        ctx.moveTo(p1.x + perpX, p1.y + perpY);
        ctx.lineTo(p2.x + perpX, p2.y + perpY);
        ctx.lineTo(p2.x - perpX, p2.y - perpY);
        ctx.lineTo(p1.x - perpX, p1.y - perpY);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
      break;
    }

    case 'zone': {
      const { x, y, width: w, height: h } = shape;
      const r = Math.min(12, Math.abs(w) * 0.05, Math.abs(h) * 0.05);

      // Semi-transparent fill
      ctx.fillStyle = hexToRgba(shape.strokeColor || '#ffffff', 0.05);
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.lineTo(x + w - r, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx.lineTo(x + w, y + h - r);
      ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
      ctx.lineTo(x + r, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - r);
      ctx.lineTo(x, y + r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.closePath();
      ctx.fill();

      // Dashed border
      ctx.save();
      ctx.strokeStyle = shape.strokeColor || '#ffffff';
      ctx.lineWidth = shape.strokeWidth || 2;
      ctx.setLineDash([2, 2]);
      ctx.stroke();
      ctx.restore();

      // Label at top-left
      ctx.save();
      ctx.fillStyle = shape.strokeColor || '#ffffff';
      ctx.font = `11px ${CANVAS_FONT_STACK}`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('Group', x + 8, y + 6);
      ctx.restore();
      break;
    }

    case 'connector': {
      let p1 = { x: shape.x, y: shape.y };
      let p2 = shape.endPoint ? { ...shape.endPoint } : { x: shape.x + shape.width, y: shape.y + shape.height };
      
      if (shape.fromShapeId && shapesMap) {
        const fromShape = shapesMap.get(shape.fromShapeId);
        if (fromShape) {
          p1 = getSocketPosition(fromShape, shape.fromSocket);
        }
      }
      if (shape.toShapeId && shapesMap) {
        const toShape = shapesMap.get(shape.toShapeId);
        if (toShape) {
          p2 = getSocketPosition(toShape, shape.toSocket);
        }
      }
      
      // Calculate ComfyUI-style cubic Bezier control points
      const distance = Math.hypot(p2.x - p1.x, p2.y - p1.y);
      const offset = Math.max(40, Math.min(150, distance * 0.4));
      
      let c1 = { x: p1.x, y: p1.y };
      let c2 = { x: p2.x, y: p2.y };
      
      // Calculate c1 based on fromSocket orientation
      if (shape.fromSocket === 'right') {
        c1.x += offset;
      } else if (shape.fromSocket === 'left') {
        c1.x -= offset;
      } else if (shape.fromSocket === 'bottom') {
        c1.y += offset;
      } else if (shape.fromSocket === 'top') {
        c1.y -= offset;
      } else {
        c1.x += (p2.x > p1.x ? offset : -offset);
      }
      
      // Calculate c2 based on toSocket orientation
      if (shape.toSocket === 'right') {
        c2.x += offset;
      } else if (shape.toSocket === 'left') {
        c2.x -= offset;
      } else if (shape.toSocket === 'bottom') {
        c2.y += offset;
      } else if (shape.toSocket === 'top') {
        c2.y -= offset;
      } else {
        // Fallback: mirror opposite of fromSocket
        if (shape.fromSocket === 'right') {
          c2.x -= offset;
        } else if (shape.fromSocket === 'left') {
          c2.x += offset;
        } else if (shape.fromSocket === 'bottom') {
          c2.y -= offset;
        } else if (shape.fromSocket === 'top') {
          c2.y += offset;
        } else {
          c2.x -= (p2.x > p1.x ? offset : -offset);
        }
      }
      
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.bezierCurveTo(c1.x, c1.y, c2.x, c2.y, p2.x, p2.y);
      ctx.stroke();

      // Draw arrowhead at p2, aligned to curve tangent (pointing towards p2 from c2)
      const angle = Math.atan2(p2.y - c2.y, p2.x - c2.x);
      const arrowSize = Math.max(10, shape.strokeWidth * 3.5);

      const x3 = p2.x - arrowSize * Math.cos(angle - Math.PI / 6);
      const y3 = p2.y - arrowSize * Math.sin(angle - Math.PI / 6);
      const x4 = p2.x - arrowSize * Math.cos(angle + Math.PI / 6);
      const y4 = p2.y - arrowSize * Math.sin(angle + Math.PI / 6);

      ctx.save();
      ctx.fillStyle = shape.strokeColor;
      ctx.lineJoin = 'miter';
      ctx.setLineDash([]); // Ensure arrowhead itself is not dashed/dotted
      ctx.beginPath();
      ctx.moveTo(p2.x, p2.y);
      ctx.lineTo(x3, y3);
      ctx.lineTo(x4, y4);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
      break;
    }

    case 'penconnector': {
      if (!shape.points || shape.points.length < 2) break;

      // Build point list, overriding endpoints with live socket positions if anchored
      let pts = shape.points.map(p => ({ x: p.x, y: p.y }));

      if (shape.fromShapeId && shapesMap) {
        const fromShape = shapesMap.get(shape.fromShapeId);
        if (fromShape) {
          const pos = getSocketPosition(fromShape, shape.fromSocket);
          pts[0] = { x: pos.x, y: pos.y };
        }
      }
      if (shape.toShapeId && shapesMap) {
        const toShape = shapesMap.get(shape.toShapeId);
        if (toShape) {
          const pos = getSocketPosition(toShape, shape.toSocket);
          pts[pts.length - 1] = { x: pos.x, y: pos.y };
        }
      }

      const arrowSz = Math.max(9, shape.strokeWidth * 3);
      const color = shape.strokeColor;

      // Multi-style arrowhead renderer
      // style: 'arrow'|'open'|'dot'|'diamond'|'anchor'|'none'
      function drawPenArrow(ax, ay, angle, style) {
        if (style === 'none') return;
        ctx.save();
        ctx.setLineDash([]);
        ctx.strokeStyle = color;
        ctx.fillStyle = color;
        ctx.lineWidth = shape.strokeWidth;
        ctx.lineJoin = 'miter';
        ctx.lineCap = 'round';

        if (style === 'arrow') {
          // Solid filled triangle
          const x3 = ax - arrowSz * Math.cos(angle - Math.PI / 6);
          const y3 = ay - arrowSz * Math.sin(angle - Math.PI / 6);
          const x4 = ax - arrowSz * Math.cos(angle + Math.PI / 6);
          const y4 = ay - arrowSz * Math.sin(angle + Math.PI / 6);
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(x3, y3);
          ctx.lineTo(x4, y4);
          ctx.closePath();
          ctx.fill();

        } else if (style === 'open') {
          // Open chevron (two lines, no fill)
          const x3 = ax - arrowSz * Math.cos(angle - Math.PI / 6);
          const y3 = ay - arrowSz * Math.sin(angle - Math.PI / 6);
          const x4 = ax - arrowSz * Math.cos(angle + Math.PI / 6);
          const y4 = ay - arrowSz * Math.sin(angle + Math.PI / 6);
          ctx.beginPath();
          ctx.moveTo(x3, y3);
          ctx.lineTo(ax, ay);
          ctx.lineTo(x4, y4);
          ctx.stroke();

        } else if (style === 'dot') {
          // Filled circle (rounded endpoint)
          const r = arrowSz * 0.45;
          ctx.beginPath();
          ctx.arc(ax, ay, r, 0, Math.PI * 2);
          ctx.fill();

        } else if (style === 'diamond') {
          // Filled diamond / rhombus
          const half = arrowSz * 0.55;
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(
            ax - half * Math.cos(angle - Math.PI / 4) * 1.1,
            ay - half * Math.sin(angle - Math.PI / 4) * 1.1
          );
          ctx.lineTo(
            ax - arrowSz * Math.cos(angle),
            ay - arrowSz * Math.sin(angle)
          );
          ctx.lineTo(
            ax - half * Math.cos(angle + Math.PI / 4) * 1.1,
            ay - half * Math.sin(angle + Math.PI / 4) * 1.1
          );
          ctx.closePath();
          ctx.fill();

        } else if (style === 'anchor') {
          // Perpendicular bar / anchor crossbar
          const barLen = arrowSz * 0.75;
          const perp = angle + Math.PI / 2;
          ctx.beginPath();
          ctx.moveTo(ax + barLen * Math.cos(perp), ay + barLen * Math.sin(perp));
          ctx.lineTo(ax - barLen * Math.cos(perp), ay - barLen * Math.sin(perp));
          ctx.stroke();
          // Short stem
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(ax - (arrowSz * 0.4) * Math.cos(angle), ay - (arrowSz * 0.4) * Math.sin(angle));
          ctx.stroke();
        }

        ctx.restore();
      }

      // Draw smooth path through all points (quadratic bezier approximation of catmull-rom)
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

      // End arrowhead (tail→tip: second-to-last → last)
      const last = pts[pts.length - 1];
      const prev = pts[pts.length - 2];
      drawPenArrow(last.x, last.y, Math.atan2(last.y - prev.y, last.x - prev.x), shape.endArrowStyle || 'arrow');

      // Start arrowhead (pointing backwards: second → first)
      const first = pts[0];
      const second = pts[1];
      drawPenArrow(first.x, first.y, Math.atan2(first.y - second.y, first.x - second.x), shape.startArrowStyle || 'arrow');

      break;
    }
  }

  ctx.restore();
}

// Convert Hex color to RGBA
export function hexToRgba(hex, alpha) {
  // Simple check for already formatted rgb/rgba
  if (hex.startsWith('rgb')) return hex;
  
  let r = 0, g = 0, b = 0;
  // #fff
  if (hex.length === 4) {
    r = parseInt(hex[1] + hex[1], 16);
    g = parseInt(hex[2] + hex[2], 16);
    b = parseInt(hex[3] + hex[3], 16);
  } 
  // #ffffff
  else if (hex.length === 7) {
    r = parseInt(hex.substring(1, 3), 16);
    g = parseInt(hex.substring(3, 5), 16);
    b = parseInt(hex.substring(5, 7), 16);
  }
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

// Shade a color (negative percent for darker, positive for lighter)
export function shadeColor(color, percent) {
  let hex = color;
  if (!hex || typeof hex !== 'string') return color;
  if (!hex.startsWith('#')) {
    if (hex === 'transparent') return 'rgba(254, 245, 209, 1)';
    return hex;
  }
  let R = parseInt(hex.substring(1, 3), 16);
  let G = parseInt(hex.substring(3, 5), 16);
  let B = parseInt(hex.substring(5, 7), 16);

  R = parseInt(R * (100 + percent) / 100);
  G = parseInt(G * (100 + percent) / 100);
  B = parseInt(B * (100 + percent) / 100);

  R = (R < 255) ? R : 255;
  G = (G < 255) ? G : 255;
  B = (B < 255) ? B : 255;

  R = (R > 0) ? R : 0;
  G = (G > 0) ? G : 0;
  B = (B > 0) ? B : 0;

  const rHex = R.toString(16).padStart(2, '0');
  const gHex = G.toString(16).padStart(2, '0');
  const bHex = B.toString(16).padStart(2, '0');

  return `#${rHex}${gHex}${bHex}`;
}

// Wrap text within boundary
function wrapText(ctx, text, x, y, maxWidth, lineHeight, isCentered = true) {
  const lines = text.split('\n');
  const allFormattedLines = [];

  for (const line of lines) {
    const words = line.split(' ');
    let currentLine = '';

    for (let n = 0; n < words.length; n++) {
      const testLine = currentLine + words[n] + ' ';
      const metrics = ctx.measureText(testLine);
      const testWidth = metrics.width;
      if (testWidth > maxWidth && n > 0) {
        allFormattedLines.push(currentLine.trim());
        currentLine = words[n] + ' ';
      } else {
        currentLine = testLine;
      }
    }
    allFormattedLines.push(currentLine.trim());
  }

  const totalHeight = allFormattedLines.length * lineHeight;
  let startY = isCentered ? y - totalHeight / 2 + lineHeight / 2 : y;

  for (let i = 0; i < allFormattedLines.length; i++) {
    ctx.fillText(allFormattedLines[i], x, startY);
    startY += lineHeight;
  }
}

// Generate the 8 handles for selection resizing (or 2 handles for lines/arrows)
export function getSelectionHandles(bounds, zoom, shape = null) {
  const size = 8 / zoom; // Maintain visually consistent handle size regardless of zoom
  const halfSize = size / 2;

  if (shape && (shape.type === 'line' || shape.type === 'arrow' || shape.type === 'biarrow')) {
    return {
      nw: { x: shape.x - halfSize, y: shape.y - halfSize, width: size, height: size },
      se: { x: (shape.x + shape.width) - halfSize, y: (shape.y + shape.height) - halfSize, width: size, height: size }
    };
  }

  if (shape && shape.type === 'penconnector' && shape.points && shape.points.length >= 2) {
    const p0 = shape.points[0];
    const pN = shape.points[shape.points.length - 1];
    return {
      nw: { x: p0.x - halfSize, y: p0.y - halfSize, width: size, height: size },
      se: { x: pN.x - halfSize, y: pN.y - halfSize, width: size, height: size }
    };
  }

  const minX = bounds.minX;
  const minY = bounds.minY;
  const maxX = bounds.maxX;
  const maxY = bounds.maxY;

  const midX = minX + (maxX - minX) / 2;
  const midY = minY + (maxY - minY) / 2;

  return {
    nw: { x: minX - halfSize, y: minY - halfSize, width: size, height: size },
    n:  { x: midX - halfSize, y: minY - halfSize, width: size, height: size },
    ne: { x: maxX - halfSize, y: minY - halfSize, width: size, height: size },
    e:  { x: maxX - halfSize, y: midY - halfSize, width: size, height: size },
    se: { x: maxX - halfSize, y: maxY - halfSize, width: size, height: size },
    s:  { x: midX - halfSize, y: maxY - halfSize, width: size, height: size },
    sw: { x: minX - halfSize, y: maxY - halfSize, width: size, height: size },
    w:  { x: minX - halfSize, y: midY - halfSize, width: size, height: size },
    // Rotation handle at top center
    r:  { x: midX - halfSize, y: minY - 24 / zoom - halfSize, width: size, height: size }
  };
}

// Determine which handle is hit
export function hitTestHandles(px, py, bounds, zoom, rotation, shape) {
  const handles = getSelectionHandles(bounds, zoom, shape);
  
  // Transform click point to local space of shape
  const local = toLocalCoords(px, py, shape);
  const lx = local.x;
  const ly = local.y;

  const handleSlack = 6 / zoom; // Margin of error to select small handles

  for (const [key, rect] of Object.entries(handles)) {
    if (
      lx >= rect.x - handleSlack &&
      lx <= rect.x + rect.width + handleSlack &&
      ly >= rect.y - handleSlack &&
      ly <= rect.y + rect.height + handleSlack
    ) {
      return key;
    }
  }

  return null;
}
