# MSc Society — Events Admin Portal
I built this full-stack admin dashboard to handle the society's event management and centralize our operations. 

## Tech Stack 
* **Frontend & Backend:** Next.js (App Router)
* **Styling:** Tailwind CSS
* **Database:** MongoDB

## Key Features
* **Custom Authentication:** Instead of using heavy third-party libraries, I wrote a custom auth flow using JWTs and Next.js middleware (`middleware.js`) to protect the `/admin/dashboard` routes.
* **Event CRUD:** Admins can create, edit, and delete events. I built a reusable `EventFormModal` to keep the UI clean without navigating away from the dashboard.
* **UI/UX Touches:** Added a custom `ToastProvider` for success/error alerts and wired up a dark mode toggle using React Context.

## What's Working
* Admin login page with client-side validation, protected `/admin/dashboard` route, and logout.
* Full CRUD for events (title, description, date/time, venue, category, banner image, registration link). Write operations are protected by server-side auth checks.
* Public `/events` page that fetches from MongoDB. Defaults to only showing upcoming events (since a public list of finished events isn't super useful), each with a "Register Now" button.
* Fully responsive: table view on desktop, stacked cards on mobile for the admin dashboard.
* **Search & Filters:** Debounced event search on both views and category filters (pill buttons) on the public page.
* **UI/UX Details:** Client and server-side form validation with inline errors, loading skeletons, button spinners, and toast notifications for every action so the app doesn't feel frozen during API calls.
* Pagination on both public and admin event lists.
* Dark mode toggle (persisted to `localStorage`, respects system preference on first visit).
* Extra polish: "Past Event" badges, category color tags, hover animations, and empty states.

## Developer Shortcuts
1. **Auth:** For this submission, I kept auth simple. The admin identity is a single email/password pair stored in `.env`, rather than building out a full `User` collection.
2. **Image upload:** I skipped setting up Cloudinary/AWS S3 for now so the app is easier to test locally without needing extra API keys. Images are converted to base64 data URLs and stored directly in MongoDB. I capped uploads at 1.5MB in the UI so the DB documents don't get too massive. 
3. **Session storage:** The JWT is stored in an `httpOnly` cookie (not `localStorage`) for better security, and is checked at the Next.js middleware routing layer.

## Project Structure
```
app/
  admin/login/page.jsx        Admin login screen
  admin/dashboard/page.jsx    Protected admin dashboard (CRUD UI)
  events/page.jsx             Public events page
  api/auth/...                Login / logout / session-check routes
  api/events/route.js         GET (list, search/filter/paginate) + POST (create)
  api/events/[id]/route.js    GET one + PUT (update) + DELETE
components/                   Reusable UI (Navbar, EventCard, forms, dialogs)
context/                      Theme (dark mode) context
lib/                          MongoDB connection, JWT helpers, admin guard
models/Event.js               Mongoose schema
middleware.js                 Route protection for /admin/dashboard
```

## Setup Instructions

### 1. Clone & install
```bash
git clone <your-repo-url>
cd msc-admin-portal
npm install
```

### 2. Environment variables
Copy `.env.example` to `.env.local` and fill in your values:
```bash
cp .env.example .env.local
```
```
MONGODB_URI=your-mongodb-atlas-connection-string
ADMIN_EMAIL=admin@igdtuw.ac.in
ADMIN_PASSWORD=Admin@123
JWT_SECRET=a-long-random-string
```

### 3. Run locally
```bash
npm run dev
```
- Public page: http://localhost:3000/events
- Admin login: http://localhost:3000/admin/login (use the credentials from your `.env.local`)

### 4. Deploy to Vercel
1. Push this repo to GitHub.
2. Import the repo to Vercel.
3. Drop the same environment variables (MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD, JWT_SECRET) into the Vercel project settings.
4. Deploy! Vercel handles the Next.js config automatically.

## API Reference
| Method | Route | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/login` | — | Validate credentials, set session cookie |
| POST | `/api/auth/logout` | — | Clear session cookie |
| GET | `/api/auth/me` | — | Check current session |
| GET | `/api/events` | — | List events (`?search=&category=&scope=upcoming|all&page=&limit=`) |
| POST | `/api/events` | Admin | Create event |
| GET | `/api/events/:id` | — | Get single event |
| PUT | `/api/events/:id` | Admin | Update event |
| DELETE | `/api/events/:id` | Admin | Delete event |

## Possible Future Improvements
1. Move images to Cloudinary with signed upload URLs instead of base64.
2. Add rich text editing for event descriptions.
3. Set up an email confirmation webhook when someone registers.
