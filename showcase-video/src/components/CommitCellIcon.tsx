import React from "react";
import type { NoelPresetId, TetPresetId } from "../data/presets";

export const NoelCellIcon: React.FC<{
  readonly presetId: NoelPresetId;
  readonly level: 3 | 4;
  readonly isHoliday?: boolean;
  readonly size: number;
}> = ({ presetId, level, isHoliday, size }) => {
  if (isHoliday) {
    return (
      <svg width={size} height={size} viewBox="0 0 12 12">
        <polygon
          points="6,0.9 7.3,4.2 11,4.5 8.1,6.9 9,10.5 6,8.6 3,10.5 3.9,6.9 1,4.5 4.7,4.2"
          fill="#fde047"
        />
      </svg>
    );
  }

  if (presetId === "evergreen") {
    if (level === 4) {
      return (
        <svg width={size} height={size} viewBox="0 0 12 12">
          <path d="M6 3 C4.4 0.8 2.8 2.2 4.6 3.2 Z" fill="#fef9c3" />
          <path d="M6 3 C7.6 0.8 9.2 2.2 7.4 3.2 Z" fill="#fef9c3" />
          <rect x="1.4" y="4.8" width="9.2" height="6.4" rx="1.2" fill="#0d9488" />
          <rect x="0.8" y="3" width="10.4" height="2.4" rx="0.8" fill="#2dd4bf" />
          <rect x="1.4" y="5.3" width="9.2" height="0.8" fill="rgba(0,0,0,0.22)" />
          <rect x="5.2" y="3" width="1.6" height="8.2" fill="#fef08a" />
          <circle cx="6" cy="3.1" r="0.95" fill="#fbbf24" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 12 12">
        <circle cx="6" cy="6" r="3.6" fill="#fde047" opacity="0.28" />
        <circle cx="6" cy="6" r="2.1" fill="#fef08a" opacity="0.95" />
      </svg>
    );
  }

  if (presetId === "nordic") {
    if (level === 4) {
      return (
        <svg width={size} height={size} viewBox="0 0 12 12">
          <polygon points="6,1.2 10.8,6 6,10.8 1.2,6" fill="rgba(255,255,255,0.28)" />
          <path
            d="M6 1.8V10.2M2.3 3.9L9.7 8.1M9.7 3.9L2.3 8.1"
            stroke="#ffffff"
            strokeWidth="1.05"
            strokeLinecap="round"
          />
          <circle cx="6" cy="6" r="1.25" fill="#e0f2fe" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 12 12">
        <path
          d="M6 2.4V9.6M2.4 6H9.6M3.5 3.5L8.5 8.5M8.5 3.5L3.5 8.5"
          stroke="rgba(240,249,255,0.85)"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  // Snow Village Windows
  if (level === 4) {
    return (
      <svg width={size} height={size} viewBox="0 0 12 12">
        <rect x="0.8" y="0.8" width="10.4" height="10.4" rx="1.6" fill="#f59e0b" />
        <rect x="1.8" y="1.8" width="3.7" height="3.6" rx="0.5" fill="#fef9c3" />
        <rect x="6.5" y="1.8" width="3.7" height="3.6" rx="0.5" fill="#fef08a" />
        <rect x="1.8" y="6.3" width="3.7" height="3.5" rx="0.5" fill="#fde047" />
        <rect x="6.5" y="6.3" width="3.7" height="3.5" rx="0.5" fill="#fef08a" />
        <rect x="0.6" y="10.2" width="10.8" height="1.5" rx="0.7" fill="#f1f5f9" />
      </svg>
    );
  }
  return (
    <svg width={size} height={size} viewBox="0 0 12 12">
      <line x1="6" y1="1.5" x2="6" y2="10.5" stroke="rgba(69,26,3,0.48)" strokeWidth="1" />
      <line x1="1.5" y1="6" x2="10.5" y2="6" stroke="rgba(69,26,3,0.48)" strokeWidth="1" />
    </svg>
  );
};

export const TetCellIcon: React.FC<{
  readonly presetId: TetPresetId;
  readonly level: 3 | 4;
  readonly isHoliday?: boolean;
  readonly size: number;
}> = ({ presetId, level, isHoliday, size }) => {
  if (isHoliday) {
    return (
      <svg width={size} height={size} viewBox="0 0 12 12">
        <circle cx="6" cy="6" r="4.8" fill="#f59e0b" />
        <circle cx="6" cy="6" r="4" fill="#fde047" />
        <circle cx="6" cy="6" r="3.1" fill="none" stroke="#d97706" strokeWidth="0.6" />
        <rect x="4.5" y="4.5" width="3" height="3" rx="0.4" fill="#b91c1c" />
      </svg>
    );
  }

  if (presetId === "mai-vang") {
    if (level === 4) {
      return (
        <svg width={size} height={size} viewBox="0 0 12 12">
          <rect
            x="1.2"
            y="0.7"
            width="9.6"
            height="10.6"
            rx="1.6"
            fill="#ef4444"
            stroke="#fef08a"
            strokeWidth="0.75"
          />
          <path
            d="M1.4 2.2 C3.8 5.2 8.2 5.2 10.6 2.2 L10.6 1.6 C10.6 1.1 10.1 0.8 9.5 0.8 L2.5 0.8 C1.9 0.8 1.4 1.1 1.4 1.6 Z"
            fill="#f87171"
          />
          <path
            d="M1.6 2.6 Q6 5.8 10.4 2.6"
            fill="none"
            stroke="#fef9c3"
            strokeWidth="0.95"
            strokeLinecap="round"
          />
          <circle cx="6" cy="5.5" r="2.15" fill="#facc15" />
          <circle cx="6" cy="5.5" r="1.45" fill="#ffffff" />
          <rect x="5.35" y="4.85" width="1.3" height="1.3" fill="#dc2626" />
          <rect x="2.5" y="9.2" width="7" height="0.9" rx="0.45" fill="#fef08a" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 12 12">
        <circle cx="6" cy="6" r="4.2" fill="#fef9c3" opacity="0.34" />
        <circle cx="6" cy="3.2" r="1.6" fill="#ffffff" />
        <circle cx="8.6" cy="5.1" r="1.6" fill="#fef9c3" />
        <circle cx="7.6" cy="8.2" r="1.6" fill="#ffffff" />
        <circle cx="4.4" cy="8.2" r="1.6" fill="#fef9c3" />
        <circle cx="3.4" cy="5.1" r="1.6" fill="#ffffff" />
        <circle cx="6" cy="6" r="1.2" fill="#ea580c" />
      </svg>
    );
  }

  if (presetId === "dao-xuan") {
    if (level === 4) {
      return (
        <svg width={size} height={size} viewBox="0 0 12 12">
          <circle cx="6" cy="6" r="5" fill="#fda4af" opacity="0.28" />
          <circle cx="6" cy="2.8" r="2.5" fill="#ffffff" />
          <circle cx="9.0" cy="5.0" r="2.5" fill="#ffe4e6" />
          <circle cx="7.8" cy="8.6" r="2.5" fill="#ffffff" />
          <circle cx="4.2" cy="8.6" r="2.5" fill="#fecdd3" />
          <circle cx="3.0" cy="5.0" r="2.5" fill="#ffe4e6" />
          <circle cx="6" cy="6" r="1.8" fill="#f43f5e" />
          <circle cx="6" cy="6" r="1.05" fill="#fef08a" />
          <circle cx="6" cy="4.2" r="0.45" fill="#ffffff" />
          <circle cx="7.6" cy="5.6" r="0.45" fill="#fef08a" />
          <circle cx="4.4" cy="5.6" r="0.45" fill="#fef08a" />
        </svg>
      );
    }
    return (
      <svg width={size} height={size} viewBox="0 0 12 12">
        <circle cx="6" cy="6" r="3.8" fill="#ffffff" opacity="0.34" />
        <circle cx="6" cy="6" r="2.1" fill="#fff1f2" />
        <circle cx="6" cy="6" r="0.85" fill="#fde047" />
      </svg>
    );
  }

  // Hội An Silk Lantern
  if (level === 4) {
    return (
      <svg width={size} height={size} viewBox="0 0 12 12">
        <rect x="3.9" y="0.7" width="4.2" height="1.2" rx="0.45" fill="#fef08a" />
        <ellipse cx="6" cy="5.7" rx="4.7" ry="4.1" fill="#ef4444" stroke="#fde047" strokeWidth="0.5" />
        <ellipse cx="6" cy="5.7" rx="2.9" ry="3.8" fill="#fb923c" />
        <ellipse cx="6" cy="5.7" rx="1.45" ry="3.3" fill="#ffffff" />
        <rect x="4.1" y="9.3" width="3.8" height="1.05" rx="0.4" fill="#fde047" />
        <line
          x1="6"
          y1="10.3"
          x2="6"
          y2="11.7"
          stroke="#fef08a"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return (
    <svg width={size} height={size} viewBox="0 0 12 12">
      <ellipse cx="6" cy="6" rx="3.2" ry="4" fill="none" stroke="rgba(254,240,138,0.68)" strokeWidth="0.9" />
      <circle cx="6" cy="6" r="1.4" fill="#fef08a" opacity="0.9" />
    </svg>
  );
};
