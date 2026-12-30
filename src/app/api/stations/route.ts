import { proxyToFastAPI } from "@/lib/mlApi";

export async function GET() {
  return proxyToFastAPI("/api/stations");
}
