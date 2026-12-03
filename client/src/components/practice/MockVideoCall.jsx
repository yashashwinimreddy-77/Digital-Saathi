import React, { useState, useEffect } from 'react';
import { useLanguage } from '../../context/LanguageContext';
import { Video, VideoOff, Mic, MicOff, Phone, PhoneOff, User, Lightbulb } from 'lucide-react';

const CALL_STEPS = [
  { instruction: 'Tap the green "Call" button to start the video call.', action: 'start_call', hint: 'In a real phone, you would tap the video camera icon on a contact.' },
  { instruction: 'The call is connecting... Please wait.', action: 'wait', auto: true, duration: 2000 },
  { instruction: 'The call is connected! You can see the other person. Try tapping the microphone button to mute/unmute.', action: 'toggle_mic', hint: 'The microphone button lets you mute yourself so the other person cannot hear you.' },
  { instruction: 'Now try tapping the camera button to turn your camera on/off.', action: 'toggle_camera', hint: 'Turning off your camera saves data and shows only your name instead.' },
  { instruction: 'Great! Now end the call by tapping the red button.', action: 'end_call', hint: 'Always tap the red phone button to end a call properly.' },
];

export default function MockVideoCall({ guided, onComplete }) {
  const { t } = useLanguage();
  const [step, setStep] = useState(0);
  const [callActive, setCallActive] = useState(false);
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [callEnded, setCallEnded] = useState(false);
  const [callDuration, setCallDuration] = useState(0);

  useEffect(() => {
    let interval;
    if (callActive) {
      interval = setInterval(() => setCallDuration(d => d + 1), 1000);
    }
    return () => clearInterval(interval);
  }, [callActive]);

  useEffect(() => {
    const currentStep = CALL_STEPS[step];
    if (currentStep?.auto && callActive) {
      const timer = setTimeout(() => setStep(s => s + 1), currentStep.duration || 2000);
      return () => clearTimeout(timer);
    }
  }, [step, callActive]);

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = (seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const handleStartCall = () => {
    setCallActive(true);
    setStep(1);
  };

  const handleToggleMic = () => {
    setMicOn(prev => !prev);
    if (step === 2) setStep(3);
  };

  const handleToggleCamera = () => {
    setCameraOn(prev => !prev);
    if (step === 3) setStep(4);
  };

  const handleEndCall = () => {
    setCallActive(false);
    setCallEnded(true);
  };

  const currentStepData = CALL_STEPS[step];

  if (callEnded) {
    return (
      <div style={{ textAlign: 'center', padding: '32px' }}>
        <div style={{ fontSize: '4rem', marginBottom: '16px' }}>✅</div>
        <h3 style={{ fontSize: '1.4rem', fontWeight: 800, color: 'var(--color-success)', marginBottom: '8px' }}>
          Video Call Practice Complete!
        </h3>
        <p style={{ fontSize: '1.05rem', color: 'var(--color-text-muted)', marginBottom: '8px' }}>
          Call duration: {formatTime(callDuration)}
        </p>
        <p style={{ fontSize: '1rem', color: 'var(--color-text-muted)', marginBottom: '20px' }}>
          You learned: Start a call, mute/unmute, turn camera on/off, and end a call.
        </p>
        <button onClick={onComplete} className="btn btn-success">
          Back to Practice Zone
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '500px', margin: '0 auto' }}>
      {/* Video call simulation frame */}
      <div style={{
        backgroundColor: '#1a1a2e', borderRadius: '20px', overflow: 'hidden',
        position: 'relative', minHeight: '400px', display: 'flex',
        flexDirection: 'column', alignItems: 'center', justifyContent: 'center'
      }}>
        {/* Remote person / placeholder */}
        <div style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px'
        }}>
          <div style={{
            width: '120px', height: '120px', borderRadius: '50%',
            backgroundColor: '#16213e', display: 'flex', alignItems: 'center',
            justifyContent: 'center', border: callActive ? '4px solid #4ade80' : '4px solid #666'
          }}>
            <User size={60} color={callActive ? '#4ade80' : '#666'} />
          </div>
          <span style={{ color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>
            Priya (Daughter)
          </span>
          {callActive ? (
            <span style={{ color: '#4ade80', fontSize: '0.95rem' }}>
              🟢 Connected — {formatTime(callDuration)}
            </span>
          ) : (
            <span style={{ color: '#888', fontSize: '0.95rem' }}>
              Tap Call to start
            </span>
          )}
        </div>

        {/* Self-view preview */}
        {callActive && (
          <div style={{
            position: 'absolute', top: '12px', right: '12px',
            width: '100px', height: '130px', borderRadius: '14px',
            backgroundColor: cameraOn ? '#2d3748' : '#000',
            border: '2px solid #fff', display: 'flex',
            alignItems: 'center', justifyContent: 'center'
          }}>
            {cameraOn ? (
              <User size={36} color="#a0aec0" />
            ) : (
              <VideoOff size={28} color="#888" />
            )}
            <span style={{
              position: 'absolute', bottom: '4px', left: '0', right: '0',
              textAlign: 'center', fontSize: '0.65rem', color: '#fff'
            }}>
              {cameraOn ? 'You' : 'Camera Off'}
            </span>
          </div>
        )}

        {/* Practice mode badge */}
        <div style={{
          position: 'absolute', top: '12px', left: '12px',
          backgroundColor: '#fbbf24', color: '#000', padding: '4px 10px',
          borderRadius: '12px', fontSize: '0.75rem', fontWeight: 800
        }}>
          🎓 PRACTICE MODE
        </div>

        {/* Call controls bar */}
        <div style={{
          position: 'absolute', bottom: '20px', left: '0', right: '0',
          display: 'flex', justifyContent: 'center', gap: '16px'
        }}>
          {!callActive ? (
            <button
              onClick={handleStartCall}
              style={{
                width: '70px', height: '70px', borderRadius: '50%',
                backgroundColor: '#22c55e', border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 15px rgba(34,197,94,0.4)'
              }}
              aria-label="Start video call"
            >
              <Phone size={30} color="#fff" />
            </button>
          ) : (
            <>
              <button
                onClick={handleToggleMic}
                style={{
                  width: '56px', height: '56px', borderRadius: '50%',
                  backgroundColor: micOn ? '#374151' : '#ef4444',
                  border: '2px solid #fff', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
                aria-label={micOn ? 'Mute microphone' : 'Unmute microphone'}
              >
                {micOn ? <Mic size={24} color="#fff" /> : <MicOff size={24} color="#fff" />}
              </button>

              <button
                onClick={handleEndCall}
                style={{
                  width: '70px', height: '70px', borderRadius: '50%',
                  backgroundColor: '#ef4444', border: 'none', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  boxShadow: '0 4px 15px rgba(239,68,68,0.4)'
                }}
                aria-label="End call"
              >
                <PhoneOff size={30} color="#fff" />
              </button>

              <button
                onClick={handleToggleCamera}
                style={{
                  width: '56px', height: '56px', borderRadius: '50%',
                  backgroundColor: cameraOn ? '#374151' : '#ef4444',
                  border: '2px solid #fff', cursor: 'pointer',
                  display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}
                aria-label={cameraOn ? 'Turn off camera' : 'Turn on camera'}
              >
                {cameraOn ? <Video size={24} color="#fff" /> : <VideoOff size={24} color="#fff" />}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Step instruction */}
      {guided && currentStepData && (
        <div style={{
          backgroundColor: '#fff3cd', padding: '14px 16px', marginTop: '14px',
          borderRadius: '14px', display: 'flex', alignItems: 'flex-start', gap: '10px',
          border: '2px solid #ffc107'
        }}>
          <Lightbulb size={22} color="#b45309" style={{ flexShrink: 0, marginTop: '2px' }} />
          <div>
            <p style={{ fontWeight: 700, fontSize: '1rem', color: '#92400e' }}>
              {currentStepData.instruction}
            </p>
            {currentStepData.hint && (
              <p style={{ fontSize: '0.9rem', color: '#b45309', marginTop: '4px' }}>
                💡 {currentStepData.hint}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
