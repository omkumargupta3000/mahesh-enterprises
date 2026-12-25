FROM node:24-bookworm-slim AS frontend
WORKDIR /app/client
COPY client/package*.json ./
RUN npm ci
COPY client/ .
COPY shared/ /app/shared/
ARG VITE_SHOP_ADDRESS=""
ARG VITE_SHOP_EMAIL=""
ARG VITE_SHOP_HOURS=""
ARG VITE_SHOP_PHONE=""
ARG VITE_SHOP_HERO_IMAGE=""
ARG VITE_SHOP_GALLERY_IMAGES=""
ENV VITE_API_URL="" VITE_SHOP_ADDRESS=$VITE_SHOP_ADDRESS VITE_SHOP_EMAIL=$VITE_SHOP_EMAIL VITE_SHOP_HOURS=$VITE_SHOP_HOURS VITE_SHOP_PHONE=$VITE_SHOP_PHONE VITE_SHOP_HERO_IMAGE=$VITE_SHOP_HERO_IMAGE VITE_SHOP_GALLERY_IMAGES=$VITE_SHOP_GALLERY_IMAGES
RUN npm run build

FROM node:24-bookworm-slim
WORKDIR /app/server
COPY server/package*.json ./
RUN npm ci --omit=dev
COPY server/ .
COPY shared/ /app/shared/
COPY --from=frontend /app/client/dist /app/client/dist
RUN mkdir -p /app/server/data/uploads && chown -R node:node /app/server/data
USER node
ENV NODE_ENV=production SERVE_CLIENT=1 HOST=0.0.0.0 PORT=5001 OPERATIONS_DB=/app/server/data/operations.sqlite UPLOAD_DIR=/app/server/data/uploads
EXPOSE 5001
CMD ["node","server.js"]
