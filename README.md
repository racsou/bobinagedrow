# Stator Designer

A local-first 2D engineering drawing, winding planning, and customizable A4 printing web application for electric motor and water-pump rewinding technicians.

## Running Locally

```bash
# Install dependencies
npm install

# Run Frontend (Vite) + Local Sync Server together
npm run dev:all

# Or run Frontend standalone (100% functional offline with IndexedDB)
npm run dev
```

- Web App: `http://127.0.0.1:5173`
- Local Sync Server: `http://127.0.0.1:43110`
- MCP Server (stdio): `npm run mcp` (see [mcp-server/README.md](./mcp-server/README.md))

## Verification

```bash
npm run typecheck
npm test
npm run build
```
