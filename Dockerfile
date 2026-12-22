FROM node:24-bookworm-slim AS frontend
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ .
ARG VITE_SHOP_ADDRESS=""
ARG VITE_SHOP_EMAIL=""
ARG VITE_SHOP_HOURS=""
ARG VITE_SHOP_PHONE=""
ENV VITE_API_URL="" VITE_SHOP_ADDRESS=$VITE_SHOP_ADDRESS VITE_SHOP_EMAIL=$VITE_SHOP_EMAIL VITE_SHOP_HOURS=$VITE_SHOP_HOURS VITE_SHOP_PHONE=$VITE_SHOP_PHONE
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/ .
COPY --from=frontend /app/client/dist /app/client/dist
RUN mkdir -p /app/server/data/uploads && chown -R node:node /app/server/data
USER node
ENV NODE_ENV=production SERVE_CLIENT=1 HOST=0.0.0.0 PORT=5001 OPERATIONS_DB=/app/server/data/operations.sqlite UPLOAD_DIR=/app/server/data/uploads
EXPOSE 5001
CMD ["node","server.js"]
