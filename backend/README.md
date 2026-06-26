# DineSphere — Backend API

Node.js + Express + MongoDB (Mongoose) + Socket.io service powering the DineSphere
platform. This backend implements the **Week 1** and **Week 2** engineering deliverables
from the project brief.

## Scope (Weeks 1–2)

**Week 1 — Geospatial architecture & scaffolding**
- MongoDB Atlas / local connection with env-based config
- NoSQL document schemas: `User`, `Restaurant`, `MenuItem`, `Order`
- `Restaurant` stores **GeoJSON Point** data with a **2dsphere** index
- **JWT authentication**: register, login, profile (`me` / update)

**Week 2 — Discovery, orders & real-time**
- Restaurant **discovery via `$geoNear`** aggregation — paginated, sorted by a blend of
  geographic distance and rating, filterable by cuisine / min-rating / max-distance
- Menu CRUD + availability toggle
- Order placement + status state machine
- **Socket.io** server broadcasting order-status mutations (`Preparing`, `Courier Assigned`,
  `Delivered`, …) to the customer, restaurant and courier pool in real time

> Reviews & gamification, AI prompts, event ticketing and the merchant analytics dashboard
> are **Week 3–4** deliverables and are intentionally **not** implemented here.

## Getting started

```bash
cd backend
cp .env.example .env        # then edit MONGO_URI + JWT_SECRET
npm install
npm run seed                # load demo users, restaurants and menu
npm run dev                 # start on http://localhost:5000 (nodemon)
```

Requires a MongoDB instance — either a local `mongod` (`mongodb://127.0.0.1:27017/dinesphere`)
or a free **MongoDB Atlas** cluster (`mongodb+srv://…`). Set the connection string in `.env`.

## Environment variables

| Variable         | Default                                    | Description                          |
| ---------------- | ------------------------------------------ | ------------------------------------ |
| `PORT`           | `5000`                                     | HTTP + WebSocket port                |
| `NODE_ENV`       | `development`                              | `development` \| `production`        |
| `MONGO_URI`      | `mongodb://127.0.0.1:27017/dinesphere`     | MongoDB connection string            |
| `JWT_SECRET`     | —                                          | Secret for signing JWTs (set this!)  |
| `JWT_EXPIRES_IN` | `7d`                                       | Token lifetime                       |
| `CLIENT_ORIGIN`  | `http://localhost:5173`                    | Comma-separated CORS allow-list      |

## API reference (base: `/api/v1`)

### Auth
| Method | Path             | Auth | Body                                        |
| ------ | ---------------- | ---- | ------------------------------------------- |
| POST   | `/auth/register` | —    | `{ name, email, role, restaurantName?, password? }` |
| POST   | `/auth/login`    | —    | `{ email, role, password? }`                |
| GET    | `/auth/me`       | JWT  | —                                           |

Register/login return `{ user, token }`. Login is passwordless for seeded demo users
(email + role match); a real signed JWT is still issued, and a password is enforced only
when an account has one set.

### Restaurants (discovery)
| Method | Path                    | Auth        | Notes                                       |
| ------ | ----------------------- | ----------- | ------------------------------------------- |
| GET    | `/restaurants`          | —           | Paginated `{ data, page, total, totalPages }` |
| GET    | `/restaurants/:id`      | —           |                                             |
| POST   | `/restaurants`          | merchant/admin |                                          |
| POST   | `/restaurants/:id/verify` | admin     | `{ verified: boolean }`                     |

**Discovery query params:** `lat`, `lng` (triggers `$geoNear`), `cuisine`, `minRating`,
`maxDistanceKm`, `page`, `limit`. When `lat`/`lng` are supplied, each result includes a
`distanceKm` field and the list is sorted by a distance+rating relevance score.

```bash
# nearest, best-rated Japanese spots within 3km
curl "http://localhost:5000/api/v1/restaurants?lat=19.076&lng=72.8777&cuisine=Japanese&maxDistanceKm=3"
```

### Menu
| Method | Path                          | Auth        |
| ------ | ----------------------------- | ----------- |
| GET    | `/menu?restaurantId=…`        | —           |
| POST   | `/menu`                       | merchant/admin |
| PUT    | `/menu/:id`                   | merchant/admin |
| POST   | `/menu/:id/toggle-availability` | merchant/admin |

### Orders
| Method | Path                 | Auth                    | Notes                                |
| ------ | -------------------- | ----------------------- | ------------------------------------ |
| GET    | `/orders?…`          | JWT                     | filter by customerId/restaurantId/riderId |
| POST   | `/orders`            | customer                | places order → broadcasts to merchant |
| POST   | `/orders/:id/status` | merchant/delivery/admin | advances state → broadcasts to all    |

### Users
| Method | Path                      | Auth  |
| ------ | ------------------------- | ----- |
| GET    | `/users`                  | JWT   |
| PUT    | `/users/:id`              | self/admin |
| POST   | `/users/:id/toggle-status`| admin |

## Real-time events (Socket.io)

Clients authenticate during the handshake with `auth: { token }` and are auto-joined to
rooms based on identity (`user:<id>`, `restaurant:<restId>`, `couriers`). The server emits:

| Event                    | Payload            | To                                  |
| ------------------------ | ------------------ | ----------------------------------- |
| `order_status_update`    | `{ event, data }`  | customer, restaurant, courier pool  |
| `merchant_orders:<id>`   | `Order`            | the restaurant's dashboard          |
| `delivery_jobs`          | `Order`            | courier pool                        |
| `earnings_update`        | `{ riderId }`      | the courier                         |
| `notification:<userId>`  | `Notification`     | a specific user                     |

## Project structure

```
backend/
├── src/
│   ├── config/       env loading + Mongoose connection
│   ├── models/       User, Restaurant (GeoJSON+2dsphere), MenuItem, Order
│   ├── middleware/   JWT auth/authorize, error handler
│   ├── controllers/  auth, restaurant (geoNear), menu, order, user
│   ├── routes/       /api/v1 route groups
│   ├── sockets/      Socket.io init + broadcast bus
│   ├── utils/        jwt, asyncHandler, ApiError, geo
│   ├── seed/         demo data seeder
│   ├── app.js        Express app factory
│   └── server.js     HTTP + Socket.io bootstrap
└── .env.example
```
