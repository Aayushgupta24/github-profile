import React from 'react';

const MOCK_REPOS = [
  { name: 'uptimeai-ui', desc: 'UI assignment for UptimeAI', stars: 12, forks: 1 },
  { name: 'react-portfolio', desc: 'My portfolio website', stars: 30, forks: 5 },
  // add more
];

export default function RepoList() {
  return (
    <div className="repo-list">
      {MOCK_REPOS.map(r => (
        <div className="repo-card" key={r.name}>
          <h4>{r.name}</h4>
          <p>{r.desc}</p>
          <div className="repo-meta">
            <span>⭐ {r.stars}</span>
            <span>🔀 {r.forks}</span>
          </div>
        </div>
      ))}
    </div>
  );
}
