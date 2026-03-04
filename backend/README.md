# Mixtiles-like Fullstack Application

## Requirements
- Node.js 18+
- MongoDB running locally or remote URI

## Backend Setup

```bash
cd backend
cp .env .env.local 2>/dev/null || true
npm install
npm run start:dev
```

Backend env (`backend/.env`):

```env
PORT=3000
MONGODB_URI=mongodb://localhost:27017/mixtiles
JWT_SECRET=super_secret_change_me
```

## Frontend Setup

```bash
cd frontend
npm install
npm start
```

Frontend env file: `frontend/src/environments/environment.ts`

```ts
export const environment = {
  apiBaseUrl: 'http://localhost:3000/api',
  uploadcarePublicKey: 'demopublickey',
};
```

## API Endpoints
- POST /api/auth/register
- POST /api/auth/login
- POST /api/customers
- GET /api/customers
- GET /api/customers/:id
- POST /api/uploads/:customerId
- GET /api/uploads/:customerId
- DELETE /api/uploads/:id
