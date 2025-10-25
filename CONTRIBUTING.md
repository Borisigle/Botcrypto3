# Contributing to Binance Market Data Footprint Engine

Thank you for your interest in contributing! This document provides detailed guidelines for contributing to the project.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Development Workflow](#development-workflow)
- [Coding Standards](#coding-standards)
- [Testing Guidelines](#testing-guidelines)
- [Submitting Changes](#submitting-changes)

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers and help them get started
- Focus on constructive feedback
- Respect differing viewpoints and experiences

## Getting Started

1. **Fork the Repository**: Click the "Fork" button on GitHub
2. **Clone Your Fork**:
   ```bash
   git clone https://github.com/your-username/project-name.git
   cd project-name
   ```
3. **Add Upstream Remote**:
   ```bash
   git remote add upstream https://github.com/original-owner/project-name.git
   ```
4. **Install Dependencies**:
   ```bash
   pnpm install
   ```

## Development Setup

### Initial Configuration

1. Copy environment variable templates:
   ```bash
   cp packages/server/.env.example packages/server/.env
   cp packages/web/.env.example packages/web/.env
   ```

2. Start development servers:
   ```bash
   pnpm dev
   ```

3. Verify everything works:
   - Server: http://localhost:3001/health
   - Web: http://localhost:3000

## Development Workflow

### Creating a Feature Branch

Always create a new branch for your work:

```bash
# Update your main branch
git checkout main
git pull upstream main

# Create a feature branch
git checkout -b feature/your-feature-name
```

Branch naming conventions:
- `feature/description` - New features
- `fix/description` - Bug fixes
- `docs/description` - Documentation updates
- `refactor/description` - Code refactoring
- `test/description` - Test additions or updates

### Making Changes

1. **Write Code**: Implement your changes
2. **Test Locally**: Run tests and verify functionality
3. **Lint**: Ensure code passes linting
4. **Type Check**: Verify TypeScript types are correct

```bash
# Run all checks
pnpm lint
pnpm type-check
pnpm test
pnpm build
```

### Commit Messages

Follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(<scope>): <subject>

<body>

<footer>
```

**Types**:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation only
- `style`: Code style (formatting, missing semicolons, etc.)
- `refactor`: Code change that neither fixes a bug nor adds a feature
- `perf`: Performance improvement
- `test`: Adding or updating tests
- `chore`: Changes to build process, dependencies, etc.

**Examples**:
```
feat(server): add WebSocket reconnection with exponential backoff

Implements automatic reconnection logic with configurable backoff
strategy when Binance WebSocket connection is lost.

Closes #123
```

```
fix(web): resolve memory leak in footprint chart component

- Clear intervals on component unmount
- Unsubscribe from WebSocket events properly

Fixes #456
```

## Coding Standards

### TypeScript

- Use TypeScript for all new code
- Avoid `any` type; use proper types or `unknown`
- Define interfaces for all data structures
- Use type guards for runtime type checking

**Example**:
```typescript
// Good
interface TradeData {
  symbol: string;
  price: number;
  quantity: number;
  timestamp: number;
}

function processTrade(trade: TradeData): void {
  // ...
}

// Avoid
function processTrade(trade: any): void {
  // ...
}
```

### Code Style

#### Naming Conventions

- **Variables and Functions**: `camelCase`
  ```typescript
  const tradeData = fetchTradeData();
  function calculateDelta() { }
  ```

- **Classes and Interfaces**: `PascalCase`
  ```typescript
  class WebSocketManager { }
  interface FootprintData { }
  ```

- **Constants**: `UPPER_SNAKE_CASE`
  ```typescript
  const MAX_RECONNECT_ATTEMPTS = 10;
  const DEFAULT_INTERVAL = '1m';
  ```

- **Private Properties**: Prefix with underscore
  ```typescript
  class DataProcessor {
    private _cache: Map<string, any>;
  }
  ```

#### File Naming

- **Components**: `PascalCase.tsx` (e.g., `FootprintChart.tsx`)
- **Utilities**: `camelCase.ts` (e.g., `binanceClient.ts`)
- **Tests**: `*.test.ts` or `*.spec.ts`
- **Types**: `types.ts` or `*.types.ts`

#### Code Organization

- Keep files under 300 lines when possible
- Extract reusable logic into separate modules
- Group related functionality together
- Use barrel exports (`index.ts`) for cleaner imports

**Example Directory Structure**:
```
packages/server/src/
├── api/
│   ├── routes/
│   └── controllers/
├── services/
│   ├── binance/
│   ├── footprint/
│   └── websocket/
├── types/
├── utils/
└── index.ts
```

### Documentation

#### Code Comments

Only comment when necessary to explain **why**, not **what**:

```typescript
// Good: Explains reasoning
// Use exponential backoff to avoid overwhelming Binance API during outages
const reconnectDelay = BASE_DELAY * Math.pow(2, attemptCount);

// Bad: States the obvious
// Multiply base delay by 2 to the power of attempt count
const reconnectDelay = BASE_DELAY * Math.pow(2, attemptCount);
```

#### JSDoc Comments

Use JSDoc for public APIs:

```typescript
/**
 * Calculates the Point of Control (POC) for a given volume profile
 * @param volumeProfile - Map of price levels to volume
 * @returns The price level with highest volume
 */
function calculatePOC(volumeProfile: Map<number, number>): number {
  // Implementation
}
```

### Error Handling

- Use try-catch for async operations
- Provide meaningful error messages
- Log errors with context
- Don't swallow errors silently

```typescript
// Good
try {
  const data = await fetchBinanceData(symbol);
  return processData(data);
} catch (error) {
  logger.error('Failed to fetch Binance data', {
    symbol,
    error: error.message,
    stack: error.stack
  });
  throw new DataFetchError(`Unable to fetch data for ${symbol}`, error);
}

// Bad
try {
  const data = await fetchBinanceData(symbol);
  return processData(data);
} catch (error) {
  console.log(error);
  return null;
}
```

## Testing Guidelines

### Test Coverage

- Aim for >80% code coverage
- All new features must include tests
- Bug fixes should include regression tests

### Test Structure

Use the **Arrange-Act-Assert** pattern:

```typescript
describe('FootprintEngine', () => {
  describe('calculateDelta', () => {
    it('should calculate positive delta when buy volume exceeds sell volume', () => {
      // Arrange
      const buyVolume = 100;
      const sellVolume = 50;
      
      // Act
      const delta = calculateDelta(buyVolume, sellVolume);
      
      // Assert
      expect(delta).toBe(50);
    });
  });
});
```

### Test Types

#### Unit Tests

Test individual functions and classes in isolation:

```typescript
// footprintEngine.test.ts
import { calculatePOC } from './footprintEngine';

describe('calculatePOC', () => {
  it('should return price level with highest volume', () => {
    const volumeProfile = new Map([
      [100, 50],
      [101, 150],
      [102, 75]
    ]);
    
    expect(calculatePOC(volumeProfile)).toBe(101);
  });
});
```

#### Integration Tests

Test component interactions:

```typescript
// binanceClient.integration.test.ts
describe('BinanceClient', () => {
  it('should successfully connect and receive trade data', async () => {
    const client = new BinanceClient();
    const trades = [];
    
    client.on('trade', (trade) => trades.push(trade));
    
    await client.connect('BTCUSDT');
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    expect(trades.length).toBeGreaterThan(0);
    expect(trades[0]).toHaveProperty('price');
    expect(trades[0]).toHaveProperty('quantity');
  });
});
```

### Mocking

Use mocks for external dependencies:

```typescript
// Mock Binance WebSocket
jest.mock('./binanceClient', () => ({
  BinanceClient: jest.fn().mockImplementation(() => ({
    connect: jest.fn().mockResolvedValue(true),
    disconnect: jest.fn(),
    on: jest.fn()
  }))
}));
```

### Running Tests

```bash
# Run all tests
pnpm test

# Run tests in watch mode
pnpm test:watch

# Run tests with coverage
pnpm test:coverage

# Run specific test file
pnpm test footprintEngine.test.ts
```

## Submitting Changes

### Before Submitting

Run the complete check suite:

```bash
# Lint code
pnpm lint

# Fix auto-fixable issues
pnpm lint:fix

# Type check
pnpm type-check

# Run tests
pnpm test

# Build project
pnpm build
```

All checks must pass before submitting a pull request.

### Pull Request Process

1. **Push Your Branch**:
   ```bash
   git push origin feature/your-feature-name
   ```

2. **Create Pull Request**:
   - Go to GitHub and create a PR from your branch
   - Use a clear, descriptive title
   - Fill out the PR template completely

3. **PR Description Should Include**:
   - Summary of changes
   - Motivation and context
   - Related issue numbers
   - Screenshots (for UI changes)
   - Breaking changes (if any)

4. **PR Checklist**:
   - [ ] Code follows project style guidelines
   - [ ] Self-review completed
   - [ ] Comments added for complex code
   - [ ] Documentation updated
   - [ ] Tests added/updated
   - [ ] All tests pass
   - [ ] No linting errors
   - [ ] TypeScript compiles without errors
   - [ ] Build succeeds

### Code Review

- Be patient and respectful during reviews
- Respond to all comments
- Make requested changes in new commits
- Don't force-push after review starts (unless requested)
- Once approved, maintainer will merge

### After Merge

1. **Update your fork**:
   ```bash
   git checkout main
   git pull upstream main
   git push origin main
   ```

2. **Delete your feature branch**:
   ```bash
   git branch -d feature/your-feature-name
   git push origin --delete feature/your-feature-name
   ```

## Questions?

- Open an issue for bugs or feature requests
- Start a discussion for questions or ideas
- Check existing issues before creating new ones

---

Thank you for contributing! 🎉
