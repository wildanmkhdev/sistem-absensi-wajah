import React from 'react';

interface PresenSILogoProps {
  className?: string;
  size?: number;
  /** Optional accessible label when rendered standalone without visible brand text */
  label?: string;
}

/**
 * PresenSI Geometric Bento Monogram:
 * Rounded jet-black square (#0E0F12) framed with an electric-cyan (#00D4FF)
 * optical aperture ring and a precision geometric "P" stem & focus counter.
 */
export const PresenSILogo: React.FC<PresenSILogoProps> = ({
  className = 'w-9 h-9',
  size,
  label,
}) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={className}
    role={label ? 'img' : undefined}
    aria-label={label}
    aria-hidden={label ? undefined : true}
    focusable="false"
  >
    {/* Jet-black rounded bento tile base */}
    <rect
      x="2"
      y="2"
      width="44"
      height="44"
      rx="13"
      fill="#0E0F12"
      stroke="#2A2E38"
      strokeWidth="1.25"
    />

    {/* Electric cyan segmented optical aperture ring */}
    <circle
      cx="24"
      cy="24"
      r="16.5"
      stroke="#00D4FF"
      strokeWidth="1.75"
      strokeDasharray="19 6.92"
      strokeLinecap="round"
    />

    {/* Crisp geometric "P" monogram */}
    <path
      d="M17.5 33.5V14.5H25.7C29.35 14.5 32.25 17.18 32.25 20.5C32.25 23.82 29.35 26.5 25.7 26.5H21.9V33.5H17.5Z"
      fill="#F6F7F9"
    />

    {/* Inner geometric counter */}
    <path
      d="M21.9 18.2H25.35C26.92 18.2 28.15 19.22 28.15 20.5C28.15 21.78 26.92 22.8 25.35 22.8H21.9V18.2Z"
      fill="#0E0F12"
    />

    {/* Optical focal point inside counter */}
    <circle cx="25.2" cy="20.5" r="1.7" fill="#00D4FF" />
  </svg>
);

export default PresenSILogo;
