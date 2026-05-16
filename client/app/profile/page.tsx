'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from 'recharts';
import '../home/page.css';

const API_BASE = 'http://localhost:8000';

interface Calculation {
  _id: string;
  totalCO2: number;
  accountType: string;
  date: string;
  emissionsFromElectricity?: number;
  emissionsFromTransport?: number;
  emissionsFromDiet?: number;
  emissionsFromFlights?: number;
  emissionsFromIndustrial?: number;
  emissionsFromFuel?: number;
  emissionsFromWaste?: number;
  emissionsFromFleet?: number;
}

function fmtTonnes(kg: number) {
  return (kg / 1000).toFixed(1);
}

export default function ProfilePage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [location, setLocation] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [isFactory, setIsFactory] = useState(false);
  const [history, setHistory] = useState<Calculation[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    const token = localStorage.getItem('token');

    if (!stored || !token) {
      router.push('/');
      return;
    }
    
    const parsedUser = JSON.parse(stored);
    setName(parsedUser.name || '');
    setEmail(parsedUser.email || '');
    setLocation(parsedUser.location || '');
    setIsFactory(parsedUser.type === 'factory');

    fetch(`${API_BASE}/calculation/history`, {
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include',
    })
      .then(r => r.ok ? r.json() : [])
      .then(setHistory)
      .catch((err) => console.error("History fetch error:", err))
      .finally(() => setLoadingHistory(false));
  }, [router]);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    const token = localStorage.getItem('token');
    
    try {
      const res = await fetch(`${API_BASE}/profile/update`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, email, location, newPassword })
      });

      const data = await res.json();

      if (res.ok) {
        localStorage.setItem('user', JSON.stringify(data));
        setMessage({ text: 'PROFILE UPDATED SUCCESSFULLY!', type: 'success' });
        setNewPassword(''); 
      } else {
        setMessage({ text: data.message || 'Failed to update profile.', type: 'error' });
      }
    } catch (err) {
      setMessage({ text: 'Network error occurred.', type: 'error' });
    } finally {
      setLoading(false);
    }
  };
  const latest = history[0];
  
  const breakdownItems = latest ? (isFactory ? [
    { name: 'INDUSTRIAL', value: latest.emissionsFromIndustrial || 0, color: '#009ddb', tip: 'Optimize machinery and capture waste heat to drastically lower industrial energy pull.' },
    { name: 'FUEL',       value: latest.emissionsFromFuel || 0,       color: '#00c0b5', tip: 'Audit generator usage and transition to renewable microgrids where possible.' },
    { name: 'WASTE',      value: latest.emissionsFromWaste || 0,      color: '#fbb040', tip: 'Implement circular packaging materials and closed-loop water recycling.' },
    { name: 'FLEET',      value: latest.emissionsFromFleet || 0,      color: '#c4267b', tip: 'Consolidate supply chain routing and begin transitioning to hybrid/EV trucks.' },
  ] : [
    { name: 'HOME',       value: latest.emissionsFromElectricity || 0, color: '#009ddb', tip: 'Switching to LED bulbs and washing clothes in cold water saves massive energy.' },
    { name: 'FOOD',       value: latest.emissionsFromDiet || 0,        color: '#00c0b5', tip: 'Replacing meat with plant-based meals just 2 days a week drops emissions significantly.' },
    { name: 'TRAVEL',     value: latest.emissionsFromTransport || 0,   color: '#fbb040', tip: 'Carpooling or swapping one drive a week for a bike ride cuts transport footprints.' },
    { name: 'STUFF',      value: latest.emissionsFromFlights || 0,     color: '#c4267b', tip: 'Avoid fast fashion and prioritize high-quality, long-lasting goods.' },
  ]).filter(item => item.value > 0).sort((a, b) => b.value - a.value) : [];

  return (
    <div style={{ backgroundColor: '#f4f4f4', minHeight: '100vh', paddingBottom: '60px' }}>
      
      <nav className="main-nav">
        <div className="nav-left">
          <img src="/logo3.jpg" alt="Logo" className="nav-logo" />
          <div className="wwf-font nav-title">
            <span>CARBON</span>
            <span>LEDGER</span>
          </div>
        </div>
        <div className="nav-center wwf-font">
          {name.toUpperCase()}
        </div>
        <div className="nav-actions">
          <button className="nav-btn btn-black" onClick={() => router.push('/home')}>BACK TO DASHBOARD</button>
        </div>
      </nav>

      <div className="container" style={{ marginTop: '50px', maxWidth: '1200px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', gap: '60px' }}>
        
          <div style={{ padding: '10px 0' }}>
            <h1 className="wwf-font" style={{ fontSize: '48px', marginBottom: '30px', color: '#000', lineHeight: '1' }}>YOUR DETAILS</h1>
            
            {message && (
              <div style={{ 
                padding: '15px', 
                marginBottom: '20px', 
                backgroundColor: message.type === 'success' ? '#7ac143' : '#ff3300',
                color: '#fff',
                fontWeight: 'bold',
                fontFamily: 'Oswald, sans-serif'
              }}>
                {message.text}
              </div>
            )}

            <form onSubmit={handleUpdate} style={{ display: 'flex', flexDirection: 'column', gap: '25px' }}>
              <div>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#333', fontSize: '14px', letterSpacing: '1px' }}>FULL NAME / COMPANY NAME</label>
                <input 
                  type="text" value={name} onChange={(e) => setName(e.target.value)} 
                  style={{ width: '100%', padding: '15px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: '#fff', color: '#000' }} required 
                />
              </div>

              <div>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#333', fontSize: '14px', letterSpacing: '1px' }}>EMAIL ADDRESS</label>
                <input 
                  type="email" value={email} onChange={(e) => setEmail(e.target.value)} 
                  style={{ width: '100%', padding: '15px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: '#fff', color: '#000' }} required 
                />
              </div>

              {isFactory && (
                <div>
                  <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#333', fontSize: '14px', letterSpacing: '1px' }}>HEADQUARTERS LOCATION</label>
                  <input 
                    type="text" value={location} onChange={(e) => setLocation(e.target.value)} 
                    style={{ width: '100%', padding: '15px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: '#fff', color: '#000' }} required 
                  />
                </div>
              )}

              <div style={{ borderTop: '2px solid #e0e0e0', marginTop: '10px', paddingTop: '20px' }}>
                <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#333', fontSize: '14px', letterSpacing: '1px' }}>NEW PASSWORD (OPTIONAL)</label>
                <p style={{ fontSize: '13px', color: '#666', marginBottom: '12px' }}>Leave blank to keep your current password.</p>
                <input 
                  type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} 
                  placeholder="••••••••"
                  style={{ width: '100%', padding: '15px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '4px', backgroundColor: '#fff', color: '#000' }} 
                />
              </div>

              <button 
                type="submit" disabled={loading} 
                style={{ 
                  backgroundColor: loading ? '#888' : '#000', color: '#fff', border: 'none', 
                  padding: '18px', fontFamily: 'Oswald, sans-serif', fontSize: '20px', 
                  cursor: loading ? 'not-allowed' : 'pointer', marginTop: '10px', transition: 'background-color 0.2s'
                }}
              >
                {loading ? 'SAVING...' : 'SAVE CHANGES'}
              </button>
            </form>
          </div>
          <div className="box" style={{ backgroundColor: '#fff', border: '2px solid #e0e0e0', padding: '40px', color: '#000' }}>
            <h2 className="wwf-font" style={{ fontSize: '32px', marginBottom: '10px', borderBottom: '2px solid #000', paddingBottom: '10px' }}>
              YOUR LATEST BREAKDOWN
            </h2>

            {loadingHistory ? (
              <p style={{ padding: '40px 0', textAlign: 'center', fontWeight: 'bold' }}>Loading your data...</p>
            ) : breakdownItems.length > 0 ? (
              <>
                <div style={{ width: '100%', height: 300, minHeight: 300, marginBottom: '30px', marginTop: '20px' }}>
                  <ResponsiveContainer width="100%" height={300}>
                    <PieChart>
                      <Pie
                        data={breakdownItems}
                        dataKey="value"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={70}
                        outerRadius={110}
                        paddingAngle={3}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {breakdownItems.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip 
                        formatter={(value: any) => [`${fmtTonnes(value)} Tonnes`, 'Emissions']}
                        contentStyle={{ backgroundColor: '#111', color: '#fff', borderRadius: '8px', border: 'none' }}
                        itemStyle={{ fontWeight: 'bold' }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <h3 className="wwf-font" style={{ fontSize: '24px', marginBottom: '15px', color: '#333' }}>TARGETED ACTION PLAN</h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                  {breakdownItems.map((item) => (
                    <div key={item.name} style={{ display: 'flex', gap: '15px', alignItems: 'flex-start', padding: '15px', backgroundColor: '#f9f9f9', borderRadius: '8px', borderLeft: `6px solid ${item.color}` }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '5px' }}>
                          <span className="wwf-font" style={{ fontSize: '18px', color: item.color }}>{item.name}</span>
                          <span style={{ fontSize: '14px', fontWeight: 'bold', color: '#666' }}>{fmtTonnes(item.value)}T</span>
                        </div>
                        <p style={{ fontSize: '14px', color: '#444', lineHeight: '1.5', margin: 0 }}>{item.tip}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div style={{ padding: '60px 0', textAlign: 'center', color: '#888' }}>
                <div style={{ fontSize: '48px', marginBottom: '10px' }}>📋</div>
                <p>No recent footprint data found.<br/>Head to the dashboard to take your first test!</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}