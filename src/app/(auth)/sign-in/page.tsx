"use client";

import { authClient, signUp, signIn } from "@/lib/auth-client";
import { useEffect, useMemo, useState } from "react";

function getOrgSlugFromHost() {
    if (typeof window === "undefined") return null;
    const host = window.location.hostname.split(":")[0];
    const parts = host.split(".");
    if (parts.length <= 1) return null;
    const sub = parts[0];
    return sub === "app" ? null : sub;
}

export default function Login() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [orgSlug, setOrgSlug] = useState<string | null>(null);

    useEffect(() => {
        setOrgSlug(getOrgSlugFromHost());
    }, []);

    const session = authClient.useSession();

    const isOrgContext = useMemo(() => Boolean(orgSlug), [orgSlug]);

    return (
        <div className="flex flex-col gap-4 p-4">
            {JSON.stringify({ session, orgSlug })}
            <h1 className="font-bold text-2xl">
                {isOrgContext ? "Sign in with your organization" : "Sign Up"}
            </h1>
            {JSON.stringify(orgSlug)}
            {isOrgContext ? (
                <button
                    className="bg-white text-black"
                    onClick={async () => {
                        await (signIn as any).oauth2({ providerId: orgSlug!, scopes: ["openid"] })
                    }}
                >
                    <p>Continue with SSO</p>
                </button>
            ) : (
                <>
                    <div>
                        <p>Name</p>
                        <input
                            type="text"
                            value={name}
                            className="border"
                            onChange={(e) => setName(e.target.value)}
                        />
                    </div>
                    <div>
                        <p>Email</p>
                        <input
                            type="text"
                            value={email}
                            className="border"
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </div>
                    <div>
                        <p>Password</p>
                        <input
                            type="password"
                            value={password}
                            className="border"
                            onChange={(e) => setPassword(e.target.value)}
                        />
                    </div>
                    <button
                        className="bg-white text-black"
                        onClick={async () => {
                            const { error } = await signUp.email({
                                email,
                                name,
                                password,
                            });
                        }}
                    >
                        <p>Sign Up</p>
                    </button>
                    <button
                        className="border-white text-whtie"
                        onClick={async () => {
                            const { error } = await authClient.signOut();
                        }}
                    >
                        <p>Logout</p>
                    </button>
                    <button
                        className="bg-white text-black"
                        onClick={async () => {
                            const { error } = await signIn.email({
                                email,
                                password,
                            });
                        }}
                    >
                        <p>Sign In</p>
                    </button>
                </>
            )}
        </div>
    );
}
