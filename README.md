# Dinner Planner

A small offline desktop app (Electron + SQLite) for picking the week's dinners made with Claude.

## Run it
1. Install Node.js (LTS) from https://nodejs.org
2. In this folder, run:
   npm install
   npm start

Your dishes and plan are stored in a local database file
(dinners.db) in the app's user-data folder, so nothing leaves your computer.

## Make a double-clickable app later
npm install --save-dev electron-builder
npx electron-builder
