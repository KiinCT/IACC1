# Mixtiles-like Photo Tile Ordering MVP

## PROJECT STRUCTURE

- `backend/`: NestJS API + MongoDB models.
- `frontend/`: Angular client app currently in use.

> Note: the legacy Angular scaffold `iacc-app/` was removed to keep the repository focused on the active frontend.

## BACKEND CODE
Implemented in `backend/` with NestJS + MongoDB.

### Features
- `POST /api/uploads` accepts up to 9 images using Multer, stores in `backend/uploads`, returns `/files/...` URLs.
- `POST /api/orders` creates a public order.
- Admin (JWT):
  - `GET /api/orders`
  - `GET /api/orders/:id`
  - `DELETE /api/orders/:id`
- Static file serving at `/files/:filename`.
- Mongoose schemas for `Order` and `Upload`.

## FRONTEND CODE
Implemented in `frontend/` with Angular standalone components + Tailwind utility classes.

### Features
- Mixtiles-style homepage hero section.
- Drag & drop image upload area.
- Responsive square preview grid with remove action.
- Max 9 images.
- Checkout modal (name, phone, address).
- Order submission flow:
  1. Upload images to backend.
  2. Submit order with returned image URLs.

## ENV SETUP

### Backend `.env`
Create `backend/.env`:

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/mixtiles
JWT_SECRET=super_secret_change_me
```

### Frontend environment
`frontend/src/environments/environment.ts`:

```ts
export const environment = {
  apiBaseUrl: 'http://localhost:3000/api',
};
```

## RUN INSTRUCTIONS

### 1) Backend
```bash
cd backend
npm install
npm run start:dev
```

### 2) Frontend
```bash
cd frontend
npm install
npm start
```

Frontend runs at `http://localhost:4200`, backend at `http://localhost:3000`.

## API EXAMPLES (curl)

### Upload images
```bash
curl -X POST http://localhost:3000/api/uploads \
  -F "images=@/path/to/photo1.jpg" \
  -F "images=@/path/to/photo2.jpg"
```

### Create order (public)
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "phone": "+201234567890",
    "address": "12 Nile St, Cairo",
    "images": ["/files/1700000000-123456789.jpg"]
  }'
```

### Admin login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@example.com","password":"admin123"}'
```

### Get all orders (admin)
```bash
curl http://localhost:3000/api/orders \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Get order by id (admin)
```bash
curl http://localhost:3000/api/orders/<ORDER_ID> \
  -H "Authorization: Bearer <JWT_TOKEN>"
```

### Delete order (admin)
```bash
curl -X DELETE http://localhost:3000/api/orders/<ORDER_ID> \
  -H "Authorization: Bearer <JWT_TOKEN>"
```
