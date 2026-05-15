'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import '../home/page.css';

const API_BASE = 'http://localhost:8000';

export default function History() {
  const router = useRouter();
  const [historyData, setHistoryData] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/');
      return;
    }

    fetch(`${API_BASE}/calculation/history`, {
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include',
    })
      .then(r => r.ok ? r.json() : [])
      .then(data => {
        // Format data for the chart (reverse so oldest is first left-to-right)
        const formattedChartData = data.reverse().map((calc: any) => ({
          date: new Date(calc.date).toLocaleDateString(),
          Total_CO2: calc.totalCO2,
        }));
        setHistoryData(formattedChartData);
      })
      .catch(() => console.error("Failed to load history"))
      .finally(() => setLoading(false));
  }, [router]);

  return (
    <div className="container" style={{ padding: '40px 20px', maxWidth: '1000px', margin: '0 auto' }}>
      <button onClick={() => router.push('/home')} style={{ marginBottom: '20px', cursor: 'pointer', background: 'none', border: 'none', fontWeight: 'bold' }}>
        ← BACK TO DASHBOARD
      </button>

      <h1 className="wwf-font" style={{ fontSize: '42px', marginBottom: '30px' }}>EMISSIONS HISTORY</h1>

      {loading ? (
        <p>Loading chart data...</p>
      ) : historyData.length === 0 ? (
        <p>No calculations found. Take a questionnaire to see your history!</p>
      ) : (
        <div style={{ width: '100%', height: '400px', backgroundColor: '#f9f9f9', padding: '20px', borderRadius: '8px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={historyData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
              <Line type="monotone" dataKey="Total_CO2" stroke="#ff3300" strokeWidth={3} activeDot={{ r: 8 }} />
              <CartesianGrid stroke="#ccc" strokeDasharray="5 5" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}