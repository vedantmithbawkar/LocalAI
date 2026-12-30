import type { NextRequest } from "next/server";
import { proxyToFastAPI } from "@/lib/mlApi";

export async function POST(request: NextRequest) {
  const body = await request.text();
  return proxyToFastAPI("/api/crowd-report", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}
