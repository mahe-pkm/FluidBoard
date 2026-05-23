# Use lightweight Node.js base image
FROM node:20-alpine

# Set working directory
WORKDIR /app

# Copy package manifest for dependency installation
COPY package.json ./

# Install production dependencies
RUN npm install --only=production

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
