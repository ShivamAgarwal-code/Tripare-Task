# Hotel Aggregator Service

A hotel comparison service that aggregates offers from two mock suppliers, deduplicates by hotel name, selects the best price, and supports price-range filtering. Built with **Node.js/TypeScript**, **Temporal.io** for workflow orchestration, and **Redis** for caching and price filtering.

## Architecture

```
Client -> GET /api/hotels?city=delhi
             |
             v
       Express Server
             |
             v
    Temporal Workflow
      /             \
Supplier A       Supplier B    (parallel activities)
      \             /
       Deduplicate & pick cheapest
             |
             v
     Cache in Redis (sorted set by price)
             |
             v
    Return JSON response
```

## Tech Stack

- **Runtime**: Node.js 22 + TypeScript
- **API Framework**: Express
- **Workflow Engine**: Temporal.io
- **Cache/Filtering**: Redis (sorted sets for price-range queries)
- **Containerization**: Docker + Docker Compose

## API Endpoints

| Endpoint | Description |
|---|---|
| `GET /api/hotels?city=<city>` | Get deduplicated best-price hotels for a city |
| `GET /api/hotels?city=<city>&minPrice=<min>&maxPrice=<max>` | Filter by price range (uses Redis) |
| `GET /supplierA/hotels?city=<city>` | Mock Supplier A data |
| `GET /supplierB/hotels?city=<city>` | Mock Supplier B data |
| `GET /health` | Health check for suppliers and Redis |

## Setup & Deployment

### Prerequisites

- Docker and Docker Compose installed

### Run with Docker Compose (recommended)

```bash
docker-compose up --build
```

This starts all services:
- **App**: http://localhost:3000
- **Temporal Worker**: connects to Temporal server
- **Temporal Server**: localhost:7233
- **Temporal UI**: http://localhost:8080
- **Redis**: localhost:6379

### Local Development (without Docker)

Requires a running Temporal server and Redis instance.

```bash
# Install dependencies
npm install

# Build
npm run build

# Start the API server
npm start

# Start the Temporal worker (in a separate terminal)
npm run start:worker
```

Environment variables:
- `PORT` - Server port (default: 3000)
- `REDIS_URL` - Redis connection URL (default: redis://localhost:6379)
- `TEMPORAL_ADDRESS` - Temporal server address (default: localhost:7233)
- `SUPPLIER_BASE_URL` - Base URL for supplier endpoints (default: http://localhost:3000)

## Testing

Import the Postman collection from `postman/Hotel-Aggregator.postman_collection.json`.

### Test scenarios included:

1. **Valid city with overlaps** - `GET /api/hotels?city=delhi` returns deduplicated hotels with cheapest prices
2. **Price filtering** - `GET /api/hotels?city=delhi&minPrice=5000&maxPrice=10000`
3. **City with no results** - `GET /api/hotels?city=bangalore` returns empty array
4. **Missing parameter** - `GET /api/hotels` returns 400 error
5. **Health check** - `GET /health` shows supplier and Redis status

### Quick test with curl

```bash
# Fetch deduplicated hotels
curl http://localhost:3000/api/hotels?city=delhi

# Filter by price range
curl "http://localhost:3000/api/hotels?city=delhi&minPrice=5000&maxPrice=10000"

# Health check
curl http://localhost:3000/health
```

## Mock Data

Both suppliers return hotels for **delhi** and **mumbai**, with overlapping hotel names (Holtin, Radison, Taj Palace, Oberoi, Marriott) at different prices to demonstrate the deduplication and best-price selection logic.

## Response Format

```json
[
  {
    "name": "Holtin",
    "price": 5340,
    "supplier": "Supplier B",
    "commissionPct": 20
  },
  {
    "name": "Radison",
    "price": 5900,
    "supplier": "Supplier A",
    "commissionPct": 13
  }
]
```
