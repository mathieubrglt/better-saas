import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/node-postgres";
import { user, session, account, verification } from "../../auth-schema";
import { oidcProvider } from "better-auth/plugins";

const db = drizzle(process.env.DATABASE_URL!);

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg",
        schema: { user, session, account, verification },

    }),
    emailAndPassword: {
    	enabled: true,
  },
  plugins: [oidcProvider({
    loginPage: "/sign-in", // path to the login page
    // ...other options
})]
});