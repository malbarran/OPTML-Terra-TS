import { useState } from "react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  "https://optml-mvp.onrender.com"; // <- put your real Render backend URL here

export default function HomePage() {
  const [userId, setUserId] = useState("");
  const [connectUrl, setConnectUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSaveUser = () => {
    if (!userId.trim()) {
      alert("Enter a user ID first (e.g. mitz-001)");
      return;
    }
    localStorage.setItem("optml-user-id", userId.trim());
    alert(`Saved user ID: ${userId.trim()}`);
  };

  const handleGetConnectLink = async () => {
    if (!userId.trim()) {
      alert("Enter a user ID first (e.g. mitz-001)");
      return;
    }

    setLoading(true);
    setError(null);
    setConnectUrl(null);

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/auth/connect-link?userId=${encodeURIComponent(
          userId.trim()
        )}`
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Failed to get Terra connect link");
      }

      if (!data.connectUrl) {
        throw new Error("No connectUrl returned from backend");
      }

      setConnectUrl(data.connectUrl);
    } catch (err: any) {
      console.error("Error getting Terra connect link:", err);
      setError(err.message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenWidget = () => {
    if (!connectUrl) return;
    window.open(connectUrl, "_blank", "noopener,noreferrer");
  };

  const handleGoToDashboard = () => {
    if (!userId.trim()) {
      alert("Enter a user ID first (e.g. mitz-001)");
      return;
    }
    window.location.href = `/dashboard?userId=${encodeURIComponent(
      userId.trim()
    )}`;
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
        alignItems: "center",
        justifyContent: "center",
        padding: "2rem",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h1>OPTML Terra MVP</h1>
      <p>Connect your wearable and view your data.</p>

      <input
        type="text"
        placeholder="User ID (e.g. mitz-001)"
        value={userId}
        onChange={(e) => setUserId(e.target.value)}
        style={{ padding: "0.5rem", width: "260px" }}
      />

      <button onClick={handleSaveUser}>Save user ID</button>

      <button onClick={handleGetConnectLink} disabled={loading}>
        {loading ? "Getting Terra link..." : "Get Terra connect link"}
      </button>

      {error && (
        <p style={{ color: "red", maxWidth: "320px", textAlign: "center" }}>
          {error}
        </p>
      )}

      {connectUrl && (
        <button onClick={handleOpenWidget}>Open Terra Connect widget</button>
      )}

      <button onClick={handleGoToDashboard}>Go to dashboard</button>
    </main>
  );
}
