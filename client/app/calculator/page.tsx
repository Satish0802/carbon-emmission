'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import '../home/page.css';

const API_BASE = 'http://localhost:8000';

// Global Data Setup
const COUNTRIES = ['Global Average', 'United States', 'United Kingdom', 'India', 'Nepal', 'Australia', 'Other'];

// Behavioral questions that apply anywhere, mapping options to estimated kg CO2 per year
const INDIVIDUAL_QUESTIONS = [
  {
    id: 'country',
    title: 'LOCATION',
    question: 'Which region are you located in?',
    options: COUNTRIES.map(c => ({ label: c, value: c }))
  },
  {
    id: 'diet',
    title: 'FOOD',
    question: 'How would you describe your daily diet?',
    options: [
      { label: 'Meat in most meals', value: 2500 },
      { label: 'Meat a few times a week', value: 1900 },
      { label: 'Vegetarian', value: 1500 },
      { label: 'Vegan', value: 1050 }
    ]
  },
  {
    id: 'transport',
    title: 'TRANSPORT',
    question: 'How do you primarily commute daily?',
    options: [
      { label: 'Drive alone (Gas/Diesel)', value: 3200 },
      { label: 'Carpool / Ride-share', value: 1600 },
      { label: 'Public Transit (Bus/Train)', value: 800 },
      { label: 'Walk / Bicycle / Electric Vehicle', value: 200 }
    ]
  },
  {
    id: 'electricity',
    title: 'HOME ENERGY',
    question: 'How energy efficient is your home?',
    options: [
      { label: 'Poor (No insulation, high usage)', value: 4000 },
      { label: 'Average', value: 2500 },
      { label: 'Highly efficient / Solar panels', value: 1000 }
    ]
  },
  {
    id: 'flights',
    title: 'TRAVEL',
    question: 'How many round-trip flights do you take per year?',
    options: [
      { label: 'None', value: 0 },
      { label: '1-2 short haul', value: 800 },
      { label: '1-2 long haul', value: 2500 },
      { label: 'More than 3 flights', value: 5000 }
    ]
  }
];

const FACTORY_QUESTIONS = [
  {
    id: 'country',
    title: 'LOCATION',
    question: 'Where is your primary facility located?',
    options: COUNTRIES.map(c => ({ label: c, value: c }))
  },
  {
    id: 'industrial',
    title: 'PROCESSES',
    question: 'What is your manufacturing intensity?',
    options: [
      { label: 'Heavy Manufacturing', value: 50000 },
      { label: 'Medium Assembly', value: 20000 },
      { label: 'Light/Tech Production', value: 5000 }
    ]
  },
  {
    id: 'fuel',
    title: 'ENERGY',
    question: 'What is your main source of facility energy?',
    options: [
      { label: '100% Fossil Fuels', value: 40000 },
      { label: 'Mixed Grid', value: 20000 },
      { label: '100% Renewable', value: 2000 }
    ]
  },
  {
    id: 'waste',
    title: 'WASTE',
    question: 'What percentage of waste is recycled?',
    options: [
      { label: 'Less than 20%', value: 10000 },
      { label: '20% - 50%', value: 5000 },
      { label: 'More than 50%', value: 1000 }
    ]
  },
  {
    id: 'fleet',
    title: 'LOGISTICS',
    question: 'What type of vehicles make up your logistics fleet?',
    options: [
      { label: 'Heavy Diesel Trucks', value: 30000 },
      { label: 'Mixed / Vans', value: 15000 },
      { label: 'Electric / Outsourced green', value: 3000 }
    ]
  }
];

export default function Calculator() {
  const router = useRouter();
  const [user, setUser] = useState<{ name: string; email: string; type?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Wizard State
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, any>>({});

  useEffect(() => {
    const stored = localStorage.getItem('user');
    if (!stored) {
      router.push('/');
      return;
    }
    setUser(JSON.parse(stored));
  }, [router]);

  if (!user) return null;

  const isFactory = user.type === 'factory';
  const questions = isFactory ? FACTORY_QUESTIONS : INDIVIDUAL_QUESTIONS;
  const currentQ = questions[currentStep];
  const progressPercentage = ((currentStep) / questions.length) * 100;

  const handleSelectOption = (value: any) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: value }));
  };

  const handleNext = () => {
    if (answers[currentQ.id] === undefined) {
      setError('Please select an option to continue.');
      return;
    }
    setError(null);
    if (currentStep < questions.length - 1) {
      setCurrentStep((prev) => prev + 1);
    } else {
      handleSubmit();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      setError(null);
    } else {
      router.push('/home');
    }
  };

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);

    // Filter out 'country' for the math, calculate total
    let totalCO2 = 0;
    Object.keys(answers).forEach(key => {
      if (key !== 'country') totalCO2 += answers[key];
    });

    const payload = {
      accountType: user.type || 'user',
      country: answers.country,
      totalCO2,
      date: new Date().toISOString(),
      ...(isFactory ? {
        emissionsFromIndustrial: answers.industrial || 0,
        emissionsFromFuel: answers.fuel || 0,
        emissionsFromWaste: answers.waste || 0,
        emissionsFromFleet: answers.fleet || 0,
      } : {
        emissionsFromDiet: answers.diet || 0,
        emissionsFromTransport: answers.transport || 0,
        emissionsFromElectricity: answers.electricity || 0,
        emissionsFromFlights: answers.flights || 0,
      })
    };

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${API_BASE}/calculation`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      if (res.ok) {
        router.push('/home'); // Or redirect to a results summary page
      } else {
        const data = await res.json();
        setError(data.message || 'Failed to save calculation');
      }
    } catch (err) {
      setError('Network error occurred.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '0', maxWidth: '1000px', margin: '0 auto', fontFamily: 'sans-serif' }}>
      
      {/* Top Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '20px', alignItems: 'center' }}>
        <h1 style={{ margin: 0, fontSize: '24px', fontWeight: 'bold' }}>
          {isFactory ? 'FACTORY EMISSIONS LOG' : 'FOOTPRINT CALCULATOR'}
        </h1>
        <button onClick={() => router.push('/home')} style={{ cursor: 'pointer', background: 'none', border: 'none', fontWeight: 'bold', textDecoration: 'underline' }}>
          EXIT TO DASHBOARD
        </button>
      </div>

      {/* Main Wizard Area */}
      <div style={{ padding: '40px 20px', maxWidth: '700px', margin: '0 auto' }}>
        
        {/* Step Indicator */}
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '10px', fontWeight: 'bold', color: '#00a699' }}>
          <span style={{ marginRight: '10px' }}>{currentQ.title}</span>
          <span style={{ color: '#000' }}>Q{currentStep + 1} of {questions.length}</span>
        </div>

        {/* Progress Bar */}
        <div style={{ width: '100%', height: '8px', backgroundColor: '#e0e0e0', borderRadius: '4px', marginBottom: '40px', overflow: 'hidden' }}>
          <div style={{ height: '100%', width: `${progressPercentage}%`, backgroundColor: '#00a699', transition: 'width 0.3s ease' }}></div>
        </div>

        {/* Question */}
        <h2 style={{ fontSize: '22px', marginBottom: '30px' }}>{currentQ.question}</h2>

        {error && <div style={{ color: 'red', marginBottom: '20px', fontWeight: 'bold' }}>{error}</div>}

        {/* Options List */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px', marginBottom: '40px' }}>
          {currentQ.options.map((opt, idx) => {
            const isSelected = answers[currentQ.id] === opt.value;
            return (
              <button
                key={idx}
                onClick={() => handleSelectOption(opt.value)}
                style={{
                  width: '100%',
                  padding: '20px',
                  fontSize: '16px',
                  fontWeight: 'bold',
                  textAlign: 'center',
                  backgroundColor: isSelected ? '#00a699' : '#000',
                  color: '#fff',
                  border: isSelected ? '2px solid #00a699' : '2px solid #000',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Navigation Controls */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
          <button 
            onClick={handleBack} 
            style={{ padding: '15px 40px', fontSize: '14px', fontWeight: 'bold', border: '2px solid #000', backgroundColor: '#fff', cursor: 'pointer' }}>
            BACK
          </button>
          
          <button 
            onClick={handleNext} 
            disabled={loading}
            style={{ padding: '15px 40px', fontSize: '14px', fontWeight: 'bold', border: 'none', backgroundColor: loading ? '#ccc' : '#000', color: '#fff', cursor: loading ? 'not-allowed' : 'pointer' }}>
            {loading ? 'CALCULATING...' : (currentStep === questions.length - 1 ? 'FINISH' : 'NEXT QUESTION')}
          </button>
        </div>

      </div>
    </div>
  );
}