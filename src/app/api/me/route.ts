import { requireIdentity } from "../../../../cursor/identity";
import { json } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireIdentity(request);
  if (identity instanceof Response) return identity;

  return json({
    name: identity.name || "صالونك",
    simulated: identity.simulated,
  });
}
