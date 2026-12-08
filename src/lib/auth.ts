import { NextResponse } from "next/server";
import { requireIdentity } from "../../cursor/identity";

const privateHeaders = { "cache-control": "private, no-store" };

export function json(data: unknown, init?: { status?: number }) {
  return NextResponse.json(data, {
    status: init?.status ?? 200,
    headers: privateHeaders,
  });
}

export async function requireShop(
  request: Request,
  mutate = false,
): Promise<{ shopId: string } | Response> {
  if (mutate) {
    const csrf = rejectCrossSite(request);
    if (csrf) return csrf;
  }

  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  return { shopId: `${identity.stage}:${identity.sub}` };
}

function rejectCrossSite(request: Request): Response | null {
  const site = request.headers.get("sec-fetch-site");
  if (site === "same-origin" || site === "none") return null;
  if (!site) {
    const origin = request.headers.get("origin");
    if (!origin || origin === "null") {
      return json({ error: "الطلب ده مش مسموح" }, { status: 403 });
    }
    return null;
  }
  return json({ error: "الطلب ده مش مسموح" }, { status: 403 });
}
