import { useMemo, useState } from 'react'
import { Button, Card, Chip, SearchField, Tabs } from '@heroui/react'
import { AgGridReact } from 'ag-grid-react'
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import { entities, orderFor } from './data/mock.js'

ModuleRegistry.registerModules([AllCommunityModule])

const PAGES = [
  ['home', '首页'], ['database', '数据库入口'], ['abcd', 'ABCD 表格'],
  ['relations', '关联关系'], ['about', '关于我们'],
]

export default function App() {
  const [page, setPage] = useState('home')
  const [first, setFirst] = useState('A')
  const [query, setQuery] = useState('隆病')
  const [expanded, setExpanded] = useState('A')
  const order = orderFor(first)

  const rowData = useMemo(() => [Object.fromEntries(order.map(k => [k,
    `${entities[k].label} · ${entities[k].name}${entities[k].code !== '—' ? ' (' + entities[k].code + ')' : ''}`]))], [order.join()])

  const columnDefs = order.map(k => ({
    field: k, headerName: `${k} ${entities[k].label}`, flex: 1, minWidth: 180,
    cellStyle: { cursor: 'pointer', whiteSpace: 'normal', lineHeight: 1.5 },
  }))

  const detailRows = entities[expanded].params.map(([field, original, value]) => ({ field, original, value }))

  const go = (p) => { setPage(p); window.scrollTo({ top: 0 }) }

  return (
    <div>
      {/* 顶部导航（sticky，单独页面切换） */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center gap-2 overflow-x-auto">
          <strong className="whitespace-nowrap mr-2">TTM DATABASE</strong>
          {PAGES.map(([id, label]) => (
            <Button key={id} size="sm" variant={page === id ? 'primary' : 'ghost'} onPress={() => go(id)}>{label}</Button>
          ))}
        </div>
      </header>

      {/* 绿色 banner 保留 */}
      <section style={{ background: 'linear-gradient(120deg,#14532d,#166534 55%,#15803d)', color: '#fff' }}>
        <div className="max-w-7xl mx-auto px-4 py-12">
          <Chip color="success" variant="soft">科研平台 · 模拟数据</Chip>
          <h1 className="text-3xl md:text-5xl font-bold mt-4">藏医药整合药理学大数据研究平台</h1>
          <p className="mt-3 opacity-90 max-w-3xl">疾病 A · 症状 B · 药材 C · 方剂 D 关联查询。当前为前端先行版，数据为一条模拟关联样本，后续经 API 接 PostgreSQL。</p>
          <div className="mt-6 flex flex-wrap gap-3 items-center">
            <SearchField aria-label="搜索" value={query} onChange={setQuery}>
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input className="w-[280px]" placeholder="搜索疾病 / 症状 / 药材 / 方剂" />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
            <Button variant="secondary" onPress={() => go('abcd')}>进入 ABCD 表格</Button>
          </div>
        </div>
      </section>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {page === 'home' && (
          <>
            <div className="grid md:grid-cols-4 gap-4 mb-8">
              {['A', 'B', 'C', 'D'].map(k => (
                <Card key={k}>
                  <Card.Header><Card.Title>{k} {entities[k].label}</Card.Title>
                    <Card.Description>{entities[k].name}</Card.Description></Card.Header>
                  <Card.Content><Chip size="sm" variant="soft">{k === 'A' ? '本条' : '模拟关联'}</Chip></Card.Content>
                </Card>
              ))}
            </div>
            <AbcdTable {...{ first, setFirst, order, rowData, columnDefs, expanded, setExpanded, detailRows }} />
          </>
        )}
        {page === 'abcd' && <AbcdTable {...{ first, setFirst, order, rowData, columnDefs, expanded, setExpanded, detailRows }} />}
        {page !== 'home' && page !== 'abcd' && (
          <Card><Card.Header><Card.Title>{PAGES.find(p => p[0] === page)[1]}</Card.Title>
            <Card.Description>单独页面已预留，待确认首页后再规范内容与业务逻辑。</Card.Description></Card.Header>
            <Card.Content><Button onPress={() => go('home')}>返回首页</Button></Card.Content></Card>
        )}
      </main>
      <footer className="border-t py-6 text-center text-sm opacity-70">TTM DATABASE · 模拟关联样本，后续接 PostgreSQL API</footer>
    </div>
  )
}

function AbcdTable({ first, setFirst, order, rowData, columnDefs, expanded, setExpanded, detailRows }) {
  return (
    <section>
      <h2 className="text-2xl font-bold mb-2">ABCD 一列关联（隆病）</h2>
      <p className="mb-4 opacity-80">搜谁谁第一：当前顺序 {order.join('')}。点击任一格，下方展开该类详细参数。B/C/D 为模拟关联。</p>
      <Tabs selectedKey={first} onSelectionChange={(k) => setFirst(String(k))} className="mb-4">
        <Tabs.ListContainer><Tabs.List aria-label="首列">
          {['A', 'B', 'C', 'D'].map(k => (
            <Tabs.Tab key={k} id={k}>{k} {entities[k].label}第一<Tabs.Indicator /></Tabs.Tab>
          ))}
        </Tabs.List></Tabs.ListContainer>
      </Tabs>

      <div className="ag-theme-quartz" style={{ height: 120, width: '100%' }}>
        <AgGridReact theme="legacy" rowData={rowData} columnDefs={columnDefs}
          onCellClicked={(e) => setExpanded(e.colDef.field)} domLayout="normal" />
      </div>

      <h3 className="text-lg font-semibold mt-6 mb-2">{expanded} {entities[expanded].label} · {entities[expanded].name} 详细参数</h3>
      <div className="ag-theme-quartz" style={{ height: 320, width: '100%' }}>
        <AgGridReact theme="legacy" rowData={detailRows} columnDefs={[
          { field: 'field', headerName: '参数字段', flex: 1 },
          { field: 'original', headerName: '原字段名', flex: 1 },
          { field: 'value', headerName: '详细参数值', flex: 2, wrapText: true, autoHeight: true },
        ]} />
      </div>
    </section>
  )
}
