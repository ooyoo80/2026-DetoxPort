import React, { useState, useEffect } from 'react';
import { stampStorage } from '../../services/stampStorage';

export default function Passport({ onNewSession, onGoHome }) {
  const [stamps, setStamps] = useState([]);
  const [filterDate, setFilterDate] = useState('');
  const [filterCategory, setFilterCategory] = useState('all'); // 장소 필터 상태
  const [selectedStamp, setSelectedStamp] = useState(null);

  useEffect(() => {
    setStamps(stampStorage.getAll());
  }, []);

  // 장소 키워드 판별 함수
  const getPlaceCategory = (placeName = '') => {
    const name = placeName.toLowerCase();
    if (name.includes('카페') || name.includes('스벅') || name.includes('스타벅스') || name.includes('투썸') || name.includes('커피')) {
      return 'cafe';
    }
    if (name.includes('도서관') || name.includes('독서실') || name.includes('열람실') || name.includes('스터디카페') || name.includes('스카')) {
      return 'library';
    }
    if (name.includes('학교') || name.includes('관') || name.includes('강의실') || name.includes('캠퍼스') || name.includes('랩')) {
      return 'campus';
    }
    return 'default';
  };

  const getCategoryBadge = (category) => {
    switch (category) {
      case 'cafe':
        return { icon: '☕', label: 'CAFE' };
      case 'library':
        return { icon: '📚', label: 'LIBRARY' };
      case 'campus':
        return { icon: '🏛️', label: 'CAMPUS' };
      default:
        return { icon: '📍', label: 'SPOT' };
    }
  };

  // 날짜와 장소 카테고리 필터링 로직
  const filteredStamps = stamps.filter((item) => {
    const matchesDate = filterDate ? item.createdAt?.startsWith(filterDate) : true;
    const category = getPlaceCategory(item.placeName);
    const matchesCategory = filterCategory === 'all' ? true : category === filterCategory;
    return matchesDate && matchesCategory;
  });

  const isStampApproved = (stamp) => Boolean(stamp.isSuccess) || Number(stamp.focusRate) >= 60;
  const successCount = stamps.filter(isStampApproved).length;

  const handleDeleteStamp = (id) => {
    if (window.confirm('정말 이 입국 기록을 삭제하시겠습니까?')) {
      const updated = stampStorage.remove(id);
      setStamps(updated);
      setSelectedStamp(null);
    }
  };

  return (
    <div className="entry-viewport">
      {/* 1. 좌측 상단 미니 로고 */}
      <div className="side-logo-wrap" onClick={onGoHome} title="홈으로 이동">
        <img src="/assets/detox-logo.png" alt="Mini Logo" className="mini-logo" />
      </div>

      {/* 2. 고정 프레임 */}
      <div className="entry-main-frame passport-main-frame">
        {/* 상단 컨트롤 바 */}
        <div className="passport-header-bar">
          <div className="passport-title-wrap">
            <h2 className="archive-title">PASSPORT ARCHIVE</h2>
            <div className="passport-badge">
              성공 도장 <strong>{successCount}</strong> / 총 <strong>{stamps.length}</strong>
            </div>
          </div>
          
          <button className="pill-action-btn passport-action-btn" onClick={onNewSession}>
            새 입국 시작
          </button>
        </div>

        {/* 💡 깔끔해진 필터 영역 (날짜 + 장소 드롭다운) */}
        <div className="passport-filter-row">
          <div className="filter-group">
            <span className="filter-label">날짜:</span>
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="passport-date-input"
            />
          </div>

          <div className="filter-group">
            <span className="filter-label">장소:</span>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="passport-select-box"
            >
              <option value="all">전체 장소</option>
              <option value="cafe">☕ 카페</option>
              <option value="library">📚 도서관</option>
              <option value="campus">🏛️ 캠퍼스</option>
            </select>
          </div>

          {(filterDate || filterCategory !== 'all') && (
            <button className="filter-clear-btn" onClick={() => { setFilterDate(''); setFilterCategory('all'); }}>
              필터 초기화
            </button>
          )}
        </div>

        {/* 도장 리스트 영역 */}
        <div className="passport-scroll-container">
          {filteredStamps.length === 0 ? (
            <div className="empty-archive-box">
              <p>조건에 일치하는 입국 기록이 없습니다.</p>
            </div>
          ) : (
            <div className="passport-stamp-grid">
              {filteredStamps.map((stamp) => {
                const category = getPlaceCategory(stamp.placeName);
                const badge = getCategoryBadge(category);
                const approved = isStampApproved(stamp);

                return (
                  <div
                    key={stamp.id}
                    className={`archive-stamp-card stamp-cat-${category} ${
                      approved ? 'approved-stamp' : 'standard-stamp'
                    }`}
                    onClick={() => setSelectedStamp(stamp)}
                  >
                    <div className="stamp-inner-border">
                      <div className="stamp-category-tag">
                        <span className="cat-icon">{badge.icon}</span>
                        <span className="cat-label">{badge.label}</span>
                      </div>
                      <span className="stamp-place-name">{stamp.placeName}</span>
                      <span className="stamp-rate-val">{stamp.focusRate}%</span>
                      <span className="stamp-date-tag">
                        {stamp.createdAt ? stamp.createdAt.slice(5, 10) : ''}
                      </span>
                      <span className="stamp-status-chip">
                        {approved ? 'APPROVED' : 'RECORDED'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
      
      {/* 상세 모달 */}
      {selectedStamp && (
        <div className="judging-modal-backdrop" onClick={() => setSelectedStamp(null)}>
          <div className="passport-detail-modal" onClick={(e) => e.stopPropagation()}>
            <div className="passport-modal-header">
              <span className="modal-stamp-badge">
                {(selectedStamp.isSuccess || Number(selectedStamp.focusRate) >= 60) ? 'APPROVED' : 'RECORDED'}
              </span>
              <h3 className="passport-modal-title">입국 기록 상세</h3>
            </div>

            <div className="passport-detail-card">
              <div className="detail-row">
                <span className="detail-label">장소</span>
                <span className="detail-value highlight">{selectedStamp.placeName}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">할 일</span>
                <span className="detail-value">{selectedStamp.todo}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">집중 시간</span>
                <span className="detail-value">{selectedStamp.targetMinutes}분 세션</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">집중도</span>
                <span className="detail-value rate">{selectedStamp.focusRate}%</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">일시</span>
                <span className="detail-value date">
                  {selectedStamp.createdAt
                    ? new Date(selectedStamp.createdAt).toLocaleString('ko-KR', {
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit'
                      })
                    : '-'}
                </span>
              </div>
            </div>

            <div className="passport-reflection-box">
              <span className="reflection-label">성찰 메모</span>
              <p className="reflection-quote-text">
                {selectedStamp.reflectionText ? `"${selectedStamp.reflectionText}"` : '남긴 성찰 기록이 없습니다.'}
              </p>
            </div>

            <div className="modal-btn-wrap modal-footer-row">
              <button 
                className="pill-action-btn modal-delete-btn" 
                onClick={() => handleDeleteStamp(selectedStamp.id)}
              >
                기록 삭제
              </button>
              <button 
                className="pill-action-btn modal-close-btn" 
                onClick={() => setSelectedStamp(null)}
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}