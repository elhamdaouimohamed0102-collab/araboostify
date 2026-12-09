import React from 'react';
import type { PlatformId } from '../../utils/pricing';

export function AraboostifyMark({ className = 'w-8 h-8' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="arb-grad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#6366F1" />
          <stop offset="55%" stopColor="#7C3AED" />
          <stop offset="100%" stopColor="#A855F7" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="36" height="36" rx="10" fill="url(#arb-grad)" />
      <path
        d="M20 9.5L29.5 29H24.6L20 19.2L15.4 29H10.5L20 9.5Z"
        fill="white"
      />
      <path
        d="M16.6 24.5H23.4L25.2 28.2H14.8L16.6 24.5Z"
        fill="rgba(255,255,255,0.72)"
      />
    </svg>
  );
}

export function PlatformLogo({
  platform,
  className = 'w-5 h-5',
}: {
  platform: PlatformId | string;
  className?: string;
}) {
  switch (platform) {
    case 'instagram':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <defs>
            <linearGradient id="ig-g" x1="2" y1="22" x2="22" y2="2" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#F58529" />
              <stop offset="45%" stopColor="#DD2A7B" />
              <stop offset="80%" stopColor="#8134AF" />
              <stop offset="100%" stopColor="#515BD4" />
            </linearGradient>
          </defs>
          <rect x="2" y="2" width="20" height="20" rx="6" fill="url(#ig-g)" />
          <circle cx="12" cy="12" r="4.2" stroke="white" strokeWidth="1.9" fill="none" />
          <circle cx="17.2" cy="6.8" r="1.2" fill="white" />
        </svg>
      );
    case 'tiktok':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#0F172A" />
          <path
            d="M14.9 6.2c.7 1 1.7 1.7 2.9 1.9v2.4c-1.1-.1-2.1-.5-2.9-1.1v5.2a4.3 4.3 0 1 1-4.3-4.3c.3 0 .6 0 .9.1v2.4a1.9 1.9 0 1 0 1.2 1.8V6.2h2.2z"
            fill="#25F4EE"
            transform="translate(-0.4,-0.3)"
          />
          <path
            d="M14.9 6.2c.7 1 1.7 1.7 2.9 1.9v2.4c-1.1-.1-2.1-.5-2.9-1.1v5.2a4.3 4.3 0 1 1-4.3-4.3c.3 0 .6 0 .9.1v2.4a1.9 1.9 0 1 0 1.2 1.8V6.2h2.2z"
            fill="#FE2C55"
            transform="translate(0.4,0.3)"
          />
          <path
            d="M14.9 6.2c.7 1 1.7 1.7 2.9 1.9v2.4c-1.1-.1-2.1-.5-2.9-1.1v5.2a4.3 4.3 0 1 1-4.3-4.3c.3 0 .6 0 .9.1v2.4a1.9 1.9 0 1 0 1.2 1.8V6.2h2.2z"
            fill="white"
          />
        </svg>
      );
    case 'youtube':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="#FF0000" />
          <path d="M10 9.2L15.8 12L10 14.8V9.2Z" fill="white" />
        </svg>
      );
    case 'facebook':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#1877F2" />
          <path
            d="M13.5 19.8V13.1h2.2l.3-2.6h-2.5V8.9c0-.8.2-1.3 1.3-1.3h1.4V5.3c-.2 0-1.1-.1-2-.1-2 0-3.3 1.2-3.3 3.4v1.9H8.8v2.6h2.1v6.7h2.6z"
            fill="white"
          />
        </svg>
      );
    case 'telegram':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#26A5E4" />
          <path
            d="M17.3 7.6L6.9 11.6c-.7.3-.7.7-.1.9l2.7.8 6.2-3.9c.3-.2.6-.1.3.1l-5 4.5-.2 2.8c.3 0 .4-.1.6-.3l1.4-1.3 2.8 2.1c.5.3.9.1 1-.5l1.8-8.5c.2-.7-.3-1-.9-.7z"
            fill="white"
          />
        </svg>
      );
    case 'snapchat':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#FFFC00" />
          <path
            d="M12 5.6c-2.2 0-3.7 1.5-3.7 3.8v1.5c-.4.2-.9.1-1.1.4-.2.3.1.8.8 1 .1.3-.3 1.5-1.9 2.2-.3.1-.4.4-.2.7.3.4 1.1.7 1.8.8.2.4.3.9.6 1.1.3.2.8-.1 1.4 0 .7.1 1.3.7 2.3.7s1.6-.6 2.3-.7c.6-.1 1.1.2 1.4 0 .3-.2.4-.7.6-1.1.7-.1 1.5-.4 1.8-.8.2-.3.1-.6-.2-.7-1.6-.7-2-1.9-1.9-2.2.7-.2 1-.7.8-1-.2-.3-.7-.2-1.1-.4V9.4c0-2.3-1.5-3.8-3.7-3.8z"
            fill="white"
            stroke="#0F172A"
            strokeWidth="1.2"
          />
        </svg>
      );
    case 'twitter':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#0F172A" />
          <path
            d="M16.9 6.5h2.1l-4.6 5.2 5.4 7.1h-4.2l-3.3-4.3-3.8 4.3H6.4l4.9-5.6-5.2-6.7h4.3l3 4 3.5-4zm-.7 11h1.2L9.8 7.7H8.5l7.7 9.8z"
            fill="white"
          />
        </svg>
      );
    case 'spotify':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#1DB954" />
          <path
            d="M7.5 9.8c3.1-.9 6.6-.7 9.4.7M8.2 12.6c2.6-.7 5.5-.5 7.9.6M8.9 15.2c2.1-.5 4.4-.4 6.3.5"
            stroke="#0A0F1A"
            strokeWidth="1.7"
            strokeLinecap="round"
            fill="none"
          />
        </svg>
      );
    case 'discord':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#5865F2" />
          <path
            d="M16.8 8.3a11 11 0 0 0-2.7-.8l-.3.6a10 10 0 0 0-3.6 0l-.3-.6a11 11 0 0 0-2.7.8C5.5 10.9 5 13.4 5.2 15.9a11 11 0 0 0 3.3 1.7l.7-1.1c-.4-.1-.8-.3-1.1-.5l.3-.2c2.2 1 4.8 1 7 0l.3.2c-.3.2-.7.4-1.1.5l.7 1.1a11 11 0 0 0 3.3-1.7c.3-2.9-.5-5.3-1.8-7.6zM9.8 14.3c-.6 0-1.1-.6-1.1-1.3s.5-1.3 1.1-1.3 1.1.6 1.1 1.3-.5 1.3-1.1 1.3zm4.4 0c-.6 0-1.1-.6-1.1-1.3s.5-1.3 1.1-1.3 1.1.6 1.1 1.3-.5 1.3-1.1 1.3z"
            fill="white"
          />
        </svg>
      );
    case 'pinterest':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#E60023" />
          <path
            d="M12.2 6.8c-3.1 0-4.9 2.1-4.9 4.4 0 1.1.6 2.5 1.6 2.9.2.1.3 0 .3-.2l.3-1c0-.1 0-.2-.1-.3-.4-.4-.6-1-.6-1.6 0-1.7 1.3-3.2 3.4-3.2 1.8 0 3 1.2 3 2.9 0 2-1 3.4-2.3 3.4-.7 0-1.3-.6-1.1-1.4.2-.9.6-1.8.6-2.4 0-.6-.3-1-.9-1-.7 0-1.3.7-1.3 1.7 0 .6.2 1 .2 1l-.9 3.6c-.2.9-.1 2.1 0 2.3 0 .1.1.1.2 0 .1-.1 1-1.3 1.3-2.3l.5-1.8c.3.5 1 .9 1.8.9 2.4 0 4.1-2.2 4.1-5 0-2.6-2.1-4.9-5.2-4.9z"
            fill="white"
          />
        </svg>
      );
    case 'reddit':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <circle cx="12" cy="12" r="10" fill="#FF4500" />
          <circle cx="12" cy="13.4" r="4.5" fill="white" />
          <circle cx="7.4" cy="12.2" r="1.1" fill="white" />
          <circle cx="16.6" cy="12.2" r="1.1" fill="white" />
          <path d="M12 8.9l.8-3 2.1.5" stroke="white" strokeWidth="1.3" strokeLinecap="round" fill="none" />
          <circle cx="15.5" cy="6.6" r="1" fill="white" />
          <circle cx="10.3" cy="13" r=".8" fill="#FF4500" />
          <circle cx="13.7" cy="13" r=".8" fill="#FF4500" />
          <path d="M10.2 15.1c1 .7 2.6.7 3.6 0" stroke="#FF4500" strokeWidth="1.2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case 'netflix':
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="5" fill="#141414" />
          <path d="M7.5 6h2.6l3.8 11.8V6h2.6v12h-2.6L10.1 6.2V18H7.5V6z" fill="#E50914" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
          <rect x="2" y="2" width="20" height="20" rx="6" fill="#6366F1" />
          <circle cx="12" cy="12" r="5" stroke="white" strokeWidth="1.7" fill="none" />
          <path d="M7 12h10M12 7a7 7 0 0 1 0 10M12 7a7 7 0 0 0 0 10" stroke="white" strokeWidth="1.3" fill="none" />
        </svg>
      );
  }
}

export function PaymentMethodLogo({
  methodKey,
  logoUrl,
  className = 'w-9 h-9',
}: {
  methodKey: string;
  logoUrl?: string | null;
  className?: string;
}) {
  if (logoUrl) {
    return (
      <img
        src={logoUrl}
        alt={methodKey}
        className={`${className} rounded-xl object-cover border border-slate-200 dark:border-slate-700`}
        referrerPolicy="no-referrer"
      />
    );
  }
  if (methodKey === 'cash_plus') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <rect x="2" y="2" width="44" height="44" rx="12" fill="#009B77" />
        <path
          d="M24 12v24M12 24h24"
          stroke="#FFD100"
          strokeWidth="5.5"
          strokeLinecap="round"
        />
        <circle cx="24" cy="24" r="5.5" fill="white" />
      </svg>
    );
  }
  if (methodKey === 'usdt_trc20') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <circle cx="24" cy="24" r="22" fill="#26A17B" />
        <path
          d="M27.4 25.5v0c-.2 0-1.2.1-3.4.1-1.8 0-3-.1-3.4-.1v0c-6-.3-10.4-1.3-10.4-2.5 0-1.2 4.4-2.2 10.4-2.5v4c.5 0 1.7.1 3.5.1 2 0 3.1-.1 3.4-.1v-4c6 .3 10.3 1.3 10.3 2.5 0 1.2-4.3 2.2-10.4 2.5zm0-5.4v-3.6h8.2V12H12.4v4.5h8.2v3.6c-6.8.3-11.9 1.6-11.9 3.2 0 1.6 5.1 2.9 11.9 3.2V38h6.8V26.5c6.8-.3 11.8-1.6 11.8-3.2 0-1.6-5-2.9-11.8-3.2z"
          fill="white"
        />
      </svg>
    );
  }
  if (methodKey === 'bank_transfer') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <rect x="2" y="2" width="44" height="44" rx="12" fill="#1E293B" />
        <path
          d="M24 11L11 18h26L24 11zm-9 10v10m6-10v10m6-10v10m6-10v10M11 35h26"
          stroke="#A5B4FC"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" rx="12" fill="#4F46E5" />
      <rect x="10" y="15" width="28" height="18" rx="3.5" stroke="white" strokeWidth="2.2" fill="none" />
      <path d="M10 21h28" stroke="white" strokeWidth="2.2" />
      <circle cx="31" cy="27" r="2" fill="#FDE68A" />
    </svg>
  );
}
