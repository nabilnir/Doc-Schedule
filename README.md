# DocSchedule

DocSchedule is a healthcare appointment platform for patients, doctors, and administrators. Patients can browse doctors and book time slots, doctors can manage their profiles and appointments, and admins can review platform activity.

**Live demo:** [https://doc-schedule.vercel.app](https://doc-schedule.vercel.app)

## Features

- Patient and doctor registration with email OTP verification
- Credentials login, plus optional Google and GitHub sign-in
- Doctor directory with search, specialty filters, and pagination
- Appointment booking with slot availability checks
- Doctor onboarding, schedule management, and appointment status updates
- Patient booking history with cancellation
- Admin analytics, doctor list, and patient list
- Stripe Checkout for appointment fees
- Google Calendar event creation when calendar credentials are configured
- Booking confirmation emails and a reminder cron endpoint
- Profile settings, password updates, and optional ImgBB avatar uploads
- In-app notifications for new bookings

Some dashboard areas, such as patient records and messaging, are still placeholders.

## Tech stack

- Next.js 16 and React 19
- Tailwind CSS 4
- MongoDB and Mongoose
- NextAuth.js
- Stripe
- Google Calendar API
- Nodemailer
- GSAP and Swiper

## Screenshots

No screenshot assets are committed in this repository yet.

> Placeholder: add homepage, doctor listing, booking, and dashboard screenshots here.

## Local setup

1. Clone the repository.
2. Install dependencies:

```bash
npm install
```

3. Copy the example environment file and fill in the values you have:

```bash
cp .env.example .env.local
```

4. Start the development server:

```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000).

A MongoDB database is required for registration, login, doctor listings, and booking. Other integrations fail gracefully with a clear message when their keys are missing.

## Environment variables

Set these in `.env.local` for local development, and in the Vercel project settings for production. Names only:

| Variable | Required for |
| --- | --- |
| `MONGODB_URI` | Database access |
| `NEXTAUTH_SECRET` | Session signing |
| `NEXTAUTH_URL` | Auth callbacks |
| `ADMIN_EMAIL` | Optional admin override; defaults to the existing admin account email |
| `GOOGLE_CLIENT_ID` | Google sign-in and Calendar |
| `GOOGLE_CLIENT_SECRET` | Google sign-in and Calendar |
| `GOOGLE_REFRESH_TOKEN` | App-level Google Calendar sync |
| `GITHUB_CLIENT_ID` | GitHub sign-in |
| `GITHUB_CLIENT_SECRET` | GitHub sign-in |
| `EMAIL_USER` | OTP, confirmation, and reminder emails |
| `EMAIL_PASS` | OTP, confirmation, and reminder emails |
| `STRIPE_SECRET_KEY` | Checkout |
| `STRIPE_WEBHOOK_SECRET` | Payment confirmation webhook |
| `NEXT_PUBLIC_IMGBB_API_KEY` | Profile image uploads |
| `NEXT_PUBLIC_FIREBASE_API_KEY` | Optional Firebase registration |
| `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | Optional Firebase registration |
| `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | Optional Firebase registration |
| `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | Optional Firebase registration |
| `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | Optional Firebase registration |
| `NEXT_PUBLIC_FIREBASE_APP_ID` | Optional Firebase registration |
| `NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID` | Optional Firebase registration |
| `CRON_SECRET` | Protects `/api/cron/reminders` in production |

## Project structure

```text
src/app/                 App Router pages and API routes
src/app/(auth)/          Login, registration, and password reset
src/app/dashboard/       Patient, doctor, and admin dashboards
src/app/api/             Auth, booking-related, payment, and admin APIs
src/components/          UI, layout, booking, and marketing sections
src/lib/                 Database, email, Stripe, and calendar helpers
src/models/              Mongoose models
public/                  Static assets
scripts/test-db.js       Database connection check
```

## Scripts

- `npm run dev` — start the local development server
- `npm run build` — create a production build
- `npm run start` — run the production server
- `npm run lint` — run ESLint
- `npm run test-db` — verify `MONGODB_URI`

## Deployment

The production app is deployed on Vercel from `main`.

1. Add every required environment variable in the Vercel project settings.
2. Set `NEXTAUTH_URL` to the production URL.
3. Point the Stripe webhook to `/api/stripe/webhook`.
4. If you use reminders, set `CRON_SECRET`. Vercel Cron calls `/api/cron/reminders`.
5. Confirm `MONGODB_URI` can reach the Atlas cluster from Vercel.

## License

No license file is included yet. The repository owner should choose and add one.
