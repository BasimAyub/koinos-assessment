import React from 'react';
import { Routes, Route, Link, useLocation } from 'react-router-dom';
import Items from './Items';
import ItemDetail from './ItemDetail';
import { DataProvider } from '../state/DataContext';

function Navigation() {
  const location = useLocation();
  const isHome = location.pathname === '/';

  return (
    <nav
      style={{
        padding: '16px 20px',
        borderBottom: '1px solid #e5e7eb',
        backgroundColor: '#ffffff',
        boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
      }}
      role='navigation'
      aria-label='Main navigation'>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <Link
          to='/'
          style={{
            textDecoration: 'none',
            color: isHome ? '#2563eb' : '#6b7280',
            fontSize: '18px',
            fontWeight: '600',
            padding: '8px 12px',
            borderRadius: '6px',
            transition: 'all 0.2s ease',
            display: 'inline-block',
          }}
          onFocus={(e) => {
            e.currentTarget.style.outline = '2px solid #2563eb';
            e.currentTarget.style.outlineOffset = '2px';
          }}
          onBlur={(e) => {
            e.currentTarget.style.outline = 'none';
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#f3f4f6';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
          aria-current={isHome ? 'page' : undefined}>
          Items
        </Link>
      </div>
    </nav>
  );
}

function App() {
  return (
    <DataProvider>
      <div style={{ minHeight: '100vh', backgroundColor: '#f9fafb' }}>
        <Navigation />
        <main role='main'>
          <Routes>
            <Route path='/' element={<Items />} />
            <Route path='/items/:id' element={<ItemDetail />} />
          </Routes>
        </main>
      </div>
    </DataProvider>
  );
}

export default App;
