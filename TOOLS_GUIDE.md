# 🛠️ FluidBoard Tools Guide

This guide provides a detailed breakdown of all the interactive tools, shortcuts, and custom features available in FluidBoard version 0.1.

---

## 🧭 Canvas Navigation & Operations

* **Pan/Grab Canvas (`Space` or `G`)**: Select this tool to click and drag anywhere on the background to scroll the infinite workspace canvas.
* **Scroll Zoom (`Ctrl + Mouse Wheel`)**: Zoom in or out relative to your mouse pointer.
* **Zoom Panel (Bottom Right)**: Use the `-` and `+` buttons to zoom in 10% steps, or click the percentage value to reset to 100% instantly.
* **Undo / Redo (`Ctrl + Z` / `Ctrl + Y`)**: Revert or restore actions.

---

## ✏️ Freehand & Drawing Tools

All freehand tools remain active continuously after a stroke, letting you sketch without having the active tool reset:

1. **Select / Move (`V` or `1`)**
   - **Purpose**: Hover and click shapes to select them. Drag to move, or grab boundary handles to resize/rotate elements.
   - **Interaction**: Double-click text shapes or sticky notes to edit their content.
2. **Pencil (`P` or `2`)**
   - **Purpose**: Basic sketching tool.
   - **Settings**: Customizable stroke color, stroke width, and opacity.
3. **Calligraphy Pen**
   - **Purpose**: Generates variable-width paths simulating real fountain ink script (thicker strokes when moving faster/diagonally).
4. **Highlighter (`H` or `3`)**
   - **Purpose**: Creates semi-transparent markers (fixed at `0.4` opacity) to overlay and emphasize elements.

---

## 📐 Vector Primitives & Custom Shapes

Select the **Shapes (`S`)** tool to open the shape picker menu containing 23 vector primitives:

| Category | Available Primitives |
| :--- | :--- |
| **Primitives** | Rectangle, Ellipse (Circle), Line, Triangle, Right Triangle |
| **Polygons** | Diamond, Pentagon, Hexagon, Octagon |
| **Special** | Star (5-Point), Star6 (6-Point Star), Heart, Cloud, Chevron, Speech Bubble |
| **Layouts** | Rounded Rectangle, Parallelogram, Trapezoid, Cross / Plus, Document, Manual Input |
| **Indicators** | No Entry, Block Arrow, Double Arrow |

* **Continuous Action**: Drawing a shape keeps the selected shape tool active, allowing you to quickly add multiple rectangles or circles.

---

## 🔌 Connection & Diagramming Tools

1. **Connector Line (`C`)**
   - **Purpose**: Click a shape port/socket (colored blue circle) and drag to another port to draw a direct diagram connector.
   - **Routing**: Automatically routes as a smooth cubic Bezier curve.
   - **Rule Enforcement**: Enforces input restrictions (only 1 connection is allowed per input socket; placing a new line will automatically prune the old connection).
2. **Pen Connector (`J`)**
   - **Purpose**: Allows freehand drawing that automatically snaps its start/end coordinates to the nearest connection socket.

---

## 📝 Text, Sticky Notes & Zones

1. **Text (`T` or `8`)**
   - **Purpose**: Place clean vector text labels on the canvas.
   - **Interaction**: Double-click to type. Enter or blur saves the text.
2. **Sticky Note (`9`)**
   - **Purpose**: Place colorful Post-it style brainstorm notes.
   - **Interaction**: Inserts and instantly enters inline-text editing mode.
3. **Group Zone (`Z`)**
   - **Purpose**: Draw dashed, transparent bounding boxes to group shapes.
   - **Behavior**: Dragging the zone moves all shapes contained within its boundary.

---

## 🎨 Media & Library

* **Add Image**: Click to open a file dialogue and upload PNG, JPG, or SVG image files directly to the board.
* **Icon Pack (`L`)**: Opens the clipart drawer on the right side containing pre-rendered vector logos (Adobe tools, database nodes, git branches, etc.) that can be drag-dropped onto the canvas.

---

## 👩‍🏫 Presenter Tools

* **Laser Pointer (`K`)**: Draws a glowing red path that automatically fades out after a few seconds, perfect for highlighting elements during active calls.
* **Spotlight (`I`)**: Darkens the entire canvas with a semi-opaque mask, leaving a circular spotlight halo centered around your pointer.

---

*Designed and Developed By Mahendran D*
