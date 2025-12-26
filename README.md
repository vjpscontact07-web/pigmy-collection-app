# Pigmy Collection App 💰

A complete full-stack PWA (Progressive Web App) for daily money collection agents, similar to traditional cooperative pigmy collection systems.

## Features

### For Agents 👨‍💼
- ✅ Mobile-first dashboard with today's collection summary
- ✅ Easy collection entry form
- ✅ **FREE WhatsApp & SMS integration** (no API keys needed!)
- ✅ Offline-first support with automatic sync
- ✅ Collection history with date filters
- ✅ Installable as mobile app (PWA)

### For Admins 👔
- ✅ Comprehensive dashboard with today/week/month summaries
- ✅ Agent management
- ✅ Detailed reports with commission calculations
- ✅ CSV export for reports
- ✅ Date-wise, agent-wise filtering

### Technical Features 🚀
- ✅ Next.js 14+ with App Router
- ✅ TypeScript for type safety
- ✅ PostgreSQL database (Supabase compatible)
- ✅ Offline-first with IndexedDB
- ✅ PWA with service worker
- ✅ Role-based access control
- ✅ JWT authentication
- ✅ Mobile-optimized UI

## Tech Stack

- **Frontend**: Next.js 14+, React 19, TypeScript
- **Styling**: Tailwind CSS
- **Database**: PostgreSQL (via Prisma ORM)
- **Auth**: JWT with httpOnly cookies
- **Offline**: IndexedDB (idb library)
- **Deployment**: Vercel (free tier)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- PostgreSQL database (we recommend Supabase free tier)
- npm or yarn

### Installation

1. **Clone or navigate to the project**
   ```bash
   cd /home/neosoft/Downloads/pigmyCollection
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Set up environment variables**
   
   Create a `.env` file in the root directory:
   ```env
   DATABASE_URL="postgresql://user:password@host:port/database?schema=public"
   JWT_SECRET="your-super-secret-key-change-this"
   NEXT_PUBLIC_APP_URL="http://localhost:3000"
   ```

4. **Set up the database**
   
   a. Create a free PostgreSQL database on [Supabase](https://supabase.com):
      - Sign up at supabase.com
      - Create a new project
      - Go to Settings → Database → Connection String
      - Copy the connection string and update DATABASE_URL in .env

   b. Run Prisma migrations:
   ```bash
   npx prisma generate
   npx prisma db push
   ```

   c. Seed the database with sample data:
   ```bash
   npx prisma db seed
   ```

5. **Run the development server**
   ```bash
   npm run dev
   ```

6. **Open the app**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## Demo Credentials

After seeding the database, you can login with:

**Admin:**
- Email: `admin@pigmy.com`
- Password: `admin123`

**Agent 1:**
- Email: `agent1@pigmy.com` OR Agent ID: `AGT001`
- Password: `agent123`

**Agent 2:**
- Email: `agent2@pigmy.com` OR Agent ID: `AGT002`
- Password: `agent123`

## How It Works

### WhatsApp & SMS Integration (FREE!)

This app uses **browser deep-links** to open WhatsApp and SMS apps with pre-filled messages. No API keys, no paid services!

**After saving a collection:**
1. A confirmation message is automatically generated
2. User gets two options:
   - **WhatsApp**: Opens `wa.me` link with pre-filled message
   - **SMS**: Opens `sms:` URI with pre-filled message
3. User manually taps "Send" in the native app

**Example message:**
```
Dear Vikas Patil, ₹100 received on 26 December 2025 towards daily savings. Thank you.
```

### Offline Support

The app works offline using IndexedDB:
1. When offline, collections are saved locally
2. When internet returns, they automatically sync to the server
3. A status indicator shows online/offline state and pending syncs

## Project Structure

```
pigmyCollection/
├── src/
│   ├── app/                    # Next.js app directory
│   │   ├── (auth)/            # Auth pages
│   │   ├── (agent)/           # Agent pages
│   │   ├── (admin)/           # Admin pages
│   │   └── api/               # API routes
│   ├── components/            # Reusable components
│   ├── lib/                   # Utilities
│   │   ├── auth/             # Authentication
│   │   ├── db/               # Database client
│   │   ├── offline/          # Offline sync
│   │   └── utils/            # Helper functions
│   └── types/                # TypeScript types
├── prisma/
│   ├── schema.prisma         # Database schema
│   └── seed.ts               # Seed data
├── public/
│   ├── icons/                # PWA icons
│   ├── manifest.json         # PWA manifest
│   └── sw.js                 # Service worker
└── package.json
```

## Deployment to Vercel (FREE)

### Step 1: Prepare for Deployment

1. Make sure your code is in a Git repository (GitHub, GitLab, or Bitbucket)

2. Ensure your `.env.example` is up to date

### Step 2: Deploy to Vercel

1. Go to [vercel.com](https://vercel.com) and sign up/login

2. Click "Add New Project"

3. Import your Git repository

4. Configure your project:
   - **Framework Preset**: Next.js
   - **Root Directory**: `./`
   - **Build Command**: `npm run build`
   - **Output Directory**: `.next`

5. Add environment variables:
   - `DATABASE_URL`: Your Supabase connection string
   - `JWT_SECRET`: A secure random string (use `openssl rand -base64 32`)
   - `NEXT_PUBLIC_APP_URL`: Your Vercel deployment URL (e.g., `https://your-app.vercel.app`)

6. Click "Deploy"

### Step 3: Set Up Database

After deployment, run migrations:

```bash
# Install Vercel CLI
npm i -g vercel

# Login
vercel login

# Run migrations
vercel env pull .env.local
npx prisma generate
npx prisma db push
npx prisma db seed
```

### Step 4: Test PWA on Mobile

1. Open your deployed URL on a mobile device
2. You should see "Add to Home Screen" prompt
3. Install the app
4. Test offline functionality by enabling airplane mode

## Database Schema

### Users
- Stores agents and admins
- Fields: email, password (hashed), role, agentId, name, phone, commission percentage

### Customers
- Stores customer information
- Fields: name, mobile, address, assigned agent

### Collections
- Stores daily collections
- Fields: customer, agent, amount, date, remark, sync status

### CommissionRules
- Stores commission rates for agents
- Fields: agent, percentage, effective date range

## API Routes

- `POST /api/auth/login` - Login with email/agentId
- `POST /api/auth/logout` - Logout
- `GET /api/auth/session` - Get current user
- `GET /api/collections` - List collections (with filters)
- `POST /api/collections` - Create collection
- `GET /api/customers` - List customers
- `GET /api/summary` - Get summary statistics
- `GET /api/users` - List users (admin only)

## Development

### Adding New Features

1. Update database schema in `prisma/schema.prisma`
2. Run `npx prisma generate` and `npx prisma db push`
3. Create API routes in `src/app/api/`
4. Create pages in `src/app/`
5. Add components in `src/components/`

### Testing Offline Mode

1. Open DevTools (F12)
2. Go to Application → Service Workers
3. Check "Offline" checkbox
4. Try creating a collection
5. Uncheck "Offline" to see auto-sync

## Troubleshooting

### Database Connection Issues
- Verify DATABASE_URL is correct
- Check if database is accessible from your IP
- For Supabase, ensure connection pooling is enabled

### PWA Not Installing
- Ensure you're using HTTPS (required for PWA)
- Check manifest.json is accessible
- Verify service worker is registered

### Offline Sync Not Working
- Check browser console for errors
- Verify IndexedDB is supported
- Check service worker status in DevTools

## Security Notes

- Passwords are hashed with bcrypt
- JWT tokens stored in httpOnly cookies
- Role-based access control on all routes
- SQL injection prevention via Prisma
- CSRF protection via SameSite cookies

## License

MIT

## Support

For issues or questions, please open an issue on the repository.

---

Built with ❤️ for cooperative societies and daily collection agents
