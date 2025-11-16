import { NextRequest, NextResponse } from "next/server";
import { drizzle } from "drizzle-orm/node-postgres";
import { oidcProviders } from "../../../../../auth-schema";

const db: any = drizzle(process.env.DATABASE_URL!);

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { orgSlug, issuer, clientId, clientSecret, discoveryUrl } = body ?? {};

  if (!orgSlug || !issuer || !clientId || !clientSecret || !discoveryUrl) {
    return NextResponse.json(
      { error: "Missing required fields" },
      { status: 400 },
    );
  }

  await db.insert(oidcProviders).values({
    orgId: orgSlug,
    issuer,
    clientId,
    clientSecret,
    discoveryUrl,
  });

  // BetterAuth dynamic registration hook can be wired here when available.

  return NextResponse.json({ ok: true });
}



