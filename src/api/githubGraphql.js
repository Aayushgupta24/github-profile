import { request, gql } from 'graphql-request';
const GITHUB_GRAPHQL = 'https://api.github.com/graphql';

export async function fetchContributionCalendar(username, year = null) {
  const token = process.env.REACT_APP_GH_TOKEN;
  if (!token) {
    console.warn('No REACT_APP_GH_TOKEN set — skipping GraphQL. UI should use mock data.');
    return null;
  }

  // compute from/to if year provided (full calendar year), otherwise null (server default behavior)
  const from = year ? new Date(Date.UTC(year, 0, 1)).toISOString() : null;
  const to = year ? new Date(Date.UTC(year, 11, 31, 23, 59, 59)).toISOString() : null;

  const query = gql`
    query($login: String!, $from: DateTime, $to: DateTime) {
      user(login: $login) {
        contributionsCollection(from: $from, to: $to) {
          contributionCalendar {
            totalContributions
            weeks {
              firstDay
              contributionDays {
                date
                weekday
                contributionCount
                color
              }
            }
          }
        }
      }
    }
  `;

  try {
    const variables = { login: username, from, to };
    const headers = { Authorization: `Bearer ${token}` };
    const data = await request(GITHUB_GRAPHQL, query, variables, headers);
    const cal = data?.user?.contributionsCollection?.contributionCalendar;
    if (!cal) return null;

    // flatten and keep weeks for layout
    const list = [];
    (cal.weeks || []).forEach(week => {
      (week.contributionDays || []).forEach(day => {
        list.push({
          date: day.date,
          weekday: typeof day.weekday === 'number' ? day.weekday : new Date(day.date).getDay(),
          count: day.contributionCount || 0,
          color: day.color || null
        });
      });
    });

    return { total: cal.totalContributions || list.reduce((s, v) => s + (v.count || 0), 0), list, weeks: cal.weeks };
  } catch (err) {
    if (err.response && err.response.status === 401) {
      console.warn('GitHub GraphQL returned 401 — REACT_APP_GH_TOKEN invalid/expired; falling back to mock.');
      return null;
    }
    throw err;
  }
}
