import type { NextRequest } from "next/server";
import { proxyToFastAPI } from "@/lib/mlApi";

export async function GET(request: NextRequest) {
  const qs = request.nextUrl.searchParams.toString();
  const suffix = qs ? `?${qs}` : "";
  return proxyToFastAPI(`/api/trains${suffix}`);
}
