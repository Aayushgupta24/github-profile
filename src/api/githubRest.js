import axios from 'axios';

export async function fetchUserProfile(username) {
  const url = `https://api.github.com/users/${username}`;
  const token = process.env.REACT_APP_GH_TOKEN;
  const headers = token ? { Authorization: `Bearer ${token}` } : undefined;

  try {
    // try with auth header if present
    const res = await axios.get(url, headers ? { headers } : undefined);
    return res.data;
  } catch (err) {
    // If we got 401 with a token, retry unauthenticated (public endpoint)
    if (err.response && err.response.status === 401 && token) {
      try {
        const res = await axios.get(url);
        return res.data;
      } catch (err2) {
        // fall through to rethrow original error below
      }
    }
    throw err;
  }
}
