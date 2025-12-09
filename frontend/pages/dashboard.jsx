import { useRouter } from "next/router";
import { useState, useEffect } from "react";

const API_BASE_URL = "https://optml-mvp.onrender.com"; // same as index.jsx backend URL

function extractMetrics(reading) {
  if (!reading || !reading.raw) return {};

  const raw = reading.raw;
  const dataArr = Array.isArray(raw.data) ? raw.data : [];
  const first = dataArr[0] || {};
  const metadata = first.metadata || {};
  const distance = first.distance_data || {};
  const calories = first.calories_data || {};

  return {
    date: metadata.start_time || reading.timestamp,
    steps: distance.steps,
    bmrCalories: calories.BMR_calories,
    totalCalories: calories.total_burned_calories,
  };
}

export default function DashboardPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Get userId from query or localStorage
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

  // Fetch readings when we have a userId
  useEffect(() => {
    if (!userId) return;

    async function fetchReadings() {
      setLoading(true);
      setError(null);

      try {
        const res = await fetch(
          `${API_BASE_URL}/api/readings/${encodeURIComponent(
            userId
          )}?limit=20`
        );
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to fetch readings");
        }

        setReadings(Array.isArray(data.readings) ? data.readings : []);
      } catch (err) {
        console.error("Error fetching readings:", err);
        setError(err.message || "Unknown error");
      } finally {
        setLoading(false);
      }
    }

    fetchReadings();
  }, [userId]);

  const handleBack = () => {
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

      {!loading && !error && readings.length === 0 && (
        <p>No readings found yet. Make sure the device has synced via Terra.</p>
      )}

      {!loading && !error && readings.length > 0 && (
        <section
          style={{
            marginTop: "1.5rem",
            display: "grid",
            gap: "1rem",
            maxWidth: "640px",
          }}
        >
          {readings.map((reading, index) => {
            const m = extractMetrics(reading);
            return (
              <div
                key={index}
                style={{
                  border: "1px solid #ddd",
                  borderRadius: "0.75rem",
                  padding: "1rem",
                }}
              >
                <p style={{ fontSize: "0.85rem", opacity: 0.7 }}>
                  Source: {reading.source || "unknown"}
                </p>
                <p style={{ fontWeight: "bold" }}>
                  Date: {m.date ? new Date(m.date).toLocaleString() : "N/A"}
                </p>
                <p>Steps: {m.steps != null ? m.steps : "N/A"}</p>
                <p>
                  BMR calories:{" "}
                  {m.bmrCalories != null ? m.bmrCalories.toFixed(1) : "N/A"}
                </p>
                <p>
                  Total burned calories:{" "}
                  {m.totalCalories != null
                    ? m.totalCalories.toFixed(1)
                    : "N/A"}
                </p>
              </div>
            );
          })}
        </section>
      )}
    </main>
  );
}
