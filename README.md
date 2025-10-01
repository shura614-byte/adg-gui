# AdGuard VPN GUI for Ubuntu

A modern, user-friendly graphical interface for AdGuard VPN CLI on Ubuntu.

## Features

- **Connection Management**: Connect/disconnect with a single click
- **Server Selection**: Choose from multiple VPN server locations
- **Authentication**: Secure login interface
- **Real-time Status**: View connection status and duration
- **Settings Panel**: Configure auto-connect, kill switch, and other options
- **Clean UI**: Modern design with smooth animations

## Prerequisites

Before running this application, you need to install AdGuard VPN CLI:

```bash
# Download and install AdGuard VPN CLI
curl -fsSL https://raw.githubusercontent.com/AdguardTeam/AdGuardVPNCLI/master/scripts/release/install.sh | sh -s -- -v
```

## Installation

1. Clone or extract the project files

2. Install dependencies:
```bash
npm install
```

## Running the Application

You need to run two processes:

### Terminal 1 - API Server (handles CLI commands):
```bash
npm run server
```

### Terminal 2 - Web Interface:
```bash
npm run dev
```

Then open your browser and navigate to the URL shown in Terminal 2 (usually http://localhost:5173)

## Usage

1. **First Launch**: When you first open the app, you'll be prompted to log in with your AdGuard VPN credentials

2. **Connect**: Click the large power button to connect to the VPN
   - Default: Connects to the fastest available server
   - You can select a specific location using the location selector

3. **Change Location**: Click on the location button to choose a different VPN server

4. **Settings**: Click the settings icon to:
   - Enable/disable auto-connect
   - Configure kill switch
   - Log out

## Building for Production

```bash
npm run build
```

The built files will be in the `dist` directory.

## Architecture

- **Frontend**: React + TypeScript + Vite + Tailwind CSS
- **Backend**: Express.js API server
- **CLI Integration**: Executes adguardvpn-cli commands through the API

## Security Note

This application executes system commands and requires appropriate permissions. The API server only accepts commands that start with `adguardvpn-cli` for security.

## License

This is an unofficial GUI wrapper for AdGuard VPN CLI. AdGuard VPN is a product of AdGuard Software Ltd.
