export const SCHEMA = {
  projects: ['id', 'name', 'tier', 'category', 'stars', 'visits', 'status'],
};
export const ROWS = [
  { id: 1, name: 'Derma Safe', tier: 'featured', category: 'AI Health', stars: 48, visits: 4200, status: 'live' },
  { id: 2, name: 'Originate 3.0', tier: 'featured', category: 'Web Experience', stars: 35, visits: 3150, status: 'live' },
  { id: 3, name: 'Dream2Reality AI', tier: 'featured', category: 'AI Product', stars: 41, visits: 1890, status: 'beta' },
  { id: 4, name: 'Multi-Agent System', tier: 'major', category: 'Agentic AI', stars: 52, visits: 1620, status: 'active' },
  { id: 5, name: 'Digital Twin Sim', tier: 'major', category: 'Simulation', stars: 29, visits: 980, status: 'active' },
  { id: 6, name: 'PDF QA System', tier: 'minor', category: 'Document AI', stars: 27, visits: 1450, status: 'active' },
  { id: 7, name: 'Cyber Threat SIEM', tier: 'major', category: 'Security AI', stars: 44, visits: 1380, status: 'active' },
];
export function validateSafeSql(sql) {
  const s = String(sql || '').trim();
  if (!/^SELECT\b/i.test(s) || /\b(DROP|DELETE|UPDATE|INSERT|ALTER|TRUNCATE|EXEC)\b/i.test(s)) {
    throw new Error('Blocked unsafe SQL — only read-only SELECT queries are permitted.');
  }
  return s;
}
export function nlToSql(question) {
  const q = String(question || '').toLowerCase().trim();
  if (!q) throw new Error('Question is required');
  if (/drop|delete|truncate|update\s+projects/i.test(q)) throw new Error('Destructive operations are blocked by read-only safety guard.');
  let where = [], orderBy = '', limit = null;
  if (/major/.test(q)) where.push((r) => r.tier === 'major');
  else if (/minor/.test(q)) where.push((r) => r.tier === 'minor');
  else if (/featured|live/.test(q)) where.push((r) => r.tier === 'featured' || r.status === 'live');
  const minStars = q.match(/stars?\s*(?:>|over|above|more than)\s*(\d+)/);
  if (minStars) where.push((r) => r.stars > Number(minStars[1]));
  const clauses = [];
  if (/major/.test(q)) clauses.push("tier = 'major'");
  else if (/minor/.test(q)) clauses.push("tier = 'minor'");
  else if (/featured|live/.test(q)) clauses.push("status = 'live'");
  if (minStars) clauses.push(`stars > ${minStars[1]}`);
  let rows = ROWS.filter((r) => where.every((fn) => fn(r)));
  if (/count|how many/.test(q)) {
    const sql = `SELECT COUNT(*) AS project_count FROM projects${clauses.length ? ' WHERE ' + clauses.join(' AND ') : ''};`;
    validateSafeSql(sql);
    return { sql, rows: [{ project_count: rows.length }], explanation: 'Counts matching project records safely.' };
  }
  if (/visits|traffic|popular/.test(q)) { orderBy = ' ORDER BY visits DESC'; rows = [...rows].sort((a, b) => b.visits - a.visits); }
  else if (/stars?|top|best/.test(q)) { orderBy = ' ORDER BY stars DESC'; rows = [...rows].sort((a, b) => b.stars - a.stars); }
  const lim = q.match(/top\s*(\d+)|limit\s*(\d+)/);
  if (lim) { limit = Number(lim[1] || lim[2]); rows = rows.slice(0, limit); }
  const sql = `SELECT id, name, tier, category, stars, visits, status FROM projects${clauses.length ? ' WHERE ' + clauses.join(' AND ') : ''}${orderBy}${limit ? ' LIMIT ' + limit : ''};`;
  validateSafeSql(sql);
  return { sql, rows, explanation: `Compiled read-only query returning ${rows.length} row(s).` };
}