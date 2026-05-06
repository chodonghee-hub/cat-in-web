import React from 'react';
import { useChromeStorage } from '../hooks/useChromeStorage';
import type { CatVariant, CatMode } from '../types';
import './popup.css';

const VARIANTS: { key: CatVariant; label: string; img: string }[] = [
  { key: 'CALICO', label: '삼색', img: 'assets/cats/calico_cat.png' },
  { key: 'BLACK', label: '검정', img: 'assets/cats/black_cat.png' },
  { key: 'GRAY', label: '회색', img: 'assets/cats/gray_cat.png' },
];

const LOCKED_VARIANTS: CatVariant[] = ['BLACK', 'GRAY'];

export const Popup: React.FC = () => {
  const { settings, loading, updateSettings } = useChromeStorage();

  if (loading) {
    return <div style={{ padding: 20, textAlign: 'center', color: '#aaa' }}>불러오는 중...</div>;
  }

  return (
    <div>
      <div className="popup-header">🐾 Web-Roaming Cat</div>

      <div className="popup-section">
        <div className="section-label">고양이 종류</div>
        <div className="variant-grid">
          {VARIANTS.map(({ key, label, img }) => {
            const isLocked = LOCKED_VARIANTS.includes(key);
            return (
              <button
                key={key}
                className={`variant-card${settings.variant === key ? ' selected' : ''}${isLocked ? ' locked' : ''}`}
                onClick={() => {
                  if (isLocked) {
                    alert('현재는 선택할 수 없습니다.');
                    return;
                  }
                  updateSettings({ variant: key });
                }}
              >
                <img src={img} alt={label} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="popup-section">
        <div className="section-label">속도</div>
        <div className="speed-row">
          <span className="speed-icon">🐢</span>
          <input
            type="range"
            min={0.5}
            max={2.0}
            step={0.1}
            value={settings.speedMultiplier}
            onChange={(e) => updateSettings({ speedMultiplier: parseFloat(e.target.value) })}
          />
          <span className="speed-icon">🐇</span>
          <span className="speed-value">{settings.speedMultiplier.toFixed(1)}×</span>
        </div>
      </div>

      <div className="popup-section">
        <div className="section-label">행동 모드</div>
        <div className="mode-group">
          {([['flee', '😱', '도망 모드'], ['follow', '😺', '쫓아오기']] as [CatMode, string, string][]).map(([mode, icon, label]) => (
            <button
              key={mode}
              className={`mode-btn${settings.catMode === mode ? ' selected' : ''}`}
              onClick={() => updateSettings({ catMode: mode })}
            >
              <span className="mode-icon">{icon}</span>
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="popup-section">
        <div className="toggle-row">
          <span>모든 페이지에서 고양이 표시</span>
          <label className="toggle">
            <input
              type="checkbox"
              checked={settings.enabled}
              onChange={(e) => updateSettings({ enabled: e.target.checked })}
            />
            <span className="toggle-slider" />
          </label>
        </div>
      </div>
    </div>
  );
};
