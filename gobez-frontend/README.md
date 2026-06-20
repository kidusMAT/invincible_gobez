# Gobez Frontend

Next.js 14 frontend for the Gobez merch platform.

## Setup

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Environment

Copy `.env.local` and set your backend URL:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api
```

For production on Vercel:
```env
NEXT_PUBLIC_API_URL=https://your-gobez-backend.vercel.app/api
```

## Pages

| Page | Route | Description |
|------|-------|-------------|
| Landing | `/` | Hero, reward counter, featured drops, winners |
| Shop | `/shop` | All products with filters and sort |
| Product | `/product/[id]` | Product detail + size selector |
| Checkout | `/checkout?product=1&size=M` | Order form + payment |
| Track | `/track?order=42` | Order tracking with live status |
| Winners | `/winners` | Hall of fame + stats |
| Creators | `/creators` | Creator grid + apply modal |
| Creator profile | `/creators/[id]` | Individual creator + their drops |

## Deploy to Vercel

1. Push to GitHub
2. Import repo on vercel.com
3. Set `NEXT_PUBLIC_API_URL` environment variable
4. Deploy

## Backend

See `gobez_backend.zip` for the Django REST API.
Start backend: `python manage.py runserver`
