# SupplySight Dashboard

A React + TypeScript + Tailwind CSS inventory dashboard for supply chain management.

## Quick Start

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start the GraphQL server:**
   ```bash
   npm run server
   ```

3. **Start the React app:**
   ```bash
   npm start
   ```

4. **Open your browser:**
   - React app: http://localhost:3000
   - GraphQL Playground: http://localhost:4000/graphql

## Features

- **Dashboard Overview:** KPI cards showing Total Stock, Total Demand, and Fill Rate
- **Interactive Charts:** Stock vs Demand trend visualization
- **Smart Filtering:** Search by product name, SKU, or ID; filter by warehouse and status
- **Product Management:** Update demand and transfer stock between warehouses
- **Real-time Updates:** All changes reflect immediately in the UI

## Tech Stack

- React 18 + TypeScript
- Tailwind CSS for styling
- Apollo Client + GraphQL
- Recharts for data visualization
- Headless UI for accessible components
- Vitest for testing

## Commands

```bash
npm start        # Start React development server
npm run server   # Start GraphQL mock server
npm test         # Run tests
npm run build    # Build for production
```
