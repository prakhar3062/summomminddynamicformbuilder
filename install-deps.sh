#!/bin/bash

# Fix npm cache permissions
echo "Fixing npm cache permissions..."
sudo chown -R $(id -u):$(id -g) "$HOME/.npm"

# Clean npm cache
echo "Cleaning npm cache..."
npm cache clean --force

# Install dependencies
echo "Installing dependencies..."
npm install

echo "Done! Dependencies installed successfully."
