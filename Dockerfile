# Use lightweight Node.js base image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package manifests first for optimal caching
COPY package.json package-lock.json ./

# Install production dependencies
RUN npm ci --only=production

# Copy application files
COPY server.js index.html styles.css favicon.* ./
COPY js/ ./js/
COPY assets/ ./assets/

# Expose the application port
EXPOSE 7777

# Set environment variables
ENV NODE_ENV=production
ENV PORT=7777

# Start the application
CMD ["node", "server.js"]
