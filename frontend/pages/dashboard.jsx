import { useRouter } from "next/router";
import { useState, useEffect } from "react";

const API_BASE_URL = "https://optml-mvp.onrender.com"; // same as index.jsx

function buildDayRows(readings) {
  const dayMap = new Map();
  const today = new Date();

  readings.forEach((reading) => {
    if (!reading || !reading.raw) return;
    const raw = reading.raw;
    const dataArr = Array.isArray(raw.data) ? raw.data : [];

    dataArr.forEach((d) => {
      const metadata = d.metadata || {};
      const dateStr = metadata.start_time || reading.timestamp;
      const date = new Date(dateStr);
      if (isNaN(date)) return;
      // Skip future days
      if (date > today) return;

      const distance = d.distance_data || {};
      const calories = d.calories_data || {};

      const key = date.toISOString().slice(0, 10); // yyyy-mm-dd

      // Last write wins if duplicate date; you could also merge
      dayMap.set(key, {
        date,
        source: reading.source || (raw.user && raw.user.provider) || "unknown",
        steps: distance.steps,
        bmrCalories: calories.BMR_calories,
        totalCalories: calories.total_burned_calories,
      });
    });
  });

  const rows = Array.from(dayMap.values());
  rows.sort((a, b) => b.date - a.date); // newest first
  return rows;
}

export default function DashboardPage() {
  const router = useRouter();
  const [userId, setUserId] = useState("");
  const [dayRows, setDayRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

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

        const readings = Array.isArray(data.readings) ? data.readings : [];
        setDayRows(buildDayRows(readings));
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
              <p>Steps: {row.steps != null ? row.steps : "N/A"}</p>
              <p>
                BMR calories:{" "}
                {row.bmrCalories != null
                  ? row.bmrCalories.toFixed(1)
                  : "N/A"}
              </p>
              <p>
                Total burned calories:{" "}
                {row.totalCalories != null
                  ? row.totalCalories.toFixed(1)
                  : "N/A"}
              </p>
            </div>
          ))}
        </section>
      )}
    </main>
  );
}
