import React, { useState } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import ReadAloudPlayer from '../common/ReadAloudPlayer';
import {
  Train,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  Lightbulb,
  RotateCcw
} from 'lucide-react';

const STATIONS = [
  { code: 'SBC', nameKey: 'trainStationSBC' },
  { code: 'MYS', nameKey: 'trainStationMYS' },
  { code: 'MAS', nameKey: 'trainStationMAS' },
  { code: 'NDLS', nameKey: 'trainStationNDLS' },
  { code: 'HWH', nameKey: 'trainStationHWH' },
  { code: 'HYB', nameKey: 'trainStationHYB' }
];

const TRAINS = [
  { number: '16216', nameKey: 'trainNameChamundi', dep: '06:15', arr: '09:00', durationKey: 'trainDurChamundi', fare: '₹85' },
  { number: '20608', nameKey: 'trainNameVandeBharat', dep: '05:45', arr: '07:20', durationKey: 'trainDurVande', fare: '₹360' },
  { number: '12610', nameKey: 'trainNameWodeyar', dep: '11:00', arr: '13:30', durationKey: 'trainDurWodeyar', fare: '₹105' }
];

const DATE_OPTIONS = [
  { value: 'Today', key: 'trainDateToday' },
  { value: 'Tomorrow', key: 'trainDateTomorrow' },
  { value: 'Next Monday', key: 'trainDateNextMon' }
];

export default function MockTrainBooking({ guided = true, onComplete, onBack }) {
  const { t } = useLanguage();
  const [step, setStep] = useState(1);
  const [fromStation, setFromStation] = useState('SBC');
  const [toStation, setToStation] = useState('MYS');
  const [journeyDate, setJourneyDate] = useState('Tomorrow');
  const [selectedTrain, setSelectedTrain] = useState(TRAINS[0]);
  const [passengerName, setPassengerName] = useState('');
  const [passengerAge, setPassengerAge] = useState('66');
  const [seniorQuota, setSeniorQuota] = useState(true);

  const effectivePassengerName = passengerName.trim() || t('trainSamplePassengerName');
  const narrationText = guided ? t('trainNarrationGuided') : t('trainNarrationTest');

  const handleSearch = () => setStep(2);

  const handleSelectTrain = (train) => {
    setSelectedTrain(train);
    setStep(3);
  };

  const handleConfirmBooking = () => setStep(4);

  const handleReset = () => {
    setStep(1);
    setFromStation('SBC');
    setToStation('MYS');
    setJourneyDate('Tomorrow');
    setSelectedTrain(TRAINS[0]);
    setPassengerName('');
    setPassengerAge('66');
    setSeniorQuota(true);
  };

  const selectedDateLabel = t((DATE_OPTIONS.find(d => d.value === journeyDate) || DATE_OPTIONS[1]).key);
  const stepTitleKey = step === 1 ? 'trainStep1Name' : step === 2 ? 'trainStep2Name' : step === 3 ? 'trainStep3Name' : 'trainStep4Name';

  return (
    <div style={{ maxWidth: '560px', margin: '0 auto' }}>
      <ReadAloudPlayer contentToRead={narrationText} title={t('pracSimTrainTitle')} />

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
          <span>{t('pracBackToMenuBtn')}</span>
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
          {guided ? `🎯 ${t('pracGuidedBadgeShort')}` : `📝 ${t('pracTestBadgeShort')}`}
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
          justifyContent: 'space-between',
          gap: '8px'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Train size={30} color="#f97316" />
            <div>
              <div style={{ fontWeight: 900, fontSize: '1.2rem' }}>{t('trainAppTitle')}</div>
              <div style={{ fontSize: '0.8rem', opacity: 0.9 }}>{t('trainAppSubtitle')}</div>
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
            {t('pracBadgeWord')}
          </span>
        </div>

        {/* Step Progress Tracker */}
        <div style={{
          backgroundColor: '#f8fafc',
          padding: '12px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '2px solid #e2e8f0',
          gap: '10px',
          flexWrap: 'wrap'
        }}>
          <span style={{ fontSize: '0.9rem', fontWeight: 800, color: '#0f385c' }}>
            {t('step')} {step} {t('of')} 4: {t(stepTitleKey)}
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
              {step === 1 && t('trainGuidedTip1')}
              {step === 2 && t('trainGuidedTip2')}
              {step === 3 && t('trainGuidedTip3')}
            </span>
          </div>
        )}

        {/* STEP 1: Route Search */}
        {step === 1 && (
          <div style={{ padding: '24px 20px' }}>
            <h4 style={{ fontSize: '1.25rem', fontWeight: 800, marginBottom: '16px', color: '#0f172a' }}>
              {t('trainWhereTravel')}
            </h4>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                {t('trainFromStationLabel')}
              </label>
              <select
                value={fromStation}
                onChange={e => setFromStation(e.target.value)}
                className="input-field"
                style={{ fontSize: '1.05rem', fontWeight: 700, minHeight: '50px' }}
              >
                {STATIONS.map(s => (
                  <option key={s.code} value={s.code}>{t(s.nameKey)}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                {t('trainToStationLabel')}
              </label>
              <select
                value={toStation}
                onChange={e => setToStation(e.target.value)}
                className="input-field"
                style={{ fontSize: '1.05rem', fontWeight: 700, minHeight: '50px' }}
              >
                {STATIONS.filter(s => s.code !== fromStation).map(s => (
                  <option key={s.code} value={s.code}>{t(s.nameKey)}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '24px' }}>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                {t('trainTravelDateLabel')}
              </label>
              <select
                value={journeyDate}
                onChange={e => setJourneyDate(e.target.value)}
                className="input-field"
                style={{ fontSize: '1.05rem', fontWeight: 700, minHeight: '50px' }}
              >
                {DATE_OPTIONS.map(d => (
                  <option key={d.value} value={d.value}>{t(d.key)}</option>
                ))}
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
              <span>{t('trainSearchBtn')}</span>
              <ArrowRight size={22} />
            </button>
          </div>
        )}

        {/* STEP 2: Select Train */}
        {step === 2 && (
          <div style={{ padding: '24px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
                {t('trainAvailableHeading', { from: fromStation, to: toStation })}
              </h4>
              <button
                onClick={() => setStep(1)}
                className="btn btn-secondary"
                style={{ minHeight: '38px', padding: '4px 12px', fontSize: '0.85rem' }}
              >
                <ArrowLeft size={16} /> {t('trainChangeBtn')}
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '20px' }}>
              {TRAINS.map(tr => (
                <div
                  key={tr.number}
                  onClick={() => handleSelectTrain(tr)}
                  style={{
                    padding: '16px',
                    borderRadius: '16px',
                    border: '2px solid #cbd5e1',
                    backgroundColor: '#f8fafc',
                    cursor: 'pointer',
                    transition: 'all 0.15s ease',
                    boxShadow: '0 2px 4px rgba(0,0,0,0.05)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontSize: '1.15rem', fontWeight: 900, color: '#0f385c' }}>
                      {t(tr.nameKey)} ({tr.number})
                    </span>
                    <span style={{ fontSize: '1.2rem', fontWeight: 900, color: '#15803d' }}>
                      {tr.fare}
                    </span>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#64748b', marginBottom: '12px', flexWrap: 'wrap', gap: '6px' }}>
                    <span>{t('trainDepartsLabel')} <strong style={{ color: '#0f172a' }}>{tr.dep}</strong></span>
                    <span>{t('trainDurationLabel')} {t(tr.durationKey)}</span>
                    <span>{t('trainArrivesLabel')} <strong style={{ color: '#0f172a' }}>{tr.arr}</strong></span>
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
                    {t('trainSelectBookBtn')}
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3: Passenger Details */}
        {step === 3 && (
          <div style={{ padding: '24px 20px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', flexWrap: 'wrap', gap: '8px' }}>
              <h4 style={{ fontSize: '1.2rem', fontWeight: 800, margin: 0 }}>
                {t('trainStep3Name')}
              </h4>
              <button
                onClick={() => setStep(2)}
                className="btn btn-secondary"
                style={{ minHeight: '38px', padding: '4px 12px', fontSize: '0.85rem' }}
              >
                <ArrowLeft size={16} /> {t('back')}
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
              {t('trainSelectedSummary', { train: t(selectedTrain.nameKey), fare: selectedTrain.fare })}
            </div>

            <div style={{ marginBottom: '16px' }}>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                {t('trainFullNameLabel')}
              </label>
              <input
                type="text"
                value={passengerName}
                onChange={e => setPassengerName(e.target.value)}
                className="input-field"
                placeholder={t('trainFullNamePlaceholder')}
                style={{ minHeight: '50px', fontSize: '1.05rem' }}
              />
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label style={{ display: 'block', fontSize: '0.95rem', fontWeight: 700, color: '#475569', marginBottom: '6px' }}>
                {t('trainAgeLabel')}
              </label>
              <input
                type="number"
                value={passengerAge}
                onChange={e => setPassengerAge(e.target.value)}
                className="input-field"
                placeholder="66"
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
                {t('trainSeniorBerthTitle')}
                <span style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#15803d', marginTop: '2px' }}>
                  {t('trainSeniorBerthSub')}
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
              <span>{t('trainConfirmTicketBtn')}</span>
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
              {t('trainBookedTitle')}
            </h3>
            <p style={{ fontSize: '0.95rem', color: '#64748b', marginBottom: '20px' }}>
              {t('trainBookedDesc')}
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
                  <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>{t('trainPnrLabel')}</span>
                  <strong style={{ fontSize: '1.3rem', color: '#0f385c', letterSpacing: '1px' }}>482-9381042</strong>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <span style={{ fontSize: '0.8rem', color: '#64748b', display: 'block' }}>{t('trainBookingStatusLabel')}</span>
                  <strong style={{ fontSize: '1.15rem', color: '#15803d' }}>{t('trainStatusConfirmed')}</strong>
                </div>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                <div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{t('trainLabel')}</span>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>{t(selectedTrain.nameKey)} ({selectedTrain.number})</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{t('trainJourneyDateLabel')}</span>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>{selectedDateLabel}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{t('trainRouteLabel')}</span>
                  <div style={{ fontWeight: 800, fontSize: '1rem', color: '#0f172a' }}>{fromStation} ➔ {toStation}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{t('trainCoachSeatLabel')}</span>
                  <div style={{ fontWeight: 900, fontSize: '1.1rem', color: '#0f385c' }}>
                    {seniorQuota ? t('trainLowerBerthValue') : t('trainMiddleBerthValue')}
                  </div>
                </div>
              </div>

              <div style={{ borderTop: '2px solid #cbd5e1', paddingTop: '10px' }}>
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>{t('trainPassengerLabel')}</span>
                <div style={{ fontWeight: 800, color: '#0f172a' }}>
                  {t('trainTicketPassengerLine', {
                    name: effectivePassengerName,
                    age: passengerAge || '66',
                    quota: seniorQuota ? t('trainQuotaSenior') : t('trainQuotaGeneral')
                  })}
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
                🎉 {t('trainScorecardTitle')}
              </div>
              <p style={{ fontSize: '0.95rem', color: '#166534', margin: 0 }}>
                {t('trainScorecardDesc')}
              </p>
            </div>

            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <button
                onClick={handleReset}
                className="btn btn-secondary"
                style={{ minHeight: '52px', padding: '10px 20px', gap: '8px' }}
              >
                <RotateCcw size={20} />
                <span>{t('pracAgainBtn')}</span>
              </button>

              <button
                onClick={onBack}
                className="btn btn-primary"
                style={{ minHeight: '52px', padding: '10px 24px', backgroundColor: '#0f385c', borderColor: '#0f385c' }}
              >
                <span>{t('pracBackToMenuBtn')}</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
