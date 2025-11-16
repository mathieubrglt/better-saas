import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/node-postgres";
import { user, session, account, verification, oidcProviders } from "../../auth-schema";
import { oidcProvider, genericOAuth } from "better-auth/plugins";

const db = drizzle(process.env.DATABASE_URL!);

// Load tenant OIDC providers once at startup (restart dev after registering new providers)
const __oidcRows = await (db as any).select().from(oidcProviders as any);
const __genericOAuthConfigs = __oidcRows.map((row: any) => ({
  providerId: row.orgId,
  clientId: row.clientId,
  clientSecret: row.clientSecret,
  discoveryUrl: row.discoveryUrl,
}));

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg",
        schema: { user, session, account, verification },

    }),
    emailAndPassword: {
    	enabled: true,
  },
  plugins: [
    oidcProvider({
    loginPage: "/sign-in",
  }),
    genericOAuth({
      config: __genericOAuthConfigs,
    }),
  ]
});