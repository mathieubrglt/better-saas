import { createAuthClient } from "better-auth/react"
import { genericOAuthClient } from "better-auth/client/plugins"
export const authClient = createAuthClient({
    // baseURL: "http://*.localhost:3000",//process.env.NEXT_PUBLIC_URL!,
    trustedOrigins: ["http://localhost:3000", "http://*.localhost:3000"],
    plugins: [
      genericOAuthClient()
    ]
})

export const { signIn, signUp, useSession } = authClient



