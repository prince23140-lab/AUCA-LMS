#!/bin/sh

# 1. DATABASE CONNECTIVITY CHECK
# We must wait for the PostgreSQL container (db) to be fully ready before running Prisma.
echo "Waiting for database at db:5432..."

until nc -z db 5432; do
  echo "Database is unavailable - sleeping"
  sleep 1 # Wait 1 second before retrying
done

echo "Database is up - executing migrations"

# 2. SCHEMA SYNCHRONIZATION
# npx prisma db push updates the database tables to match your schema.prisma file.
# The --accept-data-loss flag is used to allow schema changes (like adding unique IDs) in development.
npx prisma db push --accept-data-loss

# 3. DATA SEEDING
# Runs the src/seed.ts file to populate the database with an Admin, Librarian, and initial Students.
npm run seed

# 4. APPLICATION STARTUP
# Launches the Express server.
npm start
