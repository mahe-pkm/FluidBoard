# 🎨 FluidBoard

> **Version:** 0.1  
> **Designed and Developed By:** Mahendran D  

FluidBoard is a premium, real-time collaborative digital whiteboard application built for seamless remote brainstorming, sketching, diagramming, and prototyping. Featuring a modern, high-performance vector canvas, a glassmorphic user interface, and low-latency synchronization, it enables teams to collaborate, create, and innovate together.

---

## ✨ Features

- **Real-Time Collaboration**: Dynamic multi-user cursor tracking, active selection indicators, and name badges.
- **Continuous Sketching & Drawing**: Freehand pencil, calligraphy pen, and highlighter tools that stay active so you can sketch uninterrupted.
- **Premium Vector Shapes**: Create customizable shapes (rectangles, ellipses, stars, chevrons, etc.) with custom stroke width, styling, opacity, and background colors.
- **Smart Connection Lines**: Link nodes with automatic connector lines or snap-to-port stylus pen connectors (ComfyUI-style socket rule enforcement).
- **Infinite Canvas Navigation**: Smooth scroll zooming and grab-to-pan tools.
- **Interactive Tools**: Built-in sticky notes, group zones, and double-click inline text editors.
- **Clipart Library & Media Uploads**: Drag-and-drop vector icons and support for local PNG/JPG image uploads.
- **Presenter Tools**: Built-in glowing Laser Pointer trail and focused Spotlight tools.
- **Tabbed Board Management**: Seamlessly switch between multiple boards with clean paging/scroll controls.

---

## 🛠️ Technology Stack

* **Frontend**: Pure Vanilla HTML5 & ES6 Javascript (Vector Canvas).
* **Styling**: Vanilla CSS3 (Glassmorphism layout, responsive breakpoints, custom theme support).
* **Backend**: Node.js HTTP & WebSocket static server.
* **Packaging**: Docker Desktop integration.

---

## 🚀 Quick Start (Local Setup)

### Prerequisites
- Node.js (version 18 or higher)
- npm

### Installation
1. Install project dependencies:
   ```bash
   npm install
   ```
2. Start the development server:
   ```bash
   npm start
   ```
3. Open [http://localhost:7777](http://localhost:7777) in your browser.

---

## 🐳 Docker Deployment

To run FluidBoard inside Docker Desktop:

1. Build the Docker image:
   ```bash
   docker compose build
   ```
2. Start the container in detached mode:
   ```bash
   docker compose up -d
   ```
3. Access the application on [http://localhost:7777](http://localhost:7777).
4. To stop the container:
   ```bash
   docker compose down
   ```

---

## 📖 Additional Documentation

For more in-depth manuals and logs, please refer to:
* **[TOOLS_GUIDE.md](file:///C:/Users/rough/Documents/antigravity/happy-noether/TOOLS_GUIDE.md)**: A complete explanation of every tool in the toolbar.
* **[CHANGELOG.md](file:///C:/Users/rough/Documents/antigravity/happy-noether/CHANGELOG.md)**: Historical logs of changes made in version 0.1.

---

*Designed and Developed with ❤️ by Mahendran D*
