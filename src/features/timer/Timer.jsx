import React, { useState, useEffect, useRef } from 'react';

export default function Timer({ onFinishSession, onGoHome }) {
  const [placeName, setPlaceName] = useState('');
  const [todo, setTodo] = useState('');

  // 시, 분, 초 입력 상태
  const [hours, setHours] = useState('00');
  const [minutes, setMinutes] = useState('30');
  const [seconds, setSeconds] = useState('00');

  // 타이머 실행 상태
  const [isStarted, setIsStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [totalDuration, setTotalDuration] = useState(30 * 60);
  const [timeLeft, setTimeLeft] = useState(30 * 60);
  const [showDetail, setShowDetail] = useState(false); // 상세 정보 토글

  // 카카오 지도 관련 상태
  const [searchResults, setSearchResults] = useState([]);
  const [showDropdown, setShowDropdown] = useState(false);
  const [showMapModal, setShowMapModal] = useState(false);

  const timerRef = useRef(null);
  const mapContainerRef = useRef(null);
  const kakaoMapRef = useRef(null);
  const markerRef = useRef(null);

  // 카운트다운 로직
  useEffect(() => {
    if (isStarted && !isPaused) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            if (window.confirm('타이머가 종료되었습니다. 기록 화면으로 이동하시겠습니까?')) {
              handleComplete();
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [isStarted, isPaused, totalDuration, placeName, todo]);

  // 카카오 키워드 검색
  const handleSearchPlaces = () => {
    if (!placeName.trim()) {
      alert('검색할 장소명을 입력하세요.');
      return;
    }
    if (!window.kakao || !window.kakao.maps || !window.kakao.maps.services) {
      alert('카카오맵 API를 로드 중입니다.');
      return;
    }

    const ps = new window.kakao.maps.services.Places();
    ps.keywordSearch(placeName, (data, status) => {
      if (status === window.kakao.maps.services.Status.OK) {
        setSearchResults(data);
        setShowDropdown(true);
      } else if (status === window.kakao.maps.services.Status.ZERO_RESULT) {
        alert('검색 결과가 없습니다.');
      } else {
        alert('장소 검색 중 오류가 발생했습니다.');
      }
    });
  };

  // 카카오 맵 모달
  useEffect(() => {
    if (showMapModal && mapContainerRef.current) {
      const { kakao } = window;
      if (!kakao || !kakao.maps) return;

      const container = mapContainerRef.current;
      const options = {
        center: new kakao.maps.LatLng(37.5665, 126.9780),
        level: 3
      };
      const map = new kakao.maps.Map(container, options);
      kakaoMapRef.current = map;

      const geocoder = new kakao.maps.services.Geocoder();
      const marker = new kakao.maps.Marker({
        position: map.getCenter(),
        map: map
      });
      markerRef.current = marker;

      kakao.maps.event.addListener(map, 'click', (mouseEvent) => {
        const latlng = mouseEvent.latLng;
        marker.setPosition(latlng);

        geocoder.coord2Address(latlng.getLng(), latlng.getLat(), (result, status) => {
          if (status === kakao.maps.services.Status.OK) {
            const addr = result[0].road_address
              ? result[0].road_address.address_name
              : result[0].address.address_name;
            setPlaceName(addr);
          }
        });
      });
    }
  }, [showMapModal]);

  const handleTimeBlur = (setter, value, max = 59) => {
    let num = parseInt(value, 10);
    if (isNaN(num) || num < 0) num = 0;
    if (num > max) num = max;
    setter(String(num).padStart(2, '0'));
  };

  const handleStart = () => {
    if (!placeName.trim()) {
      alert('집중 장소를 입력해주세요.');
      return;
    }
    const totalSec = (parseInt(hours, 10) || 0) * 3600 + (parseInt(minutes, 10) || 0) * 60 + (parseInt(seconds, 10) || 0);
    if (totalSec <= 0) {
      alert('집중 시간을 1초 이상 설정해주세요.');
      return;
    }
    setTotalDuration(totalSec);
    setTimeLeft(totalSec);
    setIsStarted(true);
    setIsPaused(false);
    setShowDetail(false);
  };

  const handleFinish = () => {
    setIsPaused(true);
    if (window.confirm('정말 종료하시겠습니까?')) {
      handleComplete();
    } else {
      setIsPaused(false);
    }
  };

  const handleComplete = () => {
    clearInterval(timerRef.current);
    const targetMin = Math.round(totalDuration / 60) || 1;
    onFinishSession({
      placeName,
      targetMinutes: targetMin,
      todo: todo.trim() || 'Task'
    });
  };

  const formatTime = (sec) => {
    const h = String(Math.floor(sec / 3600)).padStart(2, '0');
    const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `${h} : ${m} : ${s}`;
  };

  // 구글 타이머 남은 비율 계산 (0 ~ 360도)
  const remainingDeg = totalDuration > 0 ? (timeLeft / totalDuration) * 360 : 0;

  return (
    <div className="entry-viewport">
      {/* 1. 좌측 상단 미니 로고 */}
      <div className="side-logo-wrap" onClick={onGoHome} title="홈으로 이동">
        <img src="/assets/detox-logo.png" alt="Mini Logo" className="mini-logo" />
      </div>

      {/* 2. 네이비 테두리 메인 프레임 */}
      <div className="entry-main-frame">
        {!isStarted ? (
          /* [Step 1-A] 타이머 설정 화면 */
          <div className="entry-content">
            <div className="place-input-row">
              <div className="input-search-wrapper">
                <input
                  type="text"
                  className="figma-input place-input"
                  placeholder="장소를 입력하세요"
                  value={placeName}
                  onChange={(e) => {
                    setPlaceName(e.target.value);
                    setShowDropdown(false);
                  }}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearchPlaces()}
                />
                {showDropdown && searchResults.length > 0 && (
                  <ul className="search-dropdown">
                    {searchResults.map((item) => (
                      <li
                        key={item.id}
                        onClick={() => {
                          setPlaceName(item.place_name);
                          setShowDropdown(false);
                        }}
                      >
                        <strong>{item.place_name}</strong>
                        <span>{item.road_address_name || item.address_name}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              <button className="entry-search-btn" onClick={handleSearchPlaces}>
                장소 검색
              </button>

              <button
                className="map-icon-btn"
                onClick={() => setShowMapModal(true)}
                title="지도에서 위치 직접 선택"
              >
                <svg width="18" height="22" viewBox="0 0 18 22" fill="none">
                  <path d="M9 0C4.03 0 0 4.03 0 9C0 15.25 9 22 9 22C9 22 18 15.25 18 9C18 4.03 13.97 0 9 0ZM9 12.5C7.07 12.5 5.5 10.93 5.5 9C5.5 7.07 7.07 5.5 9 5.5C10.93 5.5 12.5 7.07 12.5 9C12.5 10.93 10.93 12.5 9 12.5Z" fill="#C84B4B"/>
                </svg>
              </button>
            </div>

            <div className="task-input-wrapper">
              <input
                type="text"
                className="figma-pure-task"
                placeholder="Task"
                value={todo}
                onChange={(e) => setTodo(e.target.value)}
              />
            </div>

            <div className="time-picker-dashed-box">
              <div className="time-direct-inputs">
                <input
                  type="text"
                  maxLength="2"
                  value={hours}
                  onChange={(e) => setHours(e.target.value.replace(/[^0-9]/g, ''))}
                  onBlur={(e) => handleTimeBlur(setHours, e.target.value, 99)}
                  className="time-part-input"
                />
                <span className="time-colon">:</span>
                <input
                  type="text"
                  maxLength="2"
                  value={minutes}
                  onChange={(e) => setMinutes(e.target.value.replace(/[^0-9]/g, ''))}
                  onBlur={(e) => handleTimeBlur(setMinutes, e.target.value, 59)}
                  className="time-part-input"
                />
                <span className="time-colon">:</span>
                <input
                  type="text"
                  maxLength="2"
                  value={seconds}
                  onChange={(e) => setSeconds(e.target.value.replace(/[^0-9]/g, ''))}
                  onBlur={(e) => handleTimeBlur(setSeconds, e.target.value, 59)}
                  className="time-part-input"
                />
              </div>
            </div>

            <div className="bottom-btn-row">
              <button className="pill-action-btn" onClick={handleStart}>
                시작하기
              </button>
            </div>
          </div>
        ) : (
          /* [Step 1-B] 구글 비주얼 타이머 구동 화면 (피그마 Desktop - 4) */
          <div className="running-canvas">
            {/* 좌측 상세 정보 토글 영역 */}
            <div className="detail-panel-wrap">
              <button
                className="detail-toggle-label"
                onClick={() => setShowDetail(!showDetail)}
              >
                상세 정보 {showDetail ? '▴' : '▾'}
              </button>

              {showDetail && (
                <div className="detail-card-box">
                  <div className="detail-item">
                    {/* 위치 아이콘 */}
                    <span className="detail-icon pin">
                      <svg width="14" height="18" viewBox="0 0 18 22" fill="none">
                        <path d="M9 0C4.03 0 0 4.03 0 9C0 15.25 9 22 9 22C9 22 18 15.25 18 9C18 4.03 13.97 0 9 0ZM9 12.5C7.07 12.5 5.5 10.93 5.5 9C5.5 7.07 7.07 5.5 9 5.5C10.93 5.5 12.5 7.07 12.5 9C12.5 10.93 10.93 12.5 9 12.5Z" fill="#D9534F"/>
                      </svg>
                    </span>
                    <span className="detail-text">{placeName}</span>
                  </div>

                  <div className="detail-item">
                    {/* 메모/할일 아이콘 */}
                    <span className="detail-icon memo">
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="#E6A23C">
                        <path d="M19 3H5C3.9 3 3 3.9 3 5V19C3 20.1 3.9 21 5 21H19C20.1 21 21 20.1 21 19V5C21 3.9 20.1 3 19 3ZM14 17H7V15H14V17ZM17 13H7V11H17V13ZM17 9H7V7H17V9Z"/>
                      </svg>
                    </span>
                    <span className="detail-text">{todo.trim() || 'Task'}</span>
                  </div>
                </div>
              )}
            </div>

            {/* 원형 시각 타이머 (Google Visual Timer) */}
            <div className="google-timer-container">
              <div
                className="google-timer-pie"
                style={{
                  background: `conic-gradient(#D66D67 0deg ${remainingDeg}deg, #E2E1DC ${remainingDeg}deg 360deg)`
                }}
              >
                {/* 중앙 텍스트 알약 바 */}
                <div className="timer-center-badge">
                  {formatTime(timeLeft)}
                </div>
              </div>
            </div>

            {/* 하단 컨트롤 알약 버튼 */}
            <div className="running-btn-group">
              {!isPaused ? (
                <button className="pill-pause-btn" onClick={() => setIsPaused(true)}>
                  일시 정지
                </button>
              ) : (
                <button className="pill-resume-btn" onClick={() => setIsPaused(false)}>
                  다시 시작
                </button>
              )}
              <button className="pill-finish-btn" onClick={handleFinish}>
                종료하기
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 카카오 지도 팝업 */}
      {showMapModal && (
        <div className="modal-backdrop" onClick={() => setShowMapModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h3>지도에서 위치 클릭</h3>
            <p className="modal-desc">지도를 클릭하면 해당 주소가 한국어로 자동 입력됩니다.</p>
            <div ref={mapContainerRef} style={{ width: '100%', height: '300px', borderRadius: '8px' }}></div>
            <div className="modal-footer">
              <span className="selected-address-text">선택: <strong>{placeName || '지도를 클릭해주세요'}</strong></span>
              <button className="pill-action-btn" onClick={() => setShowMapModal(false)}>
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}