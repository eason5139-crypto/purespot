import { NextResponse } from "next/server";
import { z } from "zod";
import { requireUser } from "@/server/auth";
import { apiError, readBody, verifyOrigin } from "@/server/http";
import { companionSnapshot, changeCompanion } from "@/server/companionService";
import { rateLimit } from "@/server/rateLimit";
export const runtime = "nodejs";
export async function GET() {
  try {
    return NextResponse.json(await companionSnapshot(await requireUser()), {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (e) {
    return apiError(e);
  }
}
const schema = z
  .object({
    action: z.enum(["equip", "purchase"]),
    itemId: z.string().min(1).max(50),
    requestId: z.uuid(),
  })
  .strict();
export async function POST(request: Request) {
  try {
    verifyOrigin(request);
    const user = await requireUser();
    await rateLimit("companion:" + user, 60, 60);
    return NextResponse.json(
      await changeCompanion(user, await readBody(request, schema)),
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch (e) {
    return apiError(e);
  }
}
