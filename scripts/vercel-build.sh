#!/bin/sh
# Vercel build: prepare the database first (when one is connected), then build the site.
set -e
if [ -n "$DATABASE_URL" ]; then
  npm run db:setup
else
  echo "DATABASE_URL not set: skipping database setup (site runs in demo mode)."
fi
npm run build:split
