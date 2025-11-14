import React, { useEffect, useState } from 'react';
import Plot from 'react-plotly.js';
import { fetchContributionCalendar } from '../api/githubGraphql';

// generate mock list for a specific year range
function generateMockListForYear(year) {
  const list = [];
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31);
  for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
    const iso = d.toISOString().slice(0, 10);
    const cnt = Math.floor((Math.sin((d - start) / (1000 * 60 * 60 * 24 * 7)) + 1) * 2) + (d.getDay() % 3 === 0 ? 1 : 0);
    list.push({ date: iso, weekday: d.getDay(), count: cnt, color: null });
  }
  return list;
}

// transform weeks/list into Plotly z matrix for a given year
function transformToMatrixForYear(list, year) {
  const map = new Map(list.map(v => [v.date, v]));
  const start = new Date(year, 0, 1);
  const end = new Date(year, 11, 31, 23, 59, 59);

  // align to Sunday before start
  const cur = new Date(start);
  cur.setDate(cur.getDate() - cur.getDay());

  const weeks = [];
  while (cur <= end) {
    const week = [];
    for (let d = 0; d < 7; d++) {
      const dt = new Date(cur);
      dt.setDate(cur.getDate() + d);
      const iso = dt.toISOString().slice(0, 10);
      const entry = map.get(iso) || { date: iso, count: 0, color: null };
      week.push(entry);
    }
    weeks.push(week);
    cur.setDate(cur.getDate() + 7);
  }

  const rowOrder = [1,2,3,4,5,6,0]; // Monday..Sunday
  const rows = 7;
  const cols = weeks.length;
  const z = Array.from({ length: rows }, () => Array(cols).fill(0));
  const text = Array.from({ length: rows }, () => Array(cols).fill(''));
  const dateGrid = Array.from({ length: rows }, () => Array(cols).fill(''));

  for (let c = 0; c < cols; c++) {
    for (let r = 0; r < rows; r++) {
      const cell = weeks[c][rowOrder[r]];
      const cnt = cell ? (cell.count || 0) : 0;
      z[r][c] = cnt;
      text[r][c] = `${cnt} contribution${cnt !== 1 ? 's' : ''} on ${cell.date}`;
      dateGrid[r][c] = cell.date;
    }
  }

  // month ticks
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  const xTickvals = [];
  const xTicktext = [];
  let lastMonth = null;
  for (let c = 0; c < cols; c++) {
    const cellDate = dateGrid[0][c] || null;
    if (!cellDate) { xTickvals.push(c); xTicktext.push(''); continue; }
    const m = new Date(cellDate).getMonth();
    if (m !== lastMonth) { xTickvals.push(c); xTicktext.push(monthNames[m]); lastMonth = m; }
    else { xTickvals.push(c); xTicktext.push(''); }
  }

  return { z, text, xTickvals, xTicktext, cols };
}

export default function ContributionHeatmap({ username }) {
  const currentYear = new Date().getFullYear();
  const [year, setYear] = useState(currentYear);
  const [matrix, setMatrix] = useState(null);
  const [total, setTotal] = useState(0);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const cal = await fetchContributionCalendar(username, year);
        let list, totalContrib;
        if (!cal) {
          list = generateMockListForYear(year);
          totalContrib = list.reduce((s, v) => s + v.count, 0);
        } else {
          list = cal.list;
          totalContrib = cal.total;
        }
        if (!mounted) return;
        const m = transformToMatrixForYear(list, year);
        setMatrix(m);
        setTotal(totalContrib);
      } catch (err) {
        console.error('heatmap fetch error', err);
        if (!mounted) return;
        const list = generateMockListForYear(year);
        const m = transformToMatrixForYear(list, year);
        setMatrix(m);
        setTotal(list.reduce((s, v) => s + v.count, 0));
      }
    })();
    return () => { mounted = false; };
  }, [username, year]);

  if (!matrix) return <div className="heatmap-card">Loading heatmap…</div>;

  const buckets = [
    ['#ebedf0', 0],
    ['#9be9a8', 0.25],
    ['#40c463', 0.5],
    ['#30a14e', 0.75],
    ['#216e39', 1.0]
  ];
  const colorscale = buckets.map(([col, v]) => [v, col]);
  const config = { displayModeBar: false, responsive: true };

  return (
    <div className="heatmap-card">
      <div className="heatmap-header" style={{ marginBottom: 6 }}>
        <div className="heatmap-title">
          <h3 style={{ margin: 0 }}>{total.toLocaleString()} contributions in {year}</h3>
        </div>
        <div className="heatmap-controls">
          <select
            value={year}
            onChange={e => setYear(Number(e.target.value))}
            style={{ padding:6, borderRadius:8 }}
          >
            <option value={currentYear}>{currentYear}</option>
            <option value={currentYear - 1}>{currentYear - 1}</option>
            <option value={currentYear - 2}>{currentYear - 2}</option>
          </select>
        </div>
      </div>

      <Plot
        data={[
          {
            z: matrix.z,
            text: matrix.text,
            type: 'heatmap',
            hoverinfo: 'text',
            hovertemplate: '%{text}<extra></extra>',
            showscale: false,
            colorscale,
            xgap: 4,
            ygap: 4
          }
        ]}
        layout={{
          margin: { l: 40, r: 20, t: 10, b: 40 },
          xaxis: {
            showgrid: false,
            showticklabels: true,
            tickmode: 'array',
            tickvals: matrix.xTickvals,
            ticktext: matrix.xTicktext,
            tickfont: { size: 11, color: 'var(--muted)' },
            zeroline: false
          },
          yaxis: {
            showgrid: false,
            showticklabels: true,
            tickmode: 'array',
            tickvals: [0,2,4],
            ticktext: ['Mon','Wed','Fri'],
            autorange: 'reversed',
            tickfont: { size: 12, color: 'var(--muted)' },
            zeroline: false
          },
          height: 220
        }}
        useResizeHandler
        style={{ width: '100%', height: 220 }}
        config={config}
      />

      <div className="heatmap-legend" style={{ marginTop: 10, display:'flex', alignItems:'center', gap:8 }}>
        <span style={{ marginRight: 8, color: 'var(--muted)' }}>Less</span>
        <span className="legend-swatch" style={{ background:'#ebedf0' }} />
        <span className="legend-swatch" style={{ background:'#9be9a8' }} />
        <span className="legend-swatch" style={{ background:'#40c463' }} />
        <span className="legend-swatch" style={{ background:'#30a14e' }} />
        <span className="legend-swatch" style={{ background:'#216e39' }} />
        <span style={{ marginLeft: 8, color: 'var(--muted)' }}>More</span>
      </div>
    </div>
  );
}