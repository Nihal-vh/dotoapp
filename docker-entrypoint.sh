#!/bin/sh
set -e

echo "==> Running database schema synchronization..."
npx prisma db push --skip-generate

echo "==> Starting DOTO Application..."
exec node server.js
