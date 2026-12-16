# Restaurant full stack — Phase 3

Guest checkout only. Existing backend from restaurant-final-backend.zip is preserved unchanged. No database migration or reseeding required for an already working backend. No credentials included.

## Windows / VS Code

Open two PowerShell terminals in the extracted restaurant-website folder.

Terminal 1:
```
cd backend
# Restore your existing working .env (do not overwrite it with placeholders).
npm install
npm run dev
```
Terminal 2:
```
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```
Customer: http://localhost:5173/ ; Admin: http://localhost:5173/admin . Backend: http://localhost:5000/api/v1/health . Backend CLIENT_URL must exactly match frontend origin. Use existing admin credentials. For online payments enable Razorpay in settings and use existing test credentials. For uploads configure existing Cloudinary variables. No MSG91 or WhatsApp needed.

## Test workflow
1. Open customer and admin in separate tabs; sign in and enable sound & voice (browser requires interaction).
2. Add menu item, select options, enter name, choose cash and place order. Check admin notification, accept, prepare, mark ready, record cash and complete. Download invoice on both sides. Submit review and approve it.
3. Test UPI and card with Razorpay test mode; only captured/verified payments should appear in admin. Dismiss checkout and resume from My orders. Do not use real payments for testing.
4. Test CRUD, soft deactivation, image upload, homepage section edits, settings, offers and report CSV. Config sections and advanced menu options use JSON editors. Prices in management forms are integer paise.
5. Refresh both tabs; check tracking and notification history. Test staff role, expired admin token, failed requests and mobile layout.

## Notes and limits
- My orders uses private tracking tokens stored in this browser; clearing browser data loses access. Do not share tokens. Admin session token is in sessionStorage. Production requires HTTPS and a trusted frontend origin. Localhost is a secure context; plain LAN HTTP may not support crypto.randomUUID. Use HTTPS for phone testing.
- Admin notification history shows latest 100 entries; order list uses backend 50-item pages. Other management lists fetch up to 100 pages. Guest records are per order, not unique people. Historical registered customer administration is not exposed in the guest-only UI.
- Razorpay checkout may show provider-dependent payment options; backend verifies method and capture. Gateway failures requiring reconciliation, refunds and statutory invoice compliance remain backend limitations. No new backend APIs added.
- Homepage/settings structured fields use JSON rather than bespoke forms. Uploads return URLs to save in the appropriate section. Audio and speech depend on browser support and an active staff device. No background push notifications.
- Production: npm run build in frontend; deploy dist with SPA fallback for /admin; set VITE_API_URL before build, configure backend CLIENT_URL and Razorpay webhook, HTTPS, and secure secrets. Never expose backend secrets in VITE variables.
- JSX/JS parsed with TypeScript compiler, but npm registry DNS was unavailable in the build environment, so dependencies could not be installed and Vite build, browser and live API tests were not executed here.
