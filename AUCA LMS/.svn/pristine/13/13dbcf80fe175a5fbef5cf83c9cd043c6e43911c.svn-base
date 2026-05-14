# Use official Node.js image
FROM node:20-alpine

# Install system dependencies needed for Prisma
RUN apk add --no-cache openssl libc6-compat

# Create app directory
WORKDIR /usr/src/app

# Copy package files
COPY package*.json ./

# Install dependencies
RUN npm install

# Copy source code
COPY . .

# Generate Prisma client
RUN npx prisma generate

# Build the TypeScript code
RUN npm run build

# Expose the port the app runs on
EXPOSE 3000

# Make the script executable
RUN chmod +x entrypoint.sh

# Start the application using the entrypoint script
CMD ["./entrypoint.sh"]
