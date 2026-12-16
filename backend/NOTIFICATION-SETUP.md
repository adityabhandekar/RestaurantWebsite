# Phase 2.10
Back up project, restore private .env, npm install, npm run db:init, npm run dev. No reseed or Mongosh required. Existing notification collection gets payload/readAt/readBy fields and indexes. Existing orders are not backfilled. CLIENT_URL must match browser origin. MongoDB Atlas replica set and change-stream permissions required.

## REST tests
Login using previous admin collection. Copy token into adminToken in Restaurant-Notifications collection. Place a cash order using payment collection before running history/read tests. Online orders generate ORDER_PLACED only after captured payment. Counter payment generates PAYMENT_PAID; status transitions generate ORDER_STATUS_CHANGED. Read status is shared across staff, not per user. History is durable; QUEUED denotes stored event, not confirmed delivery. No delivery acknowledgement is implemented.

## Live tests (PowerShell)
$env:SOCKET_TEST_TOKEN = 'ADMIN_JWT'
npm run test:socket
In Postman create cash order, confirm, prepare, ready, pay and complete. Listener should receive events with same order ID. Test invalid token, logout, and customer isolation. For customer listener in another terminal:
$env:SOCKET_TEST_TYPE = 'customer'
$env:SOCKET_TEST_ORDER_ID = 'ORDER_ID'
$env:SOCKET_TEST_TOKEN = 'ORIGINAL_TRACKING_TOKEN'
npm run test:socket
Remove temporary env variables when finished. Never commit tokens.

## Frontend contract
Use socket.io-client with auth {type:'admin',token} or {type:'customer',orderId,trackingToken}. Listen for order:notification (admin), order:updated (customer), notifications:sync (both). On connect/sync and periodically (e.g. 30 seconds), refresh REST history or tracked order. Deduplicate event IDs. Change stream restarts do not replay missed events; REST is authoritative. Do not render message as HTML. Ready events contain customer name and unique order number; frontend can optionally use speech synthesis after user interaction. No audio is emitted by backend. Disconnect on logout/unmount; refresh expired admin JWT by logging in again.

## Limits
Single restaurant, low-volume deployment. Socket auth is checked on each event and every 30 seconds. No per-user read state, browser push, WhatsApp, durable socket acknowledgements, connection quotas, automated refunds or customer OTP. Test on Atlas and Razorpay test mode before production. Existing payment limitations remain. No live DB or gateway test performed here.
