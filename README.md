# Element

Needs Node 20+ and MongoDB (local or Atlas).

    cd server && npm install && cp .env.example .env
    npm run hash -- 'your-password'   # paste into ADMIN_PASSWORD_HASH
    npm run seed && npm run dev       # API :4000

    cd client && npm install && cp .env.example .env.local && npm run dev   # site :3000, admin /admin

Folders: server/ (index.js routes and auth, models.js schemas, whatsapp.js, seed.js); client/ (app/, components/, tailwind.config.js).

Deployment:

1. Create a MongoDB Atlas database and allow the API host network/IP.
2. Generate a strong JWT secret and an admin password hash (`cd server && npm run hash -- 'your-password'`).
3. Deploy `server/` to Render (the root [render.yaml](render.yaml) Blueprint is included), or another Node host.
4. In the API host environment set `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD_HASH`, `NODE_ENV=production`, and optionally `CLOUDINARY_URL`.
5. Deploy `client/` to Vercel. Set the Vercel project root to `client` and set `API_URL` to the public API origin (for example `https://element-api.onrender.com`). The Next.js rewrite proxies `/api/*` to that origin.
6. Verify `https://API_HOST/api/health`, then test login, product loading, uploads, and an order from the deployed site.

Never commit `.env` files or credentials. Rotate any credentials that have previously been shared or committed.

Before launch: replace placeholder slide, lookbook and product images with real photos at public URLs.
Cloud API: free-form messages only deliver within 24 hours of the recipient messaging the sending number; otherwise an approved template is needed. The wa.me flow works without it.
