# Binance Market Data Footprint Engine

A real-time cryptocurrency market data application that fetches data from Binance, calculates market footprint metrics (delta and Point of Control), and displays them through an interactive web interface.

## Table of Contents

- [Architecture Overview](#architecture-overview)
- [Prerequisites](#prerequisites)
- [Project Setup](#project-setup)
- [Development Workflow](#development-workflow)
- [Environment Variables](#environment-variables)
- [Available Scripts](#available-scripts)
- [Binance API Integration](#binance-api-integration)
- [Deployment](#deployment)
- [Security Considerations](#security-considerations)
- [Troubleshooting](#troubleshooting)
- [Contributing](#contributing)

## Architecture Overview

This project is structured as a monorepo with two main packages:

### Server (`packages/server`)

The server component is responsible for:

- **Binance API Integration**: Establishes and maintains WebSocket connections to Binance for real-time market data
- **Data Processing**: Receives raw trade and kline data from Binance streams
- **Footprint Engine**: Calculates market metrics including:
  - **Delta**: The difference between buying and selling volume at each price level
  - **Point of Control (POC)**: The price level with the highest traded volume
  - **Volume Profile**: Distribution of volume across price levels
- **Data Distribution**: Serves processed data to frontend clients via WebSocket or REST endpoints
- **Connection Management**: Handles reconnection logic and subscription management

### Frontend (`packages/web`)

The web frontend provides:

- **Interactive UI**: Real-time visualization of market data and footprint charts
- **Market Selection**: Interface for choosing trading pairs and timeframes
- **Footprint Charts**: Visual representation of delta and volume distribution
- **Connection Status**: Real-time feedback on WebSocket connectivity

### Data Flow

```
Binance WebSocket API
        ↓
Server (WebSocket Client)
        ↓
Footprint Engine (Delta/POC Calculation)
        ↓
Server API/WebSocket
        ↓
Web Frontend (React/Vue Components)
        ↓
User Interface
```

1. Server establishes WebSocket connection to Binance
2. Binance streams real-time trade and kline data
3. Footprint engine processes incoming data to calculate delta and POC
4. Processed metrics are exposed via server API
5. Frontend subscribes to server updates and renders visualizations

## Prerequisites

Before setting up the project, ensure you have the following installed:

- **Node.js**: Version 18.x or higher (LTS recommended)
  - Check your version: `node --version`
  - Download from: [nodejs.org](https://nodejs.org/)

- **pnpm**: Version 8.x or higher
  - Install globally: `npm install -g pnpm`
  - Check your version: `pnpm --version`
  - Documentation: [pnpm.io](https://pnpm.io/)

- **Git**: For version control
  - Check your version: `git --version`

## Project Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd <project-directory>
```

### 2. Install Dependencies

The project uses pnpm workspaces to manage dependencies across multiple packages:

```bash
pnpm install
```

This command will install dependencies for all packages in the monorepo.

### 3. Configure Environment Variables

Create environment variable files for both packages:

#### Server Environment (`packages/server/.env`)

```bash
# Server Configuration
PORT=3001
NODE_ENV=development

# Binance API Configuration
BINANCE_WS_URL=wss://stream.binance.com:9443/ws
BINANCE_API_URL=https://api.binance.com

# WebSocket Configuration
WS_RECONNECT_INTERVAL=5000
WS_MAX_RECONNECT_ATTEMPTS=10

# Data Processing
DEFAULT_SYMBOL=BTCUSDT
DEFAULT_INTERVAL=1m

# CORS Settings (for development)
CORS_ORIGIN=http://localhost:3000
```

#### Web Environment (`packages/web/.env`)

```bash
# Development server
VITE_DEV_PORT=3000

# API Configuration
VITE_API_URL=http://localhost:3001
VITE_WS_URL=ws://localhost:3001

# Application Settings
VITE_DEFAULT_SYMBOL=BTCUSDT
VITE_DEFAULT_INTERVAL=1m
```

### 4. Verify Installation

```bash
# Check that all dependencies are installed
pnpm list

# Verify workspace structure
pnpm -r list
```

## Development Workflow

### Running the Development Servers

The project requires both server and web packages to run simultaneously.

#### Option 1: Run All Packages (Recommended)

From the root directory:

```bash
pnpm dev
```

This will start both the server and web development servers concurrently.

#### Option 2: Run Packages Individually

**Terminal 1 - Server:**
```bash
cd packages/server
pnpm dev
```

**Terminal 2 - Web:**
```bash
cd packages/web
pnpm dev
```

### Development URLs

- **Web Frontend**: http://localhost:3000
- **Server API**: http://localhost:3001
- **Server Health Check**: http://localhost:3001/health

## Environment Variables

### Server Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `PORT` | Server port number | `3001` | No |
| `NODE_ENV` | Environment mode | `development` | No |
| `BINANCE_WS_URL` | Binance WebSocket endpoint | `wss://stream.binance.com:9443/ws` | No |
| `BINANCE_API_URL` | Binance REST API endpoint | `https://api.binance.com` | No |
| `WS_RECONNECT_INTERVAL` | Reconnect delay in milliseconds | `5000` | No |
| `WS_MAX_RECONNECT_ATTEMPTS` | Max reconnection attempts | `10` | No |
| `DEFAULT_SYMBOL` | Default trading pair | `BTCUSDT` | No |
| `DEFAULT_INTERVAL` | Default kline interval | `1m` | No |
| `CORS_ORIGIN` | Allowed CORS origins | `http://localhost:3000` | No |

### Web Variables

| Variable | Description | Default | Required |
|----------|-------------|---------|----------|
| `VITE_DEV_PORT` | Development server port | `3000` | No |
| `VITE_API_URL` | Backend API URL | `http://localhost:3001` | Yes |
| `VITE_WS_URL` | Backend WebSocket URL | `ws://localhost:3001` | Yes |
| `VITE_DEFAULT_SYMBOL` | Default trading symbol | `BTCUSDT` | No |
| `VITE_DEFAULT_INTERVAL` | Default chart interval | `1m` | No |

## Available Scripts

### Root Level Commands

| Command | Description |
|---------|-------------|
| `pnpm install` | Install all dependencies |
| `pnpm dev` | Start all packages in development mode |
| `pnpm build` | Build all packages for production |
| `pnpm lint` | Run ESLint on all packages |
| `pnpm lint:fix` | Fix auto-fixable linting issues |
| `pnpm test` | Run tests in all packages |
| `pnpm test:watch` | Run tests in watch mode |
| `pnpm type-check` | Run TypeScript type checking |
| `pnpm clean` | Remove all node_modules and build artifacts |

### Server Package Commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start development server with hot reload |
| `pnpm build` | Build for production |
| `pnpm start` | Start production server |
| `pnpm lint` | Lint server code |
| `pnpm test` | Run server tests |
| `pnpm test:coverage` | Run tests with coverage report |

### Web Package Commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start Vite development server |
| `pnpm build` | Build static assets for production |
| `pnpm preview` | Preview production build locally |
| `pnpm lint` | Lint frontend code |
| `pnpm test` | Run frontend tests |
| `pnpm type-check` | TypeScript type checking |

## Binance API Integration

### Overview

This application uses Binance's **public market data streams** which do not require authentication or API keys. The integration focuses on real-time WebSocket connections for live market data.

### WebSocket Streams Used

#### 1. Trade Stream
- **Stream**: `<symbol>@trade`
- **Purpose**: Real-time individual trade data
- **Data**: Price, quantity, buyer/seller maker flag, trade time

#### 2. Kline/Candlestick Stream
- **Stream**: `<symbol>@kline_<interval>`
- **Purpose**: Aggregated price data over time intervals
- **Data**: Open, high, low, close, volume for each interval

### Supported Timeframes

The application supports the following Binance kline intervals:

- `1m` - 1 minute
- `3m` - 3 minutes
- `5m` - 5 minutes
- `15m` - 15 minutes
- `30m` - 30 minutes
- `1h` - 1 hour
- `2h` - 2 hours
- `4h` - 4 hours
- `1d` - 1 day

### Rate Limits

#### WebSocket Connections
- **Connection Limit**: 5 connections per IP per second
- **Message Rate**: 10 messages per second per connection
- **Our Implementation**: Single persistent connection with stream multiplexing

#### REST API (if used)
- **Weight Limit**: 1200 request weight per minute
- **Order Limit**: Not applicable (read-only public data)

**Note**: This application primarily uses WebSocket streams to avoid REST API rate limits.

### WebSocket Connection Management

#### Initial Connection
```javascript
// Pseudo-code for connection establishment
const wsUrl = `${BINANCE_WS_URL}/${symbol}@trade/${symbol}@kline_${interval}`;
const ws = new WebSocket(wsUrl);
```

#### Reconnection Behavior

The server implements automatic reconnection with exponential backoff:

1. **Connection Lost**: Detected via WebSocket error or close events
2. **Reconnect Delay**: Starts at `WS_RECONNECT_INTERVAL` (default 5s)
3. **Exponential Backoff**: Delay doubles on each failed attempt (5s, 10s, 20s, ...)
4. **Max Attempts**: Stops after `WS_MAX_RECONNECT_ATTEMPTS` (default 10)
5. **Success Reset**: Backoff resets to initial delay on successful connection

#### Connection Health Monitoring

- **Ping/Pong**: WebSocket ping every 30 seconds
- **Data Timeout**: Alerts if no data received for 60 seconds
- **Status Events**: Emitted for connection state changes (connected, disconnected, reconnecting)

### Subscription Management

#### Dynamic Subscriptions
```javascript
// Subscribe to a new symbol/interval
{
  "method": "SUBSCRIBE",
  "params": ["btcusdt@trade", "btcusdt@kline_1m"],
  "id": 1
}

// Unsubscribe from streams
{
  "method": "UNSUBSCRIBE",
  "params": ["btcusdt@trade"],
  "id": 2
}
```

#### Multiple Symbol Support
The server can manage subscriptions to multiple trading pairs simultaneously, with each maintaining its own footprint calculations.

## Deployment

### Building for Production

#### 1. Build All Packages
```bash
pnpm build
```

This creates:
- `packages/server/dist/` - Compiled server code
- `packages/web/dist/` - Static web assets

#### 2. Server Deployment

The server must run as a Node.js process:

```bash
cd packages/server
NODE_ENV=production PORT=3001 pnpm start
```

**Deployment Options:**
- **VPS/Dedicated Server**: Use PM2 or systemd for process management
- **Container**: Use provided Dockerfile
- **Platform as a Service**: Deploy to Heroku, Railway, Render, etc.

**Process Manager (PM2) Example:**
```bash
pm2 start packages/server/dist/index.js --name binance-server
pm2 save
pm2 startup
```

#### 3. Web Deployment

The web package builds to static files that can be served by any static hosting:

**Options:**
- **CDN/Static Hosting**: Vercel, Netlify, Cloudflare Pages
- **Object Storage**: AWS S3 + CloudFront, Google Cloud Storage
- **Web Server**: Nginx, Apache serving `packages/web/dist/`

**Nginx Example:**
```nginx
server {
    listen 80;
    server_name your-domain.com;
    root /path/to/packages/web/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }
}
```

### Production Environment Variables

#### Server (Production)

```bash
NODE_ENV=production
PORT=3001
BINANCE_WS_URL=wss://stream.binance.com:9443/ws
BINANCE_API_URL=https://api.binance.com
WS_RECONNECT_INTERVAL=5000
WS_MAX_RECONNECT_ATTEMPTS=10
CORS_ORIGIN=https://your-domain.com
```

#### Web (Production Build)

Set these before running `pnpm build`:

```bash
VITE_API_URL=https://api.your-domain.com
VITE_WS_URL=wss://api.your-domain.com
VITE_DEFAULT_SYMBOL=BTCUSDT
VITE_DEFAULT_INTERVAL=1m
```

### Separate Server and Web Deployment

Since the packages are independent, they can be deployed separately:

1. **Server**: Deploy to a platform that supports WebSocket (not serverless)
2. **Web**: Deploy static files to any CDN or static hosting
3. **Configure**: Update web's `VITE_API_URL` to point to server's public URL

### Docker Deployment

If a Dockerfile is provided, you can containerize the application:

```bash
# Build images
docker build -t binance-server -f packages/server/Dockerfile .
docker build -t binance-web -f packages/web/Dockerfile .

# Run containers
docker run -d -p 3001:3001 --env-file packages/server/.env.production binance-server
docker run -d -p 80:80 binance-web
```

## Security Considerations

### API Keys Not Required

This application uses **public market data only** from Binance:

- ✅ No API key creation needed
- ✅ No secret key management
- ✅ No account authentication
- ✅ Read-only access to public data
- ✅ No trading or account operations

### Security Best Practices

1. **Environment Variables**: Never commit `.env` files to version control
2. **CORS Configuration**: Restrict `CORS_ORIGIN` to your frontend domain in production
3. **HTTPS/WSS**: Always use secure protocols in production
4. **Input Validation**: Server validates all symbol and interval parameters
5. **Rate Limiting**: Implement application-level rate limiting if exposing public API
6. **Dependency Updates**: Regularly update dependencies for security patches

### Data Privacy

- No user authentication or personal data collection
- No persistent storage of market data by default
- WebSocket connections are ephemeral
- Public market data only (no private order book data)

## Troubleshooting

### Common Errors

#### 1. `Cannot find module` errors

**Problem**: Missing dependencies

**Solution**:
```bash
pnpm install
# or for a clean install
pnpm clean
pnpm install
```

#### 2. Port already in use

**Problem**: `Error: listen EADDRINUSE: address already in use :::3001`

**Solution**:
```bash
# Find process using the port
lsof -i :3001
# or
netstat -ano | grep 3001

# Kill the process
kill -9 <PID>

# Or change port in .env
PORT=3002
```

#### 3. WebSocket Connection Failed

**Problem**: Frontend cannot connect to server WebSocket

**Symptoms**:
- "WebSocket connection failed" in browser console
- Connection state shows "disconnected"

**Solutions**:
- Verify server is running: `curl http://localhost:3001/health`
- Check `VITE_WS_URL` matches server's WebSocket endpoint
- Ensure CORS is properly configured for your domain
- Check firewall rules allow WebSocket connections
- Verify WebSocket protocol (ws:// for HTTP, wss:// for HTTPS)

#### 4. Binance WebSocket Disconnects

**Problem**: Server loses connection to Binance

**Symptoms**:
- "Binance connection closed" in server logs
- Data stops updating

**Solutions**:
- Check internet connectivity
- Verify Binance status: [binance.com/status](https://www.binance.com/en/support/announcement)
- Review `WS_RECONNECT_INTERVAL` and `WS_MAX_RECONNECT_ATTEMPTS`
- Check for IP rate limiting (wait a few minutes)
- Verify `BINANCE_WS_URL` is correct

#### 5. Invalid Symbol or Interval

**Problem**: `Invalid symbol` or `Invalid interval` error

**Solution**:
- Use uppercase symbols: `BTCUSDT` not `btcusdt`
- Check symbol exists on Binance: [binance.com/en/markets](https://www.binance.com/en/markets)
- Use valid intervals: `1m`, `5m`, `15m`, `1h`, etc.
- Verify symbol format (no slashes): `BTCUSDT` not `BTC/USDT`

#### 6. Build Failures

**Problem**: TypeScript or build errors

**Solution**:
```bash
# Clean build artifacts
pnpm clean

# Reinstall dependencies
pnpm install

# Check TypeScript errors
pnpm type-check

# Fix linting issues
pnpm lint:fix
```

### WebSocket Connectivity Issues

#### Browser Console Debugging

Open browser DevTools (F12) and check:

1. **Network Tab**: 
   - Look for WebSocket connection (ws:// or wss://)
   - Check status code (101 for successful upgrade)

2. **Console Tab**:
   - Look for connection error messages
   - Check for CORS errors

#### Server Log Debugging

Enable debug logging in server:

```bash
DEBUG=binance:* pnpm dev
```

Look for:
- Connection establishment logs
- Subscription confirmations
- Data flow messages
- Error stack traces

#### Connection Test

Test WebSocket connectivity directly:

```bash
# Install wscat for testing
npm install -g wscat

# Test Binance connection
wscat -c wss://stream.binance.com:9443/ws/btcusdt@trade

# Test server WebSocket
wscat -c ws://localhost:3001
```

### Getting Help

If you encounter issues not covered here:

1. Check existing GitHub Issues for similar problems
2. Review server logs for detailed error messages
3. Enable debug mode for verbose output
4. Create a new issue with:
   - Error messages and stack traces
   - Steps to reproduce
   - Environment details (Node version, OS, etc.)

## Contributing

We welcome contributions! Please follow these guidelines:

### Code Style

- **TypeScript**: Use TypeScript for all new code
- **Linting**: Code must pass ESLint checks
- **Formatting**: Code is formatted with Prettier (if configured)
- **Naming Conventions**:
  - `camelCase` for variables and functions
  - `PascalCase` for classes and components
  - `UPPER_SNAKE_CASE` for constants

### Development Process

1. **Fork and Clone**: Fork the repository and clone your fork
2. **Create Branch**: Create a feature branch from `main`
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make Changes**: Implement your changes following code style guidelines
4. **Test**: Ensure all tests pass
   ```bash
   pnpm test
   ```
5. **Lint**: Fix all linting issues
   ```bash
   pnpm lint:fix
   ```
6. **Type Check**: Ensure TypeScript compiles without errors
   ```bash
   pnpm type-check
   ```
7. **Commit**: Write clear, descriptive commit messages
   ```bash
   git commit -m "feat: add new feature description"
   ```
8. **Push**: Push to your fork
   ```bash
   git push origin feature/your-feature-name
   ```
9. **Pull Request**: Open a PR with a clear description of changes

### Commit Message Format

Follow conventional commits specification:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `style:` Code style changes (formatting, etc.)
- `refactor:` Code refactoring
- `test:` Adding or updating tests
- `chore:` Build process or auxiliary tool changes

### Testing Requirements

- All new features must include tests
- Bug fixes should include regression tests
- Maintain or improve code coverage
- Tests must pass before submitting PR

### Pull Request Checklist

Before submitting your PR, verify:

- [ ] Code passes all tests (`pnpm test`)
- [ ] Code passes linting (`pnpm lint`)
- [ ] TypeScript types are correct (`pnpm type-check`)
- [ ] Code builds successfully (`pnpm build`)
- [ ] Documentation is updated if needed
- [ ] Commit messages follow conventional format
- [ ] PR description clearly explains changes

### Code Review Process

1. Maintainers will review your PR
2. Address any requested changes
3. Once approved, PR will be merged
4. Your contribution will be included in the next release

---

## License

[Specify your license here]

## Acknowledgments

- Built with data from [Binance API](https://binance-docs.github.io/apidocs/)
- Market footprint concepts and delta analysis techniques

---

**Questions or Issues?** Open an issue on GitHub or refer to the [Troubleshooting](#troubleshooting) section.
