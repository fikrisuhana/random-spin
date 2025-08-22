# Tahap 1: Build aplikasi
FROM node:18-alpine AS builder

# Set direktori kerja
WORKDIR /app

# Copy file package.json dan package-lock.json
COPY package*.json ./

# Install semua dependencies
RUN npm install

# Copy sisa kode aplikasi
COPY . .

# Build aplikasi Next.js
RUN npm run build

# Tahap 2: Jalankan aplikasi (production)
FROM node:18-alpine AS runner

WORKDIR /app

# Copy file package.json untuk install dependency production
COPY --from=builder /app/package*.json ./
RUN npm install --production

# Copy hasil build, next.config.js dan folder public
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/next.config.mjs ./
COPY --from=builder /app/public ./public

# Expose port 3000
EXPOSE 3000

# Command untuk menjalankan aplikasi
CMD ["npm", "start"]
