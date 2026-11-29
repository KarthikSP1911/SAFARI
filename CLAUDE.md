# Safari

Full-stack ride-hailing app: Next.js client, Spring Boot API, FastAPI fare-prediction service with SHAP explanations. Portfolio/learning project; payments are simulated.

## Layout
- `backend/` Spring Boot 3.4, Java 21, Maven wrapper. Port 8888, context path `/api/v1`. Package `com.safari` (controller / service + serviceImpl / repository / entity / config / exceptions).
- `client/` Next.js 16 App Router, React 19, TypeScript, Tailwind, Zustand, Axios. API clients in `src/lib/api.ts` (backend) and `src/lib/mlApi.ts` (ML).
- `ml-service/` FastAPI `app.py`, port 8000. `POST /predict` returns `predicted_fare` plus `shap_explanation`. Model artifacts live in `Cab Services ML/models/`.
- `docs/` README screenshots and demo video.

## Commands
- Backend tests: `cd backend && ./mvnw test`. They use H2 via `src/test/resources/application.properties`, so they need no DB or secrets.
- Backend run: copy `application.properties.example` to `application.properties` (gitignored, holds real DB credentials and the JWT secret), then `./mvnw spring-boot:run`.
- Client: `cd client && npx tsc --noEmit && npm run lint && npm run build`. Lint must stay at 0 errors; CI runs it.
- ML: `cd ml-service && pip install -r requirements.txt && python app.py`.
- CI: `.github/workflows/maven.yml` runs backend `./mvnw verify` on JDK 21, plus client tsc, lint and build.

## Rules that matter
- **Never commit `backend/src/main/resources/application.properties`.** It contains live credentials. Only the `.example` file is tracked.
- Security rules live in `config/AppConfig.java`. First match wins and paths are case-sensitive, so put narrow admin rules before broad `/rides/**` and `/wallet/**` rules. When you change them, update `SecurityRulesTest`.
- Public sign-up (`POST /users`) must never trust a client-supplied role. Only an authenticated admin may create an admin.
- Ownership checks: bookings use `assertOwnerOrAdmin` in `RideManagementServiceImpl`; `GET /wallet/getWallet/{id}` checks the caller owns that wallet.
- The server decides money. The booking `bill` is computed server-side by `FarePricingService` (ML model, falling back to per-km rate) and never taken from the client. The client tier map `ML_VEHICLE_TYPE` in `client/src/services/FareService.ts` must match the map in `FarePricingService`.
- The JWT filter must not throw: invalid tokens continue unauthenticated.
- Client auth guards must wait for `useAuthHydrated()` (in `store/useAuthStore.ts`) before redirecting. Otherwise refreshing a protected page logs the user out.
- Brand: the logo is `client/src/components/brand/Logo.tsx`. Its route geometry is duplicated in `client/src/app/icon.svg`, so keep the two in sync. README lockups are in `docs/brand/`.
- Motion: CSS keyframes in `tailwind.config.ts` handle above-the-fold entrances (they run before hydration); `components/motion/Reveal.tsx` handles scroll reveals. `app/template.tsx` may only animate opacity, because a transform would break the fixed Navbar. Everything must respect reduced motion (the `globals.css` media query plus `MotionConfig`).
- In JSX text, write apostrophes as `’` rather than `&apos;`. With the entity, the space after a preceding `{expr}` disappeared from the rendered text.
- Money uses `Float`, which is legacy. Don't widen its use; prefer `BigDecimal` for anything new.

## Working style
- Keep diffs minimal and don't reformat unrelated code.
- Run the relevant tests, lint or build before calling work done. Add a test for any bug fixed in the backend.
- Commit only when asked. Branch from `main` first.
