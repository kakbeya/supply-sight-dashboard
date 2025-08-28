# NOTES

## What I built
Complete supply chain dashboard with React + TypeScript + Tailwind. Features KPI cards, interactive charts, searchable product table, and a side drawer for editing products. Includes real-time filtering and GraphQL mutations.

## Key decisions
- Used Apollo Client for GraphQL - provides caching and real-time updates
- TypeScript throughout - catches errors early and improves maintainability  
- Instant search without submit buttons - better user experience
- Color-coded status indicators (red for critical stock) - immediate visual feedback
- Side drawer instead of modals - maintains context while editing

## What I'd improve with more time
- **Advanced filtering**: Date ranges, price ranges, multi-select warehouses
- **Bulk operations**: Select and update multiple products simultaneously
- **Data export**: CSV/Excel download with custom field selection
- **Real-time updates**: WebSocket integration for live inventory changes
- **Mobile optimization**: Touch-friendly interface with swipe gestures
- **Performance**: Virtual scrolling for large datasets, React.memo optimizations

## Trade-offs made
- Client-side filtering/sorting - simpler implementation but won't scale to thousands of products
- Mock data persistence - changes reset on refresh, good for demo but not production
- Basic error handling - focused on core functionality over comprehensive error recovery
- Limited validation - prioritized working features over extensive input validation
