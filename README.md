# BricksNext - LEGO Webshop

A full-featured e-commerce webshop built with React, TypeScript, and Supabase.

## Features

- Product catalog with categories, themes, and filters
- Shopping cart with persistent storage
- User authentication (login/register)
- Order tracking and history
- Admin dashboard for managing products and orders
- Multi-language support (EN, NL, DE, FR, ES)
- Customer reviews system
- Contact form
- Mobile-responsive design

## Tech Stack

- **Frontend:** React 18, TypeScript, Tailwind CSS
- **Backend:** Supabase (Database, Auth, Edge Functions)
- **Build:** Vite

## Setup

1. Clone the repository
2. Copy `.env.TEMPLATE` to `.env` and fill in your Supabase credentials:
   ```
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
3. Install dependencies:
   ```bash
   npm install
   ```
4. Run the development server:
   ```bash
   npm run dev
   ```

## Database Setup

Run the migrations in `supabase/migrations/` folder in order to set up your database schema.

## Deployment

Build for production:
```bash
npm run build
```

The `dist/` folder can be deployed to any static hosting (Vercel, Netlify, Cloudflare Pages).
