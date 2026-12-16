// API 层预留：后端后续连 PostgreSQL，前端只调 HTTP API，绝不直连 PG / 不放数据库密码。
const base = import.meta.env.VITE_API_BASE_URL || '/api'
export async function apiGet(path){ const r=await fetch(base+path); if(!r.ok) throw new Error(r.status); return r.json() }
// TODO(后端确认业务逻辑后): searchEntities / getEntityDetail / getRelations 改走 apiGet，替换 src/data/mock.js
