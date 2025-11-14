import React from 'react';

export default function TopTabs({active, setActive}) {
  const tabs = ['Repositories','Projects','Packages'];
  return (
    <div className="top-tabs">
      {tabs.map(t => (
        <button key={t} className={`tab ${t===active?'active':''}`} onClick={() => setActive(t)}>{t}</button>
      ))}
    </div>
  );
}
