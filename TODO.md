# TODO - Auth timeout / login fix

- [ ] Update `Backend/package.json` dev script to run `server.js` (not missing `index.js`) so `Backend/.env` loads correctly.
- [ ] Restart backend and verify logs:
  - `[env] DATABASE_URL loaded ...` appears
  - PORT shows `5002`
- [ ] Test API endpoints:
  - `POST /api/auth/register` (valid + invalid password)
  - `POST /api/auth/login` (valid creds + invalid creds)
  - Verify non-500 responses (no timeouts)
- [ ] (Optional) Run health check `GET /api/health` to confirm Prisma DB connectivity.
