import React from 'react';

export function SkeletonItem() {
  return (
    <div
      style={{
        padding: '12px',
        marginBottom: '8px',
        border: '1px solid #eee',
        borderRadius: '4px',
        backgroundColor: '#f9f9f9',
        height: '52px',
        display: 'flex',
        alignItems: 'center',
        boxSizing: 'border-box',
        animation: 'pulse 1.5s ease-in-out infinite',
      }}
      aria-label='Loading item'>
      <div
        style={{
          width: '60%',
          height: '20px',
          backgroundColor: '#e0e0e0',
          borderRadius: '4px',
          marginRight: '12px',
        }}
      />
      <div
        style={{
          width: '30%',
          height: '16px',
          backgroundColor: '#e0e0e0',
          borderRadius: '4px',
        }}
      />
    </div>
  );
}

export function SkeletonList({ count = 5 }) {
  return (
    <div>
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonItem key={index} />
      ))}
    </div>
  );
}

// pulse effect animation
if (typeof document !== 'undefined') {
  const style = document.createElement('style');
  style.textContent = `
    @keyframes pulse {
      0%, 100% {
        opacity: 1;
      }
      50% {
        opacity: 0.6;
      }
    }
  `;
  if (!document.head.querySelector('style[data-skeleton]')) {
    style.setAttribute('data-skeleton', 'true');
    document.head.appendChild(style);
  }
}
