import React, { useState } from 'react';
import Timer from './features/timer/Timer';
import Reflection from './features/reflection/Reflection';
import Passport from './features/passport/Passport';
import './App.css';

export default function App() {
  const [currentStep, setCurrentStep] = useState('HOME');
  const [currentSessionData, setCurrentSessionData] = useState(null);

  const startNewSession = (session) => {
    setCurrentSessionData(session);
    setCurrentStep('REFLECTION');
  };

  return (
    <div className="app-viewport">
      {currentStep === 'HOME' && (
        <div className="center-container home-container">
          <div className="home-logo-box">
            <img src="/assets/detox-logo.png" alt="DETOX-PORT LOGO" className="brand-logo" />
            <div className="home-action-group">
              {/* 버튼 순서 변경: 피그마 시안대로 여권 확인하기를 왼쪽으로 */}
              <button className="stamp-sub-btn" onClick={() => setCurrentStep('PASSPORT')}>
                여권 확인하기
              </button>
              <button className="primary-btn" onClick={() => setCurrentStep('TIMER')}>
                입국 시작하기
              </button>
            </div>
          </div>
        </div>
      )}

      {currentStep === 'TIMER' && (
        <Timer
          onFinishSession={startNewSession}
          onGoHome={() => setCurrentStep('HOME')}
        />
      )}

      {currentStep === 'REFLECTION' && (
        <Reflection
          sessionData={currentSessionData}
          onCompleteReflection={() => setCurrentStep('PASSPORT')}
        />
      )}

      {currentStep === 'PASSPORT' && (
        <Passport
          onNewSession={() => setCurrentStep('TIMER')}
          onGoHome={() => setCurrentStep('HOME')}
        />
      )}
    </div>
  );
}