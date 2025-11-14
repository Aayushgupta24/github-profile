import React, { useEffect, useState } from 'react';
import { fetchUserProfile } from '../api/githubRest';

const FALLBACK_PROFILE = {
  login: "shreeramk",
  id: 5489153,
  avatar_url: "https://avatars.githubusercontent.com/u/5489153?v=4",
  html_url: "https://github.com/shreeramk",
  name: "Shreeram Kushwaha",
  company: "UptimeAI",
  blog: "http://shreeramk.com",
  location: "Bangalore, India",
  email: null,
  hireable: true,
  bio: "Director of Engineering @UptimeAI\r\n\r\nPython, Angular, Javascript, NodeJS, MongoDB, Influx DB, TimescaleDB, Streamsets, Kafka, AWS, Azure, HTML5, CSS",
  twitter_username: "pom_fret",
  public_repos: 8,
  public_gists: 1,
  followers: 11,
  following: 3,
  created_at: "2013-09-18T18:46:47Z",
  updated_at: "2025-11-11T13:10:54Z"
};

export default function SidebarProfile({ username }) {
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const p = await fetchUserProfile(username);
        if (!mounted) return;
        // if fetch returns null (invalid token handling) or undefined, use fallback
        setProfile(p || FALLBACK_PROFILE);
        setError(null);
      } catch (err) {
        console.error('profile fetch error', err);
        if (!mounted) return;
        setProfile(FALLBACK_PROFILE);
        setError(err);
      }
    })();
    return () => { mounted = false; };
  }, [username]);

  if (!profile) {
    return (
      <aside className="sidebar">
        <div className="placeholder">Loading profile…</div>
      </aside>
    );
  }

  const blogUrl = profile.blog ? (profile.blog.startsWith('http') ? profile.blog : `https://${profile.blog}`) : null;
  const followersWeb = `${profile.html_url}?tab=followers`;
  const followingWeb = `${profile.html_url}?tab=following`;
  const reposWeb = `${profile.html_url}?tab=repositories`;

  return (
    <aside className="sidebar">
      <div className="profile-top">
        <img src={profile.avatar_url} alt={profile.login} className="avatar avatar-large" />
        <div className="profile-top-right">
          <h2 className="profile-name">{profile.name || profile.login}</h2>
          <p className="username">
            <a href={profile.html_url} target="_blank" rel="noopener noreferrer">@{profile.login}</a>
          </p>
          <button className="edit-btn">Edit profile</button>
        </div>
      </div>

      {profile.bio && <p className="bio">{profile.bio}</p>}
      {profile.company && <p className="role">{profile.company}</p>}

      {/* removed duplicate top stats — counts are shown on action buttons below */}

      <div className="action-row two" aria-label="profile actions">
        <button
          className="action-btn"
          onClick={() => window.open(followersWeb, '_blank', 'noopener')}
          aria-label={`Open followers (${profile.followers})`}
        >
          <span className="action-label">Followers</span>
          <span className="btn-count">{profile.followers}</span>
        </button>

        <button
          className="action-btn"
          onClick={() => window.open(followingWeb, '_blank', 'noopener')}
          aria-label={`Open following (${profile.following})`}
        >
          <span className="action-label">Following</span>
          <span className="btn-count">{profile.following}</span>
        </button>
      </div>

      <div className="action-row single" aria-label="repositories action">
        <button
          className="action-btn full"
          onClick={() => window.open(reposWeb, '_blank', 'noopener')}
          aria-label={`Open repositories (${profile.public_repos})`}
        >
          <span className="action-label">Repositories</span>
          <span className="btn-count">{profile.public_repos}</span>
        </button>
      </div>

      <ul className="details" style={{ marginTop: 12 }}>
        {profile.company && <li>🏢 {profile.company}</li>}
        {profile.location && <li>📍 {profile.location}</li>}
        {profile.email && <li>✉️ <a href={`mailto:${profile.email}`}>{profile.email}</a></li>}
        {profile.twitter_username && (
          <li>🐦 <a href={`https://twitter.com/${profile.twitter_username}`} target="_blank" rel="noopener noreferrer">@{profile.twitter_username}</a></li>
        )}
        {blogUrl && <li>🔗 <a href={blogUrl} target="_blank" rel="noopener noreferrer">Website</a></li>}
        {typeof profile.hireable !== 'undefined' && profile.hireable !== null && (
          <li>💼 {profile.hireable ? 'Open to work' : 'Not hiring'}</li>
        )}
        {profile.created_at && (
          <li style={{ fontSize: 12, color: 'var(--muted)' }}>
            Joined {new Date(profile.created_at).toLocaleDateString()}
          </li>
        )}
      </ul>

      <div className="achievements">
        <h4>Achievements</h4>
        <div className="badges">
          <span className="badge">🏆</span>
          <span className="badge">🎖️</span>
          <span className="badge">✨</span>
        </div>
      </div>

      <div className="organizations">
        <h4>Organizations</h4>
        <div className="org-list">
          <span className="org-placeholder">Org 1</span>
        </div>
      </div>
    </aside>
  );
}