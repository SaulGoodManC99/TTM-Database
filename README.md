# TTM DATABASE

藏医药整合药理学大数据研究平台（前端先行）。

- React + Vite + 官方 HeroUI v3 + AG Grid Community
- 绿色 banner、顶部导航、单独页面结构（当前先首页，其余页面占位待她确认）
- ABCD 一列模拟关联：隆病（A疾病 / B症状 / C药材 / D方剂），明确标注模拟关联
- 后续 PostgreSQL：前端只调 API，见 `.env.example` 与 `src/api/`，不直连 PG、不放数据库密码

```bash
npm install
npm run dev
npm run build
```
