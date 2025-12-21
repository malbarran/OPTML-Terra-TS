import { useState, useEffect } from "react";
import { ConnectResponse, APIError } from "../types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "https://optml-mvp.onrender.com";

export default function HomePage(): JSX.Element {
  const [userId, setUserId] = useState<string>("");
  const [connectUrl, setConnectUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Optional: load saved user ID from localStorage
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("optml-user-id");
      if (saved) setUserId(saved);
    }
  }, []);

  const handleSaveUser = (): void => {
    const trimmed = userId.trim();
    if (!trimmed) {
      alert("Enter a user ID first (e.g. mitz-001)");
      return;
    }
    localStorage.setItem("optml-user-id", trimmed);
    alert(`Saved user ID: ${trimmed}`);
  };

  const handleGetConnectLink = async (): Promise<void> => {
    const trimmed = userId.trim();
    if (!trimmed) {
      alert("Enter a user ID first (e.g. mitz-001)");
      return;
    }

    setLoading(true);
    setError(null);
    setConnectUrl(null);

    try {
      const res = await fetch(
        `${API_BASE_URL}/api/auth/connect-link?userId=${encodeURIComponent(
          trimmed
        )}`
      );

      const data: ConnectResponse | APIError = await res.json();

      if (!res.ok) {
        throw new Error((data as APIError).error || "Failed to get Terra connect link");
      }

      const connectData = data as ConnectResponse;
      if (!connectData.connectUrl) {
        throw new Error("No connectUrl returned from backend");
      }

      setConnectUrl(connectData.connectUrl);
    } catch (err) {
      console.error("Error getting Terra connect link:", err);
      setError((err as Error).message || "Unknown error");
    } finally {
      setLoading(false);
    }
  };

  const handleOpenWidget = (): void => {
    if (!connectUrl) return;
    window.open(connectUrl, "_blank", "noopener,noreferrer");
  };

  const handleGoToDashboard = (): void => {
    const trimmed = userId.trim();
    if (!trimmed) {
      alert("Enter a user ID first (e.g. mitz-001)");
      return;
    }
    window.location.href = `/dashboard?userId=${encodeURIComponent(trimmed)}`;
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

