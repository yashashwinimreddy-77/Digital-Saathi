import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import ReadAloudPlayer from '../common/ReadAloudPlayer';
import {
  Train,
  Calendar,
  User,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Ticket,
  Lightbulb,
  ShieldCheck,
  RotateCcw,
  Clock,
  MapPin
} from 'lucide-react';

const STATIONS = [
  { code: 'SBC', name: 'Bengaluru City (SBC) • ಬೆಂಗಳೂರು' },
  { code: 'MYS', name: 'Mysuru Jn (MYS) • ಮೈಸೂರು' },
  { code: 'MAS', name: 'Chennai Central (MAS) • சென்னை' },
  { code: 'NDLS', name: 'New Delhi (NDLS) • नई दिल्ली' },
  { code: 'HWH', name: 'Howrah Jn (HWH) • কলকাতা' },
  { code: 'HYB', name: 'Hyderabad (HYB) • హైదరాబాద్' }
];

const TRAINS = [
  { number: '16216', name: 'Chamundi Express', dep: '06:15 AM', arr: '09:00 AM', duration: '2h 45m', fare: '₹85', type: 'Superfast' },
  { number: '20608', name: 'Vande Bharat Express', dep: '05:45 AM', arr: '07:20 AM', duration: '1h 35m', fare: '₹360', type: 'High Speed' },
  { number: '12610', name: 'Wodeyar Superfast', dep: '11:00 AM', arr: '01:30 PM', duration: '2h 30m', fare: '₹105', type: 'Express' }
];

export default function MockTrainBooking({ guided = true, onComplete, onBack }) {
  const { t } = useLanguage();
  const [step, setStep] = useState(1); // 1: Search, 2: Select Train, 3: Passenger, 4: Confirmed Ticket
  const [fromStation, setFromStation] = useState('SBC');
  const [toStation, setToStation] = useState('MYS');
  const [journeyDate, setJourneyDate] = useState('Tomorrow');
  const [selectedTrain, setSelectedTrain] = useState(TRAINS[0]);
  const [passengerName, setPassengerName] = useState('Ramesh Kumar');
  const [passengerAge, setPassengerAge] = useState('66');
  const [seniorQuota, setSeniorQuota] = useState(true);

  const narrationText = guided
    ? "Train Ticket Booking Practice. In Step 1, select your departure station, arrival station and travel date. In Step 2, compare trains and select your preferred timing. In Step 3, enter passenger details and check the Senior Citizen Lower Berth option. In Step 4, review your confirmed practice e-ticket."
    : "Train Ticket Booking Test Mode. Search for a train, select your preferred journey, and book a ticket with senior citizen lower berth preference. Your score will be given at the end.";

  const handleSearch = () => {
    setStep(2);
  };

  const handleSelectTrain = (train) => {
    setSelectedTrain(train);
    setStep(3);
  };

  const handleConfirmBooking = () => {
    setStep(4);
  };

  const handleReset = () => {
    setStep(1);
    setFromStation('SBC');
    setToStation('MYS');
    setJourneyDate('Tomorrow');
    setSelectedTrain(TRAINS[0]);
    setPassengerName('Ramesh Kumar');
    setPassengerAge('66');
    setSeniorQuota(true);
  };

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto' }}>
      <ReadAloudPlayer contentToRead={narrationText} title="IRCTC Train Booking Practice Guide" />

      {/* Top Navigation & Status */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '14px',
        flexWrap: 'wrap',
        gap: '10px'
      }}>
        <button
          onClick={onBack}
          className="btn btn-secondary"
          style={{ minHeight: '46px', padding: '8px 16px', gap: '8px' }}
        >
          <ArrowLeft size={20} />
          <span>Back to Practice Menu</span>
        </button>

        <div style={{
          backgroundColor: guided ? 'var(--color-primary-light)' : '#fef3c7',
          border: `2px solid ${guided ? 'var(--color-primary)' : '#f59e0b'}`,
          borderRadius: '12px',
          padding: '6px 14px',
          fontSize: '0.9rem',
          fontWeight: 800,
          color: guided ? 'var(--color-primary)' : '#92400e'
        }}>
          {guided ? '🎯 Guided Mode (Hints Active)' : '📝 Test Mode (No Hints)'}
        </div>
      </div>

      {/* Main Train Frame */}
      <div style={{
        backgroundColor: '#ffffff',
        border: '3px solid #0f385c',
        borderRadius: '26px',
        overflow: 'hidden',
        boxShadow: 'var(--shadow)'
      }}>
        {/* Header */}
        <div style={{
          backgroundColor: '#0f385c',
          color: '#ffffff',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Train size={30} color="#f97316" />
            <div>
              <div style={{ fontWeight: 900, fontSize: '1.2rem' }}>IRCTC Rail Simulator</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>100% Safe • Simulated Railway Booking</div>
            </div>
          </div>
          <span style={{
            fontSize: '0.75rem',
            backgroundColor: '#f97316',
            color: '#ffffff',
            fontWeight: 900,
            padding: '4px 10px',
            borderRadius: '12px'
          }}>
            PRACTICE
          </span>
        </div>

        {/* Step Progress Tracker */}
        <div style={{
          backgroundColor: '#f8fafc',
          padding: '12px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid #e2e8f0'
        }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f385c' }}>
            Step {step} of 4: {
              step === 1 ? 'Search Route' :
              step === 2 ? 'Select Train' :
              step === 3 ? 'Passenger Details' : 'Confirmed E-Ticket'
            }
          </span>
          <div style={{ display: 'flex', gap: '6px' }}>
            {[1, 2, 3, 4].map(s => (
              <div
                key={s}
                style={{
                  width: '28px',
                  height: '8px',
                  borderRadius: '4px',
                  backgroundColor: s <= step ? '#0f385c' : '#e2e8f0'
                }}
              />
            ))}
          </div>
        </div>

        {/* Guided Tip Bar */}
        {guided && step < 4 && (
          <div style={{
            backgroundColor: '#fef9c3',
            borderBottom: '2px solid #facc15',
            padding: '10px 16px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <Lightbulb size={22} color="#ca8a04" style={{ flexShrink: 0 }} />
            <span style={{ fontSize: '0.95rem', fontWeight: 700, color: '#854d0e' }}>
              {step === 1 && "Choose your starting city and destination, pick a date, then tap Search Trains."}
              {step === 2 && "Compare train timings, travel duration, and fares. Tap on a train card to select it."}
              {step === 3 && "Make sure to check 'Senior Citizen Lower Berth' — Indian Railways gives priority lower seats to seniors 60+."}
            </span>
          </div>
        )}

        {/* STEP 1: Route Search */}
        {step === 1 && (
          <div style={{ padding: '24px 20px' }}>
            <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '16px', color: '#0f172a' }}>
              Where do you want to travel? (ಪ್ರಯಾಣದ ಮಾಹಿತಿ)
            </h4>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                From Station (ಹೊರಡುವ ನಿಲ್ದಾಣ):
              </label>
              <select
                value={fromStation}
                onChange={e => setFromStation(e.target.value)}
                className="input-field"
                style={{ fontSize: '1.05rem', fontWeight: 700, minHeight: '50px' }}
              >
                {STATIONS.map(s => (
                  <option key={s.code} value={s.code}>{s.name}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                To Station (ತಲುಪುವ ನಿಲ್ದಾಣ):
              </label>
              <select
                value={toStation}
                onChange={e => setToStation(e.target.value)}
                className="input-field"
                style={{ fontSize: '1.05rem', fontWeight: 700, minHeight: '50px' }}
              >
                {STATIONS.filter(s => s.code !== fromStation).map(s => (
                  <option key={s.code} value={s.code}>{s.name}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                Travel Date (ದಿನಾಂಕ):
              </label>
              <select
                value={journeyDate}
                onChange={e => setJourneyDate(e.target.value)}
                className="input-field"
                style={{ fontSize: '1.05rem', fontWeight: 700, minHeight: '50px' }}
              >
                <option value="Today">Today (ಇಂದು • आज)</option>
                <option value="Tomorrow">Tomorrow (ನಾಳೆ • कल)</option>
                <option value="Next Monday">Next Monday (ಮುಂದಿನ ಸೋಮವಾರ)</option>
              </select>
            </div>

            <button
              onClick={handleSearch}
              className="btn btn-primary"
              style={{
                width: '100%',
                minHeight: '56px',
                fontSize: '1.15rem',
                backgroundColor: '#0f385c',
                borderColor: '#0f385c',
                gap: '10px'
              }}
            >
              <span>Search Trains (ರೈಲುಗಳನ್ನು ಹುಡುಕಿ)</span>
              <ArrowRight size={22} />
            </button>
          </div>
        )}

        {/* STEP 2: Select Train */}
        {step === 2 && (
          <div style={{ padding: '24px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
                Available Trains ({fromStation} ➔ {toStation})
              </h4>
              <button
                onClick={() => setStep(1)}
                className="btn btn-secondary"
                style={{ minHeight: '38px', padding: '4px 12px', fontSize: '0.85rem' }}
              >
                <ArrowLeft size={16} /> Change
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
              {TRAINS.map(t => (
                <div
                  key={t.number}
                  onClick={() => handleSelectTrain(t)}
                  style={{
                    padding: '16px',
                    borderRadius: '16px',
                    border: '2px solid #cbd5e1',
                    backgroundColor: '#f8fafc',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.borderColor = '#0f385c';
                    e.currentTarget.style.backgroundColor = '#f0f9ff';
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.borderColor = '#cbd5e1';
                    e.currentTarget.style.backgroundColor = '#f8fafc';
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0f385c' }}>
                      {t.name} ({t.number})
                    </span>
                    <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#15803d' }}>
                      {t.fare}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#64748b', marginBottom: '12px' }}>
                    <span>Departs: <strong style={{ color: '#0f172a' }}>{t.dep}</strong></span>
                    <span>Duration: {t.duration}</span>
                    <span>Arrives: <strong style={{ color: '#0f172a' }}>{t.arr}</strong></span>
                  </div>

                  <button
                    className="btn btn-primary"
                    style={{
                      width: '100%',
                      minHeight: '44px',
                      fontSize: '1rem',
                      backgroundColor: '#0f385c',
                      borderColor: '#0f385c'
                    }}
                  >
                    Select & Book (ಆರಿಸಿ ಮುಂದುವರಿಯಿರಿ)
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: Passenger Details */}
        {step === 3 && (
          <div style={{ padding: '24px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
                Passenger Details (ಪ್ರಯಾಣಿಕರ ವಿವರ)
              </h4>
              <button
                onClick={() => setStep(2)}
                className="btn btn-secondary"
                style={{ minHeight: '38px', padding: '4px 12px', fontSize: '0.85rem' }}
              >
                <ArrowLeft size={16} /> Back
              </button>
            </div>

            <div style={{
              backgroundColor: '#f0f9ff',
              border: '1px solid #bae6fd',
              padding: '12px 16px',
              borderRadius: '12px',
              marginBottom: '18px',
              fontSize: '0.95rem'
            }}>
              Selected: <strong>{selectedTrain.name}</strong> • Fare: <strong>{selectedTrain.fare}</strong>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                Full Name (ಪೂರ್ಣ ಹೆಸರು):
              </label>
              <input
                type="text"
                value={passengerName}
                onChange={e => setPassengerName(e.target.value)}
                className="input-field"
                placeholder="Enter passenger name"
                style={{ minHeight: '50px', fontSize: '1.05rem' }}
              />
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                Age in Years (ವಯಸ್ಸು):
              </label>
              <input
                type="number"
                value={passengerAge}
                onChange={e => setPassengerAge(e.target.value)}
                className="input-field"
                placeholder="e.g. 66"
                style={{ minHeight: '50px', fontSize: '1.05rem' }}
              />
            </div>

            {/* Senior Citizen Lower Berth Priority */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              backgroundColor: '#f0fdf4',
              border: '2px solid #86efac',
              borderRadius: '14px',
              padding: '14px 16px',
              marginBottom: '22px'
            }}>
              <input
                type="checkbox"
                id="seniorQuotaCheck"
                checked={seniorQuota}
                onChange={e => setSeniorQuota(e.target.checked)}
                style={{ width: '26px', height: '26px', cursor: 'pointer', accentColor: '#15803d' }}
              />
              <label htmlFor="seniorQuotaCheck" style={{ fontSize: '1rem', fontWeight: 800, color: '#166534', cursor: 'pointer' }}>
                Request Senior Citizen Lower Berth
                <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#15803d', marginTop: '2px' }}>
                  (ಹಿರಿಯ ನಾಗರಿಕರ ಕೆಳಭಾಗದ ಸೀಟ್ ಆದ್ಯತೆ • वरिष्ठ नागरिक लोअर बर्थ)
                </span>
              </label>
            </div>

            <button
              onClick={handleConfirmBooking}
              className="btn btn-success"
              style={{
                width: '100%',
                minHeight: '56px',
                fontSize: '1.15rem',
                backgroundColor: '#15803d',
                borderColor: '#15803d',
                gap: '10px'
              }}
            >
              <span>Confirm & Generate Practice E-Ticket</span>
              <CheckCircle2 size={24} />
            </button>
          </div>
        )}

        {/* STEP 4: Confirmed E-Ticket & Scorecard */}
        {step === 4 && (
          <div style={{ padding: '28px 20px', textAlign: 'center' }}>
            <div style={{
              width: '80px',
              height: '80px',
              borderRadius: '50%',
              backgroundColor: '#22c55e',
              color: '#ffffff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 14px',
              boxShadow: '0 4px 16px rgba(34,197,94,0.4)'
            }}>
              <CheckCircle2 size={50} strokeWidth={2.5} />
            </div>

            <h3 style={{ fontSize: '1.5rem', fontWeight: 900, color: '#15803d', marginBottom: '4px' }}>
              Practice Ticket Booked Successfully!
            </h3>
            <p style={{ fontSize: '0.95rem', color: '#64748b', marginBottom: '20px' }}>
              Your electronic ticket has been generated below:
            </p>

            {/* Electronic Train Ticket Card */}
            <div style={{
              border: '3px dashed #0f385c',
              borderRadius: '20px',
              padding: '20px',
              backgroundColor: '#f8fafc',
              textAlign: 'left',
              marginBottom: '24px',
              boxShadow: '0 4px 12px rgba(0,0,0,0.06)'
            }}>
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                borderBottom: '2px solid #cbd5e1',
                paddingBottom: '12px',
                marginBottom: '14px'
              }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>PNR NUMBER</span>
                  <strong style={{ fontSize: '1.3rem', color: '#0f385c', letterSpacing: '1px' }}>482-9381042</strong>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>BOOKING STATUS</span>
                  <strong style={{ fontSize: '1.15rem', color: '#15803d' }}>CNF (Confirmed)</strong>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Train:</span>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>{selectedTrain.name} ({selectedTrain.number})</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Journey Date:</span>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>{journeyDate}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Route:</span>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>{fromStation} ➔ {toStation}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Coach & Seat:</span>
                  <div style={{ fontWeight: 900, fontSize: '1.1rem', color: '#0f385c' }}>
                    S2 - 34 ({seniorQuota ? 'Lower Berth ⭐' : 'Middle Berth'})
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '2px solid #cbd5e1', paddingTop: '10px' }}>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Passenger:</span>
                <div style={{ fontWeight: 800, color: '#0f172a' }}>
                  {passengerName} (Age: {passengerAge || '66'}) • {seniorQuota ? 'Senior Citizen Quota' : 'General'}
                </div>
              </div>
            </div>

            {/* Scorecard Box */}
            <div style={{
              backgroundColor: '#f0fdf4',
              border: '2px solid #22c55e',
              borderRadius: '18px',
              padding: '16px 20px',
              marginBottom: '24px'
            }}>
              <div style={{ fontSize: '1.25rem', fontWeight: 900, color: '#15803d', marginBottom: '6px' }}>
                🎉 Score: 100% • Train Booking Complete!
              </div>
              <p style={{ fontSize: '0.95rem', color: '#166534', margin: 0 }}>
                You successfully mastered: Route search, train timing comparison, senior lower berth quota, and e-ticket reading!
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={handleReset}
                className="btn btn-secondary"
                style={{ minHeight: '52px', padding: '10px 20px', gap: '8px' }}
              >
                <RotateCcw size={20} />
                <span>Practice Again</span>
              </button>

              <button
                onClick={onBack}
                className="btn btn-primary"
                style={{ minHeight: '52px', padding: '10px 24px', backgroundColor: '#0f385c', borderColor: '#0f385c' }}
              >
                <span>Back to Practice Menu</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
