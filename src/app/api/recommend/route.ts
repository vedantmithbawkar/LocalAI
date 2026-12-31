import type { NextRequest } from "next/server";
import { proxyToFastAPI } from "@/lib/mlApi";

export async function GET(request: NextRequest) {
  const qs = request.nextUrl.searchParams.toString();
  const suffix = qs ? `?${qs}` : "";
  return proxyToFastAPI(`/api/recommend${suffix}`);
}

export async function POST(request: NextRequest) {
  const body = await request.text();
  return proxyToFastAPI("/api/recommend", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}
