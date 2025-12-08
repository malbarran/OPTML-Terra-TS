import { useEffect, useState } from 'react';

const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:4000';

export default function Dashboard() {
  const [userId, setUserId] = useState('');
  const [readings, setReadings] = useState([]);
  const [status, setStatus] = useState('');

  useEffect(() => {
    const saved = window.localStorage.getItem('optml_user_id');
    if (saved) {
      setUserId(saved);
      fetchReadings(saved);
    } else {
      setStatus('No user ID saved. Go back and set one.');
    }
  }, []);

  const fetchReadings = async (uid) => {
    try {
      setStatus('Loading readings...');
      const res = await fetch(
        `${API_BASE}/api/readings/${encodeURIComponent(uid)}?limit=20`
      );
      const data = await res.json();
      setReadings(data.readings || []);
      setStatus(
        data.readings?.length
          ? `Loaded ${data.readings.length} readings.`
          : 'No readings yet. Connect your wearable and wait for data.'
      );
    } catch (err) {
      console.error(err);
      setStatus('Error loading readings.');
    }
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        padding: 24
      }}
    >
      <header
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 24
        }}
      >
        <div>
          <h1>OPTML Dashboard</h1>
          <p style={{ color: '#666' }}>User: {userId || 'not set'}</p>
        </div>
        <button
          style={{
            padding: '8px 14px',
            borderRadius: 999,
            border: 'none',
            cursor: 'pointer'
          }}
          onClick={() => userId && fetchReadings(userId)}
        >
          Refresh
        </button>
      </header>

      {status && <p style={{ marginBottom: 12 }}>{status}</p>}

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
          gap: 16
        }}
      >
        {readings[0] && (
          <>
            <MetricCard
              label="HRV"
              value={readings[0].metrics?.hrv}
              suffix="ms"
            />
            <MetricCard
              label="Resting HR"
              value={readings[0].metrics?.resting_hr}
              suffix="bpm"
            />
            <MetricCard label="Steps" value={readings[0].metrics?.steps} />
            <MetricCard
              label="Calories"
              value={readings[0].metrics?.calories}
              suffix="kcal"
            />
            <MetricCard
              label="Sleep score"
              value={readings[0].metrics?.sleep_score}
            />
          </>
        )}
      </section>

      <section style={{ marginTop: 32 }}>
        <h2>Recent readings</h2>
        <ul>
          {readings.map((r, i) => (
            <li key={i} style={{ marginBottom: 8, fontSize: 14 }}>
              <strong>{new Date(r.timestamp).toLocaleString()}</strong> —{' '}
              {r.source} — HRV: {r.metrics?.hrv ?? '–'} ms, Resting HR:{' '}
              {r.metrics?.resting_hr ?? '–'} bpm, Steps:{' '}
              {r.metrics?.steps ?? '–'}
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}

function MetricCard({ label, value, suffix }) {
  return (
    <div
      style={{
        padding: 16,
        borderRadius: 16,
        boxShadow: '0 6px 20px rgba(0,0,0,0.06)'
      }}
    >
      <div style={{ fontSize: 14, color: '#666' }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 600, marginTop: 4 }}>
        {value ?? '–'} {suffix || ''}
      </div>
    </div>
  );
}
