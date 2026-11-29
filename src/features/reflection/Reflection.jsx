import React, { useState } from 'react';
import { stampStorage } from '../../services/stampStorage';

const MOTIVATION_QUOTES = [
  "자율적인 몰입이 당신만의 여권을 채워갑니다.",
  "완벽하지 않아도 괜찮습니다. 자리에 머문 시간이 성장의 증거입니다.",
  "도착지에 다다르지 않아도, 항해 자체로 의미가 있습니다.",
  "디지털 세계를 벗어나 나만의 궤도를 회복했습니다."
];

export default function Reflection({ sessionData, onCompleteReflection, onGoHome }) {
  const [focusRate, setFocusRate] = useState(70);
  const [reflectionText, setReflectionText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentQuote, setCurrentQuote] = useState('');

  const handleSubmit = () => {
    const randomQuote = MOTIVATION_QUOTES[Math.floor(Math.random() * MOTIVATION_QUOTES.length)];
    setCurrentQuote(randomQuote);
    setIsSubmitting(true);

    stampStorage.add({
      placeName: sessionData?.placeName || '미지정 장소',
      targetMinutes: sessionData?.targetMinutes || 0,
      todo: sessionData?.todo || 'Task',
      focusRate,
      reflectionText
    });

    // 로딩 모달 2초 노출 후 다음 단계로 이동
    setTimeout(() => {
      onCompleteReflection();
    }, 3500);
  };

  return (
    <div className="entry-viewport">
      {/* 1. 좌측 상단 미니 로고 */}
      <div className="side-logo-wrap" onClick={onGoHome} title="홈으로 이동">
        <img src="/assets/detox-logo.png" alt="Mini Logo" className="mini-logo" />
      </div>

      {/* 2. 네이비 테두리 메인 프레임 (심사 중일 때 클래스 추가) */}
      <div className={`entry-main-frame reflection-frame ${isSubmitting ? 'frame-blurred' : ''}`}>
        <div className="reflection-content">
          <h2 className="reflection-title">입국 심사 및 성찰</h2>

          {/* 장소 / 시간 / 할 일 요약 카드 */}
          <div className="reflection-summary-card">
            <div className="summary-row">
              <span className="summary-icon">
                <svg width="15" height="18" viewBox="0 0 18 22" fill="none">
                  <path d="M9 0C4.03 0 0 4.03 0 9C0 15.25 9 22 9 22C9 22 18 15.25 18 9C18 4.03 13.97 0 9 0ZM9 12.5C7.07 12.5 5.5 10.93 5.5 9C5.5 7.07 7.07 5.5 9 5.5C10.93 5.5 12.5 7.07 12.5 9C12.5 10.93 10.93 12.5 9 12.5Z" fill="#C84B4B"/>
                </svg>
              </span>
              <span className="summary-text place-name">{sessionData?.placeName || '미지정 장소'}</span>
            </div>
            <div className="summary-row">
              <span className="summary-icon">
                <svg width="16" height="16" viewBox="0 0 512 512" fill="none">
                  <circle cx="256" cy="256" r="236" fill="#111111" />
                  <path d="M256 128V264L328 336" stroke="#FFFFFF" strokeWidth="48" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              </span>
              <span className="summary-text">{sessionData?.targetMinutes || 0}분 집중 세션 완료</span>
            </div>
            <div className="summary-row">
              <span className="summary-icon">
                <svg width="16" height="16" viewBox="0 0 512 512" fill="none">
                  <path d="M96 32H416C451.343 32 480 60.6569 480 96V304H392C343.399 304 304 343.399 304 392V480H96C60.6569 480 32 451.343 32 416V96C32 60.6569 60.6569 32 96 32Z" fill="#FBC02D"/>
                  <path d="M304 392C304 343.399 343.399 304 392 304H480L304 480V392Z" fill="#F57C00"/>
                </svg>
              </span>
              <span className="summary-text">{sessionData?.todo || 'Task'}</span>
            </div>
          </div>

          {/* 집중도 슬라이더 */}
          <div className="reflection-form-group">
            <div className="slider-header-row">
              <label>집중도 자가 평가</label>
              <span className="focus-rate-num">{focusRate}%</span>
            </div>

            <div className="minimal-slider-wrap">
              <input
                type="range"
                min="0"
                max="100"
                step="10"
                value={focusRate}
                onChange={(e) => setFocusRate(Number(e.target.value))}
                className="flat-track-slider"
                style={{
                  background: `linear-gradient(to right, #2b3f5c 0%, #2b3f5c ${focusRate}%, #dedede ${focusRate}%, #dedede 100%)`
                }}
              />
            </div>

            <div className="rate-status-tip">
              {focusRate >= 60 ? (
                <span className="status-approved">🟢 60% 이상 달성: 여권 입국 도장(APPROVED)이 발급됩니다.</span>
              ) : (
                <span className="status-normal">⚪ 60% 미만: 일반 집중 로그로 저장됩니다.</span>
              )}
            </div>
          </div>

          {/* 한 줄 성찰 */}
          <div className="reflection-form-group">
            <label>한 줄 성찰</label>
            <textarea
              className="reflection-textarea"
              placeholder="오늘의 집중 과정과 몰입 순간은 어떠셨나요?"
              value={reflectionText}
              onChange={(e) => setReflectionText(e.target.value)}
              rows="3"
            />
          </div>

          {/* 기록 완료 버튼 */}
          <div className="reflection-btn-wrap">
            <button
              className="pill-action-btn reflection-submit-btn"
              onClick={handleSubmit}
            >
              기록 완료
            </button>
          </div>
        </div>
      </div>

      {/* 3. 단독 로딩 팝업 모달 */}
      {isSubmitting && (
        <div className="judging-modal-backdrop">
          <div className="judging-popup-card">
            <div className="airplane-pulse-icon">✈️</div>
            <h3 className="judging-title">입국 심사 중입니다...</h3>

            {/* 왼쪽 세로줄 인용구 박스 */}
            <div className="judging-quote-box">
              <p className="judging-quote">{currentQuote}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}