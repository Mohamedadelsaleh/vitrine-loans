import { NextResponse } from "next/server";
import { deskStatus } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const counts = await deskStatus();
    return NextResponse.json({
      ok: true,
      service: "vitrine",
      at: new Date().toISOString(),
      counts,
    });
  } catch (error) {
    return NextResponse.json(
      { ok: false, service: "vitrine", error: error instanceof Error ? error.message : "unknown" },
      { status: 500 }
    );
  }
}
