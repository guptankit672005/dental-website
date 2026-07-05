# Lumina Dental Deployment Notes

## Priority Implementation Plan

1. Production secrets: create a Supabase project, run `supabase/schema.sql`, deploy the `send-confirmation` Edge Function, and add `RESEND_API_KEY`.
2. Frontend deployment: deploy the Vite app to Vercel, Netlify, or Supabase Hosting with `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
3. Email: verify a sending domain in Resend and replace `appointments@yourdomain.com` in `supabase/functions/send-confirmation/index.ts`.
4. Admin: create an authenticated Supabase user, then insert that user's id/email into `public.admin_profiles`.
5. Production content: replace placeholder clinic address/domain/social URLs and use real Google review copy only with permission.

## Component-by-Component Changes

- `Header`: sticky glass navbar, top email/phone bar, emergency CTA, mobile menu, scroll spy active states.
- `Hero`: stronger CTA hierarchy, emergency call action, trust badges, insurance chips, reduced-motion-aware 3D tooth.
- `Services`: responsive bento grid, icons, benefits, image cards, richer hover depth.
- `ComparisonSlider`: rebuilt as a pointer/touch/keyboard-accessible image comparison slider with matching image sizing, labels, divider, treatment metadata, and testimonial.
- `Reviews`: premium Google-style cards with patient photo, treatment, date, rating, and rating summary.
- `About`: modern dentist portrait image, improved spacing, stats, and typography.
- `Booking`: calendar date picker, available slots, double-booking checks, validation, loading, success, and error states.
- `AdminDashboard`: reads appointments from Supabase when configured and local preview storage otherwise.
- `ContactFaqFooter`: Google Map embed, opening hours, email, phone, WhatsApp, FAQ accordion, newsletter, policies, and social links.

## Database Schema

Use `supabase/schema.sql`.

The key protection is:

```sql
create unique index if not exists appointments_unique_active_slot
on public.appointments (date, time)
where status <> 'cancelled';
```

That prevents two active bookings from using the same appointment slot.

## Email Confirmation

The current Vite frontend uses EmailJS for the simple booking email path. The older Supabase Edge Function is still included as an optional backend/serverless alternative.

### EmailJS Frontend Setup

1. Create an EmailJS account.
2. Add an email service connected to the Gmail inbox or sending account you want to use.
3. Create an email template with these variables:

```text
user_name
user_email
user_phone
treatment
appointment_date
appointment_time
message
```

4. Set the EmailJS template recipient to `guptankit672005@gmail.com`.
5. Set Reply To to `{{user_email}}`.
6. Add these environment variables:

```bash
VITE_EMAILJS_SERVICE_ID=service_xxxxxxx
VITE_EMAILJS_TEMPLATE_ID=template_xxxxxxx
VITE_EMAILJS_PUBLIC_KEY=your_emailjs_public_key
VITE_BOOKING_RECEIVER_EMAIL=guptankit672005@gmail.com
```

For the current Lumina Dental EmailJS setup:

```bash
VITE_EMAILJS_SERVICE_ID=service_arhz2nd
VITE_EMAILJS_TEMPLATE_ID=template_vlwih1m
VITE_EMAILJS_PUBLIC_KEY=-GfhD5weDsm6oo4MsY2XO
VITE_BOOKING_RECEIVER_EMAIL=guptankit672005@gmail.com
```

After this is configured, every valid appointment submission sends:

- Name
- Email
- Phone
- Treatment
- Appointment Date
- Appointment Time
- Message

to `guptankit672005@gmail.com`.

The EmailJS template must contain these variables:

```text
{{user_name}}
{{user_email}}
{{user_phone}}
{{treatment}}
{{appointment_date}}
{{appointment_time}}
{{message}}
```

### Optional Resend/Supabase Backend Setup

The app can still call the Supabase Edge Function `send-confirmation` if you choose the backend path later. It sends to:

- `guptankit672005@gmail.com`
- the patient email entered in the booking form

Required function secrets:

```bash
supabase secrets set RESEND_API_KEY=your_resend_api_key
supabase secrets set BOOKING_TO_EMAIL=guptankit672005@gmail.com
```

## Local Development

```bash
npm install
npm run dev
```

Open `http://localhost:4173`.

Without Supabase env vars, bookings use localStorage preview mode so the UI can still be tested.

## Production Build

```bash
npm run build
```

## Performance Notes

- Three.js is manually chunked into its own bundle.
- Supabase is manually chunked.
- Below-fold images use `loading="lazy"` and compressed remote image URLs.
- Sections use `content-visibility` and intrinsic size hints.
- Animations respect `prefers-reduced-motion`.
- For a true Lighthouse 95+ deployment, serve images through a CDN/image optimizer and replace Google Maps embed with a click-to-load map if third-party script cost is too high.
