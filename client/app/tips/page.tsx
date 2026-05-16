'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import '../home/page.css';

const API_BASE = 'http://localhost:8000';

interface NewsArticle {
  title: string;
  description: string;
  url: string;
  image: string;
  source: { name: string };
  publishedAt: string;
}

interface Tip {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

const INDIVIDUAL_TIPS: Tip[] = [
  { id: 'i1', title: 'ENERGY EFFICIENCY', description: 'Switching to LED bulbs and unplugging idle electronics can reduce your home energy emissions by up to 15% annually.', icon: '⚡', color: '#fbb040' },
  { id: 'i2', title: 'PLANT-BASED DAYS', description: 'Replacing meat with plant-based meals just two days a week saves roughly 500kg of CO2 equivalent per year.', icon: '🍲', color: '#c4267b' },
  { id: 'i3', title: 'ACTIVE COMMUTING', description: 'Swapping one car trip a week for walking or cycling can save over 100kg of CO2 per year.', icon: '🚲', color: '#009ddb' },
  { id: 'i4', title: 'REDUCE FOOD WASTE', description: 'Plan meals and freeze leftovers. Food waste accounts for nearly 8% of global greenhouse gas emissions.', icon: '🗑️', color: '#00c0b5' },
  { id: 'i5', title: 'COLD WASH', description: 'Washing your clothes in cold water saves the energy used to heat the water, reducing your footprint by up to 200kg a year.', icon: '👕', color: '#009ddb' },
  { id: 'i6', title: 'CONSCIOUS CONSUMERISM', description: 'Buy fewer, higher-quality items. The fashion industry alone is responsible for 10% of global carbon emissions.', icon: '🛍️', color: '#fbb040' },
  { id: 'i7', title: 'WATER CONSERVATION', description: 'Taking shorter showers and fixing leaks reduces the energy required to pump and heat water in your municipality.', icon: '💧', color: '#00c0b5' },
  { id: 'i8', title: 'ECO-FRIENDLY DRIVING', description: 'If you must drive, maintain steady speeds and ensure your tires are properly inflated to improve gas mileage by 3-4%.', icon: '🚗', color: '#c4267b' },
];

const FACTORY_TIPS: Tip[] = [
  { id: 'f1', title: 'WASTE HEAT RECOVERY', description: 'Capture and reuse exhaust heat to pre-heat water or air for other industrial processes, cutting fuel usage by up to 20%.', icon: '♨️', color: '#c4267b' },
  { id: 'f2', title: 'FLEET ELECTRIFICATION', description: 'Transitioning delivery vehicles to electric or hybrid models significantly reduces scope 1 logistical emissions.', icon: '🚛', color: '#009ddb' },
  { id: 'f3', title: 'RENEWABLE MICROGRIDS', description: 'Install on-site solar panels or wind turbines to offset peak grid demand and stabilize energy costs.', icon: '☀️', color: '#fbb040' },
  { id: 'f4', title: 'SUPPLY CHAIN OPTIMIZATION', description: 'Source raw materials locally where possible to drastically reduce scope 3 transportation emissions.', icon: '📦', color: '#00c0b5' },
  { id: 'f5', title: 'SMART HVAC SYSTEMS', description: 'Implement IoT sensors to automate climate control on factory floors, saving up to 15% in passive energy waste.', icon: '🌡️', color: '#009ddb' },
  { id: 'f6', title: 'CIRCULAR PACKAGING', description: 'Switch to biodegradable or infinitely recyclable materials for product packaging to reduce landfill contributions.', icon: '♻️', color: '#fbb040' },
  { id: 'f7', title: 'PREDICTIVE MAINTENANCE', description: 'Fix machinery before it breaks. Well-maintained equipment operates far more efficiently and draws less power.', icon: '🔧', color: '#00c0b5' },
  { id: 'f8', title: 'WATER RECYCLING', description: 'Implement closed-loop water cooling systems to reduce fresh water intake and the energy required to process it.', icon: '🚰', color: '#c4267b' },
];

export default function TipsPage() {
  const router = useRouter();
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loadingNews, setLoadingNews] = useState(true);
  const [region, setRegion] = useState('Global');
  const [activeTips, setActiveTips] = useState<Tip[]>([]);

  useEffect(() => {
    const stored = localStorage.getItem('user');
    let isFactory = false;
    
    if (stored) {
      const parsedUser = JSON.parse(stored);
      isFactory = parsedUser.type === 'factory';
      setRegion('Nepal'); 
    }

    const tipPool = isFactory ? FACTORY_TIPS : INDIVIDUAL_TIPS;
    const shuffledTips = [...tipPool].sort(() => 0.5 - Math.random()).slice(0, 4);
    setActiveTips(shuffledTips);
    fetch(`${API_BASE}/news?region=Nepal`)
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setNews(data);
        }
      })
      .catch((err) => console.error("Failed to load news", err))
      .finally(() => setLoadingNews(false));
  }, []);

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
        <div className="nav-actions">
          <button className="nav-btn btn-black" onClick={() => router.push('/home')}>BACK TO DASHBOARD</button>
        </div>
      </nav>
      <div className="container" style={{ marginTop: '40px' }}>
        <div className="box box-teal" style={{ textAlign: 'center', padding: '60px 20px' }}>
          <h1 className="wwf-font" style={{ fontSize: '54px', marginBottom: '10px' }}>REDUCE YOUR IMPACT</h1>
          <p style={{ fontSize: '20px', maxWidth: '700px', margin: '0 auto' }}>
            Understanding your footprint is only the first step. Here is what is happening in your region and how you can take action today.
          </p>
        </div>
      </div>
      <div className="container" style={{ paddingTop: '20px' }}>
        <h2 className="wwf-font section-header">LATEST CLIMATE NEWS: {region.toUpperCase()}</h2>
        
        {loadingNews ? (
          <p style={{ fontSize: '20px', fontWeight: 'bold' }}>Fetching live updates...</p>
        ) : news.length > 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '20px' }}>
            {news.map((article, idx) => {
              const borderColors = ['#009ddb', '#00c0b5', '#fbb040', '#c4267b'];
              const color = borderColors[idx % borderColors.length];

              return (
                <a 
                  key={idx} 
                  href={article.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  style={{ 
                    textDecoration: 'none', 
                    color: 'inherit', 
                    backgroundColor: '#fff', 
                    borderRadius: '8px', 
                    overflow: 'hidden', 
                    boxShadow: '0 4px 6px rgba(0,0,0,0.1)', 
                    display: 'flex', 
                    flexDirection: 'column',
                    borderTop: `6px solid ${color}`
                  }}
                >
                  <div style={{ padding: '25px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <p style={{ fontSize: '12px', color: color, fontWeight: 'bold', marginBottom: '10px', textTransform: 'uppercase' }}>
                      {article.source.name} • {new Date(article.publishedAt).toLocaleDateString()}
                    </p>
                    <h3 className="wwf-font" style={{ fontSize: '22px', marginBottom: '10px' }}>{article.title}</h3>
                    <p style={{ fontSize: '14px', color: '#555', flex: 1, lineHeight: '1.5' }}>{article.description?.substring(0, 120)}...</p>
                    <div style={{ marginTop: '20px', fontWeight: 'bold', color: '#000', fontSize: '14px' }}>
                      READ FULL STORY →
                    </div>
                  </div>
                </a>
              );
            })}
          </div>
        ) : (
          <div style={{ backgroundColor: '#fff', padding: '40px', textAlign: 'center' }}>
            <p style={{ fontSize: '18px', color: '#666' }}>No recent climate news found for this region.</p>
          </div>
        )}
      </div>
      <div className="container" style={{ paddingTop: '40px' }}>
        <h2 className="wwf-font section-header">QUICK ACTIONS YOU CAN TAKE</h2>
        <div className="cards-grid">
          
          {activeTips.map((tip) => (
            <div className="br-card" key={tip.id}>
              <div className="card-icon-col" style={{ backgroundColor: tip.color }}>
                <div className="card-icon">{tip.icon}</div>
              </div>
              <div className="card-content">
                <h3 className="wwf-font card-title">{tip.title}</h3>
                <p className="card-sub" style={{ fontSize: '16px' }}>{tip.description}</p>
              </div>
            </div>
          ))}

        </div>
      </div>

    </div>
  );
}