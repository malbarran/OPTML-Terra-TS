import { useState, useEffect } from 'react';

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

export default function Home() {
  const [userId, setUserId] = useState('');
  const [connectUrl, setConnectUrl] = useState(null);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const saved = window.localStorage.getItem('optml_user_id');
    if (saved) setUserId(saved);
  }, []);

  const handleSaveUser = () => {
    if (!userId) return;
    window.localStorage.setItem('optml_user_id', userId);
    setStatus('User ID saved. You can connect your wearable now.');
  };

  const handleGetConnectLink = async () => {
    if (!userId) {
      setStatus('Enter a user ID first');
      return;
    }

    try {
      setStatus('Requesting Terra connect link...');
      const res = await fetch(
        `${API_BASE}/api/auth/connect-link?userId=${encodeURIComponent(
          userId
        )}`
      );
      const data = await res.json();
      if (data.connectUrl) {
        setConnectUrl(data.connectUrl);
        setStatus('Connect link ready. Open it to link your device.');
      } else {
        setStatus('Failed to get connect link.');
      }
    } catch (err) {
      console.error(err);
      setStatus('Error getting connect link.');
    }
  };

  const goToDashboard = () => {
    window.location.href = '/dashboard';
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}
    >
      <div
        style={{
          maxWidth: 480,
          width: '100%',
          padding: 24,
          borderRadius: 16,
          boxShadow: '0 10px 30px rgba(0,0,0,0.08)'
        }}
      >
        <h1>OPTML Health Dashboard MVP</h1>
        <p style={{ color: '#555' }}>
          Step 1: choose a <strong>user ID</strong>. Step 2: connect your
          wearable. Step 3: view your <strong>dashboard</strong>.
        </p>

        <label style={{ display: 'block', marginTop: 16 }}>
          <span>User ID</span>
          <input
            style={{
              display: 'block',
              width: '100%',
              padding: '8px 10px',
              marginTop: 4,
              borderRadius: 8,
              border: '1px solid #ccc'
            }}
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="e.g. mitz-001"
          />
        </label>

        <button
          style={{
            marginTop: 12,
            padding: '8px 14px',
            borderRadius: 999,
            border: 'none',
            cursor: 'pointer'
          }}
          onClick={handleSaveUser}
        >
          Save user
        </button>

        <hr style={{ margin: '20px 0' }} />

        <button
          style={{
            padding: '10px 16px',
            borderRadius: 999,
            border: 'none',
            cursor: 'pointer'
          }}
          onClick={handleGetConnectLink}
        >
          Get Terra connect link
        </button>

        {connectUrl && (
          <div style={{ marginTop: 12 }}>
            <p>Connect your wearable:</p>
            <a href={connectUrl} target="_blank" rel="noreferrer">
              Open Terra Connect
            </a>
          </div>
        )}

        <hr style={{ margin: '20px 0' }} />

        <button
          style={{
            padding: '10px 16px',
            borderRadius: 999,
            border: 'none',
            cursor: 'pointer'
          }}
          onClick={goToDashboard}
        >
          Go to dashboard
        </button>

        {status && (
          <p style={{ marginTop: 12, fontSize: 14, color: '#555' }}>{status}</p>
        )}
      </div>
    </main>
  );
}
