import { NextRequest } from "next/server";
import { saveSimulation, deleteSimulation } from "@/lib/db";
import { requireAdmin, respond, readJson } from "@/lib/http";
import { ContentError } from "@/lib/content";
export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export function POST(request: NextRequest) {
  return respond(async () => {
    await requireAdmin(request);
    return saveSimulation(await readJson(request));
  });
}
export function DELETE(request: NextRequest) {
  return respond(async () => {
    await requireAdmin(request);
    const value = await readJson(request);
    if (typeof value.id !== "string" || !Number.isInteger(value.revision))
      throw new ContentError("삭제할 시뮬레이션을 확인하세요.");
    return deleteSimulation(value.id, value.revision);
  });
}
