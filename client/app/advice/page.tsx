'use client';
import { useRouter, useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import '../home/page.css';

const ADVICE_DB: Record<string, { title: string; desc: string; icon: string }[]> = {
  HOME: [
    { title: 'LED LIGHTING', desc: 'Swap all incandescent bulbs for LEDs. They use 75% less energy and last 25 times longer.', icon: '💡' },
    { title: 'VAMPIRE POWER', desc: 'Plug electronics into smart power strips. Idle electronics can account for 10% of your home energy use.', icon: '🔌' },
    { title: 'COLD WATER WASH', desc: 'Washing clothes in cold water saves the massive amount of energy used to heat water in standard cycles.', icon: '👕' },
    { title: 'THERMOSTAT TWEAK', desc: 'Lower your heating by just 1°C in winter and raise your AC by 1°C in summer to save up to 10% on energy.', icon: '🌡️' }
  ],
  FOOD: [
    { title: 'PLANT-BASED DAYS', desc: 'Incorporate 2-3 vegetarian or vegan days into your week. Meat production is highly carbon-intensive.', icon: '🥦' },
    { title: 'EAT LOCAL', desc: 'Purchase seasonal produce from local farmers markets to eliminate transportation emissions from imported goods.', icon: '🛒' },
    { title: 'ZERO WASTE', desc: 'Plan your meals strictly. Food waste in landfills produces methane, a greenhouse gas 25x more potent than CO2.', icon: '🗑️' },
    { title: 'COMPOSTING', desc: 'Start a small compost bin for organic scraps. It reduces landfill waste and creates nutrient-rich soil.', icon: '🌱' }
  ],
  TRAVEL: [
    { title: 'PUBLIC TRANSIT', desc: 'Swapping a 10-mile daily commute from a car to a train/bus can save over 1,500 lbs of CO2 per year.', icon: '🚌' },
    { title: 'ACTIVE COMMUTE', desc: 'Dust off your bike or walk for trips under 2 miles. It is zero-emission and great for your health.', icon: '🚲' },
    { title: 'CARPOOLING', desc: 'Coordinate with coworkers. Splitting a ride halves your daily transportation footprint instantly.', icon: '🤝' },
    { title: 'TIRE PRESSURE', desc: 'Keep your car tires properly inflated. Under-inflated tires lower your gas mileage by up to 3%.', icon: '🚗' }
  ],
  STUFF: [
    { title: 'BUY SECOND-HAND', desc: 'Thrift clothing and buy refurbished electronics. Extending a product\'s life drastically cuts manufacturing emissions.', icon: '♻️' },
    { title: 'REPAIR, DONT REPLACE', desc: 'Learn basic sewing or electronic repair. Fixing items prevents them from hitting the landfill.', icon: '🛠️' },
    { title: 'MINIMAL PACKAGING', desc: 'Choose products with plastic-free or infinitely recyclable packaging like aluminum or glass.', icon: '📦' },
    { title: 'QUALITY OVER QUANTITY', desc: 'Invest in well-made items that last years rather than cheap "fast fashion" or disposable goods.', icon: '💎' }
  ],
  INDUSTRIAL: [
    { title: 'HEAT RECOVERY', desc: 'Capture waste heat from machinery and use it to pre-heat water or air for other processes.', icon: '♨️' },
    { title: 'MOTOR EFFICIENCY', desc: 'Upgrade to premium-efficiency industrial motors and install variable speed drives (VSDs).', icon: '⚙️' }
  ],
  FUEL: [
    { title: 'RENEWABLE MICROGRIDS', desc: 'Install solar or wind capacity on-site to offset grid demand and generator reliance.', icon: '☀️' },
    { title: 'BIOFUELS', desc: 'Transition diesel generators to run on locally sourced, low-emission biodiesel blends.', icon: '🛢️' }
  ],
  WASTE: [
    { title: 'CLOSED-LOOP WATER', desc: 'Implement water recycling systems to drastically reduce freshwater intake and processing energy.', icon: '🚰' },
    { title: 'BYPRODUCT UPCYCLING', desc: 'Sell or repurpose industrial byproducts rather than sending them to landfills.', icon: '♻️' }
  ],
  FLEET: [
    { title: 'EV TRANSITION', desc: 'Begin replacing aging delivery vehicles with electric or hybrid alternatives.', icon: '🚛' },
    { title: 'ROUTE OPTIMIZATION', desc: 'Use AI routing software to eliminate idling and reduce total miles driven per delivery.', icon: '🗺️' }
  ]
};

function AdviceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryParam = searchParams.get('category')?.toUpperCase() || 'HOME';
  const specificAdvice = ADVICE_DB[categoryParam] || ADVICE_DB['HOME'];
  const colorMap: Record<string, string> = {
    HOME: '#009ddb', FOOD: '#00c0b5', TRAVEL: '#fbb040', STUFF: '#c4267b',
    INDUSTRIAL: '#009ddb', FUEL: '#00c0b5', WASTE: '#fbb040', FLEET: '#c4267b'
  };
  const themeColor = colorMap[categoryParam] || '#000';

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
        <div className="box" style={{ backgroundColor: themeColor, textAlign: 'center', padding: '60px 20px', color: '#fff' }}>
          <h1 className="wwf-font" style={{ fontSize: '54px', marginBottom: '10px' }}>
            HOW TO REDUCE YOUR <br/> {categoryParam} EMISSIONS
          </h1>
          <p style={{ fontSize: '20px', maxWidth: '700px', margin: '0 auto', fontWeight: 'bold' }}>
            Targeted strategies to lower your footprint and make a real impact.
          </p>
        </div>
      </div>
      <div className="container" style={{ paddingTop: '40px' }}>
        <div className="cards-grid">
          {specificAdvice.map((advice, idx) => (
            <div className="br-card" key={idx} style={{ backgroundColor: '#fff', border: 'none', boxShadow: '0 4px 15px rgba(0,0,0,0.05)' }}>
              <div className="card-icon-col" style={{ backgroundColor: '#111' }}>
                <div className="card-icon">{advice.icon}</div>
              </div>
              <div className="card-content">
                <h3 className="wwf-font card-title" style={{ color: themeColor }}>{advice.title}</h3>
                <p className="card-sub" style={{ fontSize: '16px', color: '#444', lineHeight: '1.6' }}>{advice.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function AdvicePage() {
  return (
    <Suspense fallback={<div style={{ textAlign: 'center', padding: '100px', fontFamily: 'Oswald', fontSize: '24px' }}>LOADING ADVICE...</div>}>
      <AdviceContent />
    </Suspense>
  );
}