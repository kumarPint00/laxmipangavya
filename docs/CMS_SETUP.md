# Clinic CMS extension
Existing root Next.js app retained; cloudkitchen is independent. Deploy the root, not cloudkitchen. Static export was removed because API routes require a Node runtime.

## Required before production
1. Create a dedicated Supabase project in the appropriate approved data region. Run supabase/migrations/001_cms.sql in its SQL editor.
2. In Auth, disable public signups; create the first admin user and grant owner role using the migration's commented example. Configure the production and preview environments separately. Never reuse another application's database or keys.
3. Add the variables from .env.example to Vercel. RATE_LIMIT_SECRET must be a strong independent random secret. Only the backend uses service role credentials.
4. Optionally configure internal SMTP email notification. The app never echoes sensitive enquiry content to unverified addresses. An enquiry is persisted before any notification.
5. Publish approved banners, products, descriptions, testimonials and clinic information from /admin. Existing testimonial data remains in the repository for review but is not automatically republished. Verify medical claims, clinic contacts, privacy notice, legal and consent requirements before launch.
6. Run npm ci, npx tsc --noEmit, npm run build. Test unauthorized admin API, owner/editor permissions, contact/callback/appointment enquiry, duplicate subscriber, upload, content publish, mobile navigation and accessibility. Verify persistence and backups with a dedicated staging database. Check no secrets in logs.
7. Vercel Hobby is for personal/non-commercial use; confirm suitable commercial hosting before releasing a client business website. Preview only until approved.

## Scope notes
Products are enquiry-only; no checkout. Appointment form is an enquiry, not a confirmed booking. Admin management grants access to existing Supabase users. Media records and unreferenced files can be removed by owners; automated retention is not yet implemented. Newsletter stores consented addresses; mailing campaigns and subscriber self-service unsubscribe links are not implemented. SEO sitemap requires SITE_URL; publish SEO entries with a path (e.g. /products), title, description and comma-separated keywords. The Mumbai database has been provisioned and the initial migration applied; add the server-only service-role key to Vercel and create the first owner through Supabase.
