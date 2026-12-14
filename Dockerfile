# 1. Base image: Node.js 24 on Alpine Linux (small and secure)
FROM node:24-alpine

# 2. Run in production mode
ENV NODE_ENV=production

# 3. All following commands run inside /app in the container
WORKDIR /app

# 4. Copy ONLY package files first, then install dependencies.
#    Docker caches this layer, so npm ci re-runs only when dependencies change.
COPY package*.json ./
RUN npm ci --omit=dev

# 5. Copy the application source code
COPY src ./src

# 6. Run as the non-root "node" user (security best practice)
USER node

# 7. Document the port the app listens on
EXPOSE 3000

# 8. Docker checks the /health endpoint every 30s to know if the app is healthy
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://localhost:3000/health || exit 1

# 9. Start the app (exec form, so Node receives stop signals directly)
CMD ["node", "src/server.js"]
