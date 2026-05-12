# REALUXIA GOLD - Backend Refactor (Controller-Service-Repository)

## Step 1: Repository structure + bootstrap
- Create `Backend/src/` structure:
  - `app.js`, `server.js`
  - `routes/` (health, auth, properties, messages)
  - `controllers/` (auth, property, message)
  - `services/` (auth, property, message)
  - `repositories/` (user, property, message)
  - `middlewares/` (protect, multer upload)
- Ensure API contract remains identical (same routes, methods, response shapes, and status codes).

## Step 2: Infrastructure extraction
- Move PrismaClient initialization into a shared location used by repositories.
- Move JWT protect middleware into `src/middlewares/protect.middleware.js`.

## Step 3: Auth migration
- Implement repository/service/controller for:
  - `POST /api/auth/register`
  - `POST /api/auth/login`
  - `GET /api/auth/me` (protected)
- Preserve:
  - JWT payload (`{ id: user.id }`)
  - JWT expiry (`30d`)
  - password hashing (bcryptjs with salt rounds 10)
  - existing response JSON shapes.

## Step 4: Properties migration
- Implement repositories for property/user/image related queries and mutations.
- Implement services for:
  - `GET /api/properties` filtering logic (city/type/category/beds/baths/amenities/q/featured/minPrice/maxPrice)
  - `GET /api/properties/saved` (protected)
  - `POST /api/properties/:id/save` (protected, toggles saved state in both User + Property)
  - `GET /api/properties/:id`
  - `GET /api/properties/mine` (protected, agentId = req.user.id)
  - `POST /api/properties` (protected, multer images + cloudinary upload + geocode + amenities parsing + admin featured rule)
  - `PUT /api/properties/:id` (protected, authZ + image sync with keepImages + geocode if changed)
  - `PATCH /api/properties/:id/status` (protected + validation)
  - `PATCH /api/properties/:id/featured` (admin-only)
  - `DELETE /api/properties/:id` (protected + transaction delete images + property)

## Step 5: Messages migration + socket.io wiring
- Implement services/controllers for:
  - `POST /api/messages` (protected; emits socket.io events)
  - `GET /api/messages` (protected; last 100, ordered desc)
- Preserve socket.io event names:
  - receiver: `new_message`
  - sender: `message_sent`

## Step 6: App wiring + final checks
- Wire routes into `Backend/src/app.js`.
- Keep `Backend/server.js` as a thin bootstrap OR migrate it to `src/server.js` while preserving start behavior.
- Run backend + quick smoke tests for all endpoints.

## Completion Criteria
- All existing endpoints work with the same URLs/methods and JSON response shapes.
- No breaking changes for the frontend.
- Backend codebase is modular: Controller → Service → Repository.



Act as a Senior Full-Stack Engineer and Software Architect. I am developing "Realuxia Gold," a luxury real estate platform. 

Current Stack:
- Frontend: React Native (targeting iOS, Android, and Web via React Native Web).
- Backend: Node.js, Express, MongoDB.
- Database Layer: Prisma ORM.
- Auth: JWT with bcryptjs.

Tasks:
1. Refactor the Backend: Transition from a script-based setup to a modular "Controller-Service-Repository" architecture. 
2. Prisma Schema: Generate a production-ready schema including User (roles: 'user', 'agent', 'admin'), Property (with GeoJSON for maps), Booking, and Chat models.
3. Web Compatibility: Modify the React Native frontend to ensure 100% compatibility with React Native Web. Replace any mobile-only APIs with platform-agnostic alternatives.
4. Security & Validation: Implement Zod for request validation and add production middleware (Helmet, CORS, Rate Limiting).
5. Frontend State: Optimize the AuthContext to handle token rehydration from SecureStore (mobile) or LocalStorage (web) seamlessly.
6. Deployment: Provide a Docker Compose setup for the backend and an Expo deployment strategy for the app.

Please provide the code in a modular folder structure suitable for a professional production environment.
