export interface StationItem {
  canonical_name: string;
  station_code: string;
  line: string;
  platforms: number;
  tracks: number;
  daily_passengers_est: number;
  is_interchange: number;
  interchange_lines: string;
}

export interface CoachPrediction {
  id: string;
  type: string;
  pct: number;
  level: "low" | "moderate" | "high";
  seat: "High" | "Medium" | "Low";
  seat_probability: number;
  trend: string;
  is_fob_aligned: boolean;
  source: "ml_predicted" | "ml_plus_crowdsourced";
}

export interface RecommendedTrainOption {
  train_no: string;
  train_code: string;
  corridor: string;
  direction: string;
  departure_time: string;
  arrival_time: string;
  wait_min: number;
  duration_min: number;
  delay_min: number;
  stops_count: number;
  is_ac: boolean;
  headway_min: number;
  best_coach: CoachPrediction;
  avg_general_crowd_pct: number;
  coaches: CoachPrediction[];
  score: number;
  why_this_train?: string;
}

export interface RecommendResponse {
  origin: string;
  dest: string;
  reference_time_ist: string;
  commuter_category: string;
  recommended_journey: RecommendedTrainOption & { why_this_train: string };
  alternatives: RecommendedTrainOption[];
}

export const FASTAPI_BASE_URL =
  process.env.FASTAPI_URL ?? "http://127.0.0.1:8000";

export async function proxyToFastAPI(
  path: string,
  init?: RequestInit
): Promise<Response> {
  try {
    const res = await fetch(`${FASTAPI_BASE_URL}${path}`, {
      ...init,
      cache: "no-store",
    });
    const text = await res.text();
    return new Response(text, {
      status: res.status,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return Response.json(
      {
        detail: `FastAPI ML service unreachable at ${FASTAPI_BASE_URL}. Start it with: cd ml-backend && uvicorn app:app --port 8000`,
      },
      { status: 503 }
    );
  }
}
