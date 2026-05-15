'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import './page.css';

const API_BASE = 'http://localhost:8000';

interface User {
  name: string;
  email: string;
  type?: string;
}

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

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [history, setHistory] = useState<Calculation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/');
      return;
    }
    setUser(JSON.parse(stored));

    const token = localStorage.getItem('token');
    fetch(`${API_BASE}/calculation/history`, {
      headers: { Authorization: `Bearer ${token}` },
      credentials: 'include',
    })
      .then(r => r.ok ? r.json() : [])
      .then(setHistory)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [router]);

  const handleLogout = async () => {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    await fetch('/api/logout', { method: 'POST' });
    router.push('/');
  };

  if (!user) return null;

 const latest = history[0];
  const isFactory = user.type === 'factory';
  const TARGET_AVG = isFactory ? 50000 : 4800;

  const tonnesTotal = latest ? fmtTonnes(latest.totalCO2) : '0.0';
  const tonnesAvg = fmtTonnes(TARGET_AVG);
  const isBelowAvg = latest ? latest.totalCO2 < TARGET_AVG : false;
  const pctOfAvg = latest ? Math.round((latest.totalCO2 / TARGET_AVG) * 100) : 0;
  // --------------------------

  // Map to the WWF UI colors: Blue, Teal, Orange, Magenta
  const breakdownColors = ['#009ddb', '#00c0b5', '#fbb040', '#c4267b'];
  
  const breakdownItems = latest ? (isFactory ? [
    { label: 'INDUSTRIAL', value: latest.emissionsFromIndustrial || 0, icon: '🏭' },
    { label: 'FUEL',       value: latest.emissionsFromFuel || 0,       icon: '🛢️' },
    { label: 'WASTE',      value: latest.emissionsFromWaste || 0,      icon: '🗑️' },
    { label: 'FLEET',      value: latest.emissionsFromFleet || 0,      icon: '🚛' },
  ] : [
    { label: 'HOME',       value: latest.emissionsFromElectricity || 0, icon: '🏠' },
    { label: 'FOOD',       value: latest.emissionsFromDiet || 0,        icon: '🍲' },
    { label: 'TRAVEL',     value: latest.emissionsFromTransport || 0,   icon: '🚗' },
    { label: 'STUFF',      value: latest.emissionsFromFlights || 0,     icon: '🛒' },
  ]) : [];

  // Calculate percentages for the breakdown bar
  const totalBreakdown = breakdownItems.reduce((acc, curr) => acc + curr.value, 0) || 1;

  return (
    <>

      <nav className="main-nav">
        <div className="nav-left">
          <img src="/logo3.jpg" alt="Logo" className="nav-logo" style={{ borderRadius: 'px' }} />
          <div className="wwf-font nav-title">
            <span>CARBON</span>
            <span>LEDGER</span>
          </div>
        </div>
        <div className="nav-actions">
          <button className="nav-btn btn-calc" onClick={() => router.push('/calculator')}>NEW CALC</button>
          <button className="nav-btn btn-hist" onClick={() => router.push('/history')}>HISTORY</button>
          <button className="nav-btn btn-logout" onClick={handleLogout}>LOGOUT</button>
        </div>
      </nav>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '100px', fontSize: '24px' }}>Loading...</div>
      ) : latest ? (
        <>
          <div className="container">
            <div className="hero-grid">
              
              <div className="box" style={{ backgroundColor: isBelowAvg ? '#7ac143' : '#ff3300' }}>
                <div>
                  <h2 className="congrats">{isBelowAvg ? 'CONGRATULATIONS!' : 'NEEDS IMPROVEMENT!'}</h2>
                  <p className="hero-text">
                    Your footprint is {isBelowAvg ? 'well below' : 'currently above'} the global average. 
                    {isBelowAvg ? ' Keep up the great work and share your score!' : ' Check the breakdown below to see where you can reduce your impact.'}
                  </p>
                </div>
                <div>
                  <div className="wwf-font footprint-title">YOUR FOOTPRINT IS EQUAL TO</div>
                  <div className="wwf-font footprint-value">{tonnesTotal} TONNES*</div>
                  <button className="btn-black" onClick={() => router.push('/results')}>VIEW DETAILED CHARTS</button>
                </div>
              </div>

              <div className="stack-col">
                <div className="box box-black" style={{ flex: 1 }}>
                  <h3 className="stat-label">GLOBAL AVERAGE FOR 2026*</h3>
                  <div className="wwf-font stat-value">{tonnesAvg} TONNES</div>
                  <p className="stat-sub">*assuming the global per capita footprint follows the necessary climate trajectory to reach net zero.</p>
                </div>
                <div className="box box-black" style={{ flex: 1 }}>
                  <h3 className="stat-label">YOUR FOOTPRINT IS</h3>
                  <div className="wwf-font stat-value">{pctOfAvg}%</div>
                  <p className="stat-sub" style={{ fontSize: '18px', color: '#fff' }}>of the average.</p>
                </div>
              </div>

              <div className="box box-teal">
                <div style={{ fontSize: '48px', marginBottom: '15px' }}>🌍</div>
                <h2 className="wwf-font" style={{ fontSize: '36px', marginBottom: '15px' }}>TAKE ACTION</h2>
                <p style={{ fontSize: '16px', lineHeight: '1.5', marginBottom: '20px' }}>
                  There's loads to discover online, from actionable tips and quizzes to ways to reduce your environmental impact.
                </p>
                <button className="btn-black" onClick={() => router.push('/tips')}>EXPLORE TIPS</button>
              </div>

            </div>
          </div>

          <div className="breakdown-wrapper">
            <div className="breakdown-container">
              <h2 className="wwf-font section-header">LETS BREAK IT DOWN</h2>
              
              <div className="wwf-font bar-label">YOUR FOOTPRINT IS EQUAL TO {tonnesTotal}T</div>
              
              <div className="color-bar">
                {breakdownItems.map((item, index) => (
                  <div 
                    key={item.label} 
                    className="color-segment" 
                    style={{ 
                      width: `${(item.value / totalBreakdown) * 100}%`,
                      backgroundColor: breakdownColors[index % breakdownColors.length]
                    }} 
                  />
                ))}
              </div>
              
              <div className="explained-label">YOUR BREAKDOWN EXPLAINED</div>

              <div className="cards-grid">
                {breakdownItems.map((item, index) => {
                  const pct = Math.round((item.value / totalBreakdown) * 100);
                  const itemTonnes = fmtTonnes(item.value);
                  const color = breakdownColors[index % breakdownColors.length];
                  
                  return (
                    <div className="br-card" key={item.label}>
                      <div className="card-icon-col" style={{ backgroundColor: color }}>
                        <div className="card-icon">{item.icon}</div>
                        <div className="card-pct">{pct}%</div>
                      </div>
                      <div className="card-content">
                        <h3 className="wwf-font card-title">{item.label}</h3>
                        <div className="card-desc" style={{ color }}>
                          YOUR CONSUMPTION IS EQUAL TO {itemTonnes} TONNES
                        </div>
                        <p className="card-sub">This makes up {pct}% of your total annual carbon emissions.</p>
                        <button className="btn-reduce" onClick={() => router.push('/tips')}>REDUCE THIS SCORE</button>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          </div>
        </>
      ) : (
        <div className="container" style={{ textAlign: 'center', padding: '100px 20px' }}>
          <h1 className="wwf-font" style={{ fontSize: '48px', marginBottom: '20px' }}>HOW BIG IS YOUR ENVIRONMENTAL FOOTPRINT?</h1>
          <p style={{ maxWidth: '600px', margin: '0 auto 40px', fontSize: '18px', lineHeight: '1.6' }}>
            Our world is in crisis – from climate change to the pollution in our oceans. 
            Take your first step with our footprint calculator to see your impact.
          </p>
          <button className="btn-black" style={{ maxWidth: '300px' }} onClick={() => router.push('/calculator')}>TAKE QUESTIONNAIRE</button>
        </div>
      )}
      <div className="bottom-bar">
        {isFactory ? 'GO TO FACTORY DASHBOARD' : `LOGGED IN AS: ${user.name.toUpperCase()}`}
      </div>
    </>
  );
}