## Better SaaS — Multi-tenant Auth (Single BetterAuth, Subdomain OIDC)

Single Next.js app and one BetterAuth instance that authenticates users per organization based on subdomain. Example: `acme.localhost:3000` triggers OIDC SSO for org “acme”, while `app.localhost:3000` uses the main app login.

### Goals
- **Single BetterAuth instance** for all domains.
- **Org detection via subdomain** (`app.` = no-org; any other subdomain = org slug).
- **Unified session + tables** (user, session, account, tokens).
- **One callback route** (`/api/auth/[...all]`).
- **Org OIDC providers** stored in DB (`oidc_providers`) and loaded at server startup.

---

## Quick Start

### 1) Prereqs
- Node 18+, pnpm

```.env
NODE_ENV=development
NEXT_PUBLIC_URL=http://localhost:3000
BETTER_AUTH_SECRET=random_32
DATABASE_URL=
```

### 2) Install + DB
```bash
pnpm i
pnpm drizzle-kit generate
pnpm drizzle-kit push
```

### 3) Run
```bash
pnpm dev
```

Local subdomains like `acme.localhost` resolve to `127.0.0.1` automatically (no hosts file).

---

## Local OIDC (recommended: Keycloak)

### Run Keycloak
```bash
docker run -p 127.0.0.1:8080:8080 \
  -e KC_BOOTSTRAP_ADMIN_USERNAME=admin \
  -e KC_BOOTSTRAP_ADMIN_PASSWORD=admin \
  keycloak/keycloak:26.4.5 start-dev
```

Open http://localhost:8080 → login `admin/admin`.

### Configure realm + client
1. Create realm: `acme`
2. Create OIDC client:
   - Client ID: `better-saas-acme`
   - Client authentication: ON
   - Standard flow: ON
   - Valid redirect URIs: `http://acme.localhost:3000/*`
   - Web origins: `http://acme.localhost:3000`
   - Copy Client Secret

### Register org OIDC in the app
```bash
curl -X POST http://app.localhost:3000/api/oidc/register \
  -H 'content-type: application/json' \
  -d '{
    "orgSlug": "acme",
    "issuer": "http://localhost:8080/realms/acme",
    "clientId": "better-saas-acme",
    "clientSecret": "SECRET_FROM_REALM",
    "discoveryUrl": "http://localhost:8080/realms/acme/.well-known/openid-configuration"
  }'
```

Restart the dev server after registering providers (providers are loaded at startup).

---

## How To Test

### Org SSO (subdomain)
1. Open `http://acme.localhost:3000/(auth)/sign-in`
2. Click “Continue with SSO”
3. If the IdP shows a redirect URI error, copy the exact URI and add it to the client’s allowed redirects. Retry.

Scopes:
- The UI requests `["openid"]` by default. To receive profile/email claims, enable and add `email`/`profile` in your IdP, then use `["openid","email","profile"]`.

### Main app login (no-org)
Open `http://app.localhost:3000/(auth)/sign-in` and use email/password.

### Confirm session
From org domain (same-origin), `GET /api/auth/get-session` should return the session. From `localhost:3000` it should return null when the org session is on `acme.localhost:3000`.

---

## Troubleshooting
- 404 on sign-in: ensure the client invokes `signIn.oauth2` (path is `/api/auth/sign-in/oauth2`), confirm provider row exists for the org, and restart dev.
- Invalid scope: keep scopes minimal (e.g., `openid`) or enable `email`/`profile` in the IdP.
- Redirect URI mismatch: add the exact URI shown by the IdP to allowed redirect URIs for the client.
- CORS: ensure the client has no hardcoded `baseURL` so calls are same-origin on the subdomain.

