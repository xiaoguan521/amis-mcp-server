# Contributing to amis-mcp-server

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## Development Setup

1. Clone the repository:
```bash
git clone https://github.com/your-username/amis-mcp-server.git
cd amis-mcp-server
```

2. Install dependencies:
```bash
npm install
```

3. Build the project:
```bash
npm run build
```

4. Run tests:
```bash
npm test
```

## Project Structure

```
packages/amis-mcp-server/
├── src/
│   ├── index.ts          # Main exports
│   ├── server.ts         # MCP Server implementation
│   ├── renderer.ts       # Template renderer
│   ├── errors.ts         # Error handling utilities
│   ├── types.ts          # TypeScript type definitions
│   └── adapters/         # Chart adapters
│       └── index.ts
├── templates/            # Built-in Nunjucks templates
│   ├── components/
│   └── macros/
├── package.json
└── tsconfig.json
```

## Code Style

- Use TypeScript for all source files
- Follow existing code formatting (2 spaces indentation)
- Add JSDoc comments for public APIs
- Keep functions small and focused

## Adding New Features

### Adding a New Chart Adapter

1. Add the adapter function in `src/adapters/index.ts`
2. Export it from the adapters object
3. Update the `ChartType` type in `src/types.ts`
4. Add documentation in README.md

### Adding a New Template

1. Create the template file in `templates/components/`
2. Use Nunjucks syntax with `tojson` filter for JSON output
3. Document parameters in the template header comment
4. Add usage example in README.md

## Pull Request Process

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Run tests: `npm test`
5. Commit with descriptive message
6. Push to your fork
7. Open a Pull Request

## Commit Message Format

Use conventional commits:

- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation changes
- `refactor:` Code refactoring
- `test:` Adding tests
- `chore:` Maintenance tasks

Example: `feat: add scatter chart adapter`

## Reporting Issues

When reporting issues, please include:

- Node.js version
- Package version
- Steps to reproduce
- Expected vs actual behavior
- Error messages (if any)

## Questions?

Feel free to open an issue for questions or discussions.
