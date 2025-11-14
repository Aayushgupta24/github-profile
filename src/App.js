import React, { useState } from 'react';
import SidebarProfile from './components/SidebarProfile';
import ContributionHeatmap from './components/ContributionHeatmap';
import TopTabs from './components/TopTabs';
import RepoList from './components/RepoList';
import './styles/app.css';

function App() {
  const username = 'shreeramk'; // or make this editable
  const [active, setActive] = useState('Repositories');

  return (
    <div className="container">
      <SidebarProfile username={username} />
      <main className="main">
        <header className="main-header">
          <h1>{username}</h1>
          <TopTabs active={active} setActive={setActive} />
        </header>

        <section className="content">
          <ContributionHeatmap username={username} />
          {active === 'Repositories' && <RepoList />}
          {active === 'Projects' && <div className="placeholder">Projects will show here (mock)</div>}
          {active === 'Packages' && <div className="placeholder">Packages will show here (mock)</div>}
        </section>
      </main>
    </div>
  );
}

export default App;
