import { useRouter } from "next/router";
import { useState, useEffect } from "react";
import { Reading, ReadingsResponse, APIError, DayRow } from "../types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://optml-mvp.onrender.com";

function buildDayRows(readings: Reading[]): DayRow[] {
  const dayMap = new Map<string, DayRow>();
  const today = new Date();

  readings.forEach((reading) => {
    if (!reading || !reading.metrics) return;
    
    const dateStr = reading.date || reading.timestamp;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return;
    // Skip future days
    if (date > today) return;

    const key = date.toISOString().slice(0, 10); // yyyy-mm-dd
    
    // Merge metrics if we already have data for this day
    const existing: DayRow = dayMap.get(key) || {
      date,
      source: reading.source || "unknown",
      steps: null,
      calories: null,
      distance: null,
      bmrCalories: null,
      restingHr: null,
      hrv: null,
      sleepHours: null,
      readinessScore: null,
    };

    // Update with new data
    const metrics = reading.metrics;
    if (metrics.activity) {
      existing.steps = metrics.activity.steps || existing.steps;
      existing.calories = metrics.activity.calories || existing.calories;
      existing.distance = metrics.activity.distance || existing.distance;
    }
    if (metrics.heart) {
      existing.restingHr = metrics.heart.resting_hr || existing.restingHr;
      existing.hrv = metrics.heart.hrv_rmssd || existing.hrv;
    }
    if (metrics.sleep) {
      existing.sleepHours = metrics.sleep.total_sleep || existing.sleepHours;
    }
    if (metrics.body) {
      existing.bmrCalories = metrics.body.bmr || existing.bmrCalories;
    }
    if (metrics.readiness) {
      existing.readinessScore = metrics.readiness.readiness_score || existing.readinessScore;
    }

    dayMap.set(key, existing);
  });

  const rows = Array.from(dayMap.values());
  rows.sort((a, b) => b.date.getTime() - a.date.getTime()); // newest first
  return rows;
}

export default function DashboardPage(): JSX.Element {
  const router = useRouter();
  const [userId, setUserId] = useState<string>("");
  const [dayRows, setDayRows] = useState<DayRow[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Resolve userId
  useEffect(() => {
    if (!router.isReady) return;

    let idFromQuery = router.query.userId;
    let id = "";

    if (typeof idFromQuery === "string") {
      id = idFromQuery;
    } else if (Array.isArray(idFromQuery) && idFromQuery.length > 0) {
      id = idFromQuery[0];
    }

    if (!id && typeof window !== "undefined") {
      const saved = localStorage.getItem("optml-user-id");
      if (saved) id = saved;
    }

    if (!id) {
      setError("No userId provided. Go back and enter a user ID first.");
      setLoading(false);
      return;
    }

    setUserId(id);
  }, [router.isReady, router.query.userId]);

  // Fetch readings
  useEffect(() => {
    if (!userId) return;

    async function fetchReadings(): Promise<void> {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `${API_BASE_URL}/api/readings/${encodeURIComponent(
            userId
          )}?limit=20`
        );
        const data: ReadingsResponse | APIError = await res.json();

        if (!res.ok) {
          throw new Error((data as APIError).error || "Failed to fetch readings");
        }

        const readingsData = data as ReadingsResponse;
        const readings = Array.isArray(readingsData.readings) ? readingsData.readings : [];
        setDayRows(buildDayRows(readings));
      } catch (err) {
        console.error("Error fetching readings:", err);
        setError((err as Error).message || "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchReadings();
  }, [userId]);

  const handleBack = (): void => {
    router.push("/");
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        padding: "2rem",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <button onClick={handleBack} style={{ marginBottom: "1rem" }}>
        ← Back
      </button>

      <h1>OPTML Dashboard</h1>
      <p>User: {userId || "Unknown"}</p>

      {loading && <p>Loading readings...</p>}

      {error && (
        <p style={{ color: "red", maxWidth: "420px" }}>
          Dashboard error: {error}
        </p>
      )}

      {!loading && !error && dayRows.length === 0 && (
        <p>No daily data yet. Make sure the device has synced via Terra.</p>
      )}

      {!loading && !error && dayRows.length > 0 && (
        <section
          style={{
            marginTop: "1.5rem",
            display: "grid",
            gap: "1rem",
            maxWidth: "640px",
          }}
        >
          {dayRows.map((row, index) => (
            <div
              key={index}
              style={{
                border: "1px solid #ddd",
                borderRadius: "0.75rem",
                padding: "1rem",
              }}
            >
              <p style={{ fontSize: "0.85rem", opacity: 0.7 }}>
                Source: {row.source}
              </p>
              <p style={{ fontWeight: "bold" }}>
                Date: {row.date.toLocaleDateString()}
              </p>
              
              {/* Activity Metrics */}
              <div style={{ marginTop: "0.5rem" }}>
                <strong>Activity:</strong>
                <p>Steps: {row.steps != null ? row.steps.toLocaleString() : "N/A"}</p>
                <p>Distance: {row.distance != null ? `${(row.distance / 1000).toFixed(1)} km` : "N/A"}</p>
                <p>Calories: {row.calories != null ? row.calories.toLocaleString() : "N/A"}</p>
              </div>

              {/* Heart Metrics */}
              {(row.restingHr || row.hrv) && (
                <div style={{ marginTop: "0.5rem" }}>
                  <strong>Heart:</strong>
                  {row.restingHr && <p>Resting HR: {row.restingHr} bpm</p>}
                  {row.hrv && <p>HRV (RMSSD): {row.hrv} ms</p>}
                </div>
              )}

              {/* Sleep Metrics */}
              {row.sleepHours && (
                <div style={{ marginTop: "0.5rem" }}>
                  <strong>Sleep:</strong>
                  <p>Sleep Duration: {row.sleepHours} hours</p>
                </div>
              )}

              {/* Readiness/Recovery */}
              {row.readinessScore && (
                <div style={{ marginTop: "0.5rem" }}>
                  <strong>Readiness:</strong>
                  <p>Score: {row.readinessScore}/100</p>
                </div>
              )}

              {/* BMR */}
              {row.bmrCalories && (
                <div style={{ marginTop: "0.5rem" }}>
                  <strong>BMR:</strong>
                  <p>BMR Calories: {row.bmrCalories.toLocaleString()}</p>
                </div>
              )}
            </div>
          ))}
        </section>
      )}
    </main>
  );

}

