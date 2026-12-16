import { useMemo, useState } from 'react'
import { Button, Card, Chip, Link, SearchField, Separator, Tabs } from '@heroui/react'
import { AgGridReact } from 'ag-grid-react'
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import { entities, orderFor } from './data/mock.js'

ModuleRegistry.registerModules([AllCommunityModule])

const PAGES = [['home', '首页'], ['database', '数据库'], ['abcd', '关联查询'], ['relations', '关联关系'], ['about', '关于我们']]
const LIBS = [
  ['A', '疾病库', '病名、病因、入侵方式、症状字段与治疗歌诀，藏文原字段完整保留。'],
  ['B', '症状库', '脉、尿、舌、问诊等症状短语，以及每条症状对应的疾病名单。'],
  ['C', '药材库', '矿物与植物药材，功效中提及的病症按原文记录。'],
  ['D', '方剂库', '方剂组成、证候名称与治疗指向，按章编排。'],
]

export default function App() {
  const [page, setPage] = useState('home')
  const [first, setFirst] = useState('A')
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState('A')
  const go = (p) => { setPage(p); window.scrollTo({ top: 0 }) }
  const enter = (k) => { setFirst(k); setExpanded(k); go('abcd') }
  const search = () => go('abcd')

  return (
    <div>
      <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:z-[60] focus:bg-white focus:px-4 focus:py-2">跳到主要内容</a>

      <header className="sticky top-0 z-50 bg-white border-b border-neutral-200">
        <div className="wrap h-16 flex items-center gap-8">
          <button onClick={() => go('home')} className="flex items-center gap-3 shrink-0 cursor-pointer text-left" aria-label="藏医药整合药理学大数据研究平台，返回首页">
            <span className="w-9 h-9 grid place-items-center bg-[#14532d] text-white font-display text-lg rounded">藏</span>
            <span className="leading-tight">
              <span className="block font-semibold">藏医药整合药理学</span>
              <span className="block text-xs text-neutral-500">大数据研究平台</span>
            </span>
          </button>
          <nav className="flex items-center gap-1 ml-auto overflow-x-auto" aria-label="主导航">
            {PAGES.map(([id, label]) => (
              <Button key={id} size="sm" variant={page === id ? 'primary' : 'ghost'} onPress={() => go(id)}>{label}</Button>
            ))}
          </nav>
        </div>
      </header>

      <main id="main">
        {page === 'home' && <Home {...{ query, setQuery, go, enter, search }} />}
        {page === 'database' && <Database {...{ enter }} />}
        {page === 'abcd' && <AbcdPage {...{ first, setFirst, expanded, setExpanded }} />}
        {page === 'relations' && <Simple title="关联关系" go={go}
          text="四类实体之间共有八个直接关联方向，症状与药材、症状与方剂经疾病中转。平台只展示数据中写明的关联，每个关联都可以回到原始字段核对，方向分开呈现。关系图谱将在后续阶段接入。" />}
        {page === 'about' && <Simple title="关于我们" go={go}
          text="本平台面向学生、医生与科研人员，整理藏医药疾病、症状、药材与方剂数据。整理原则是原文全部保留：藏文字段名、歌诀与名称短语不删改、不硬凑；对不上的名称保留原文，后期人工核对。" />}
      </main>

      <footer className="border-t border-neutral-200 mt-4">
        <div className="wrap py-10 flex flex-wrap gap-6 items-start justify-between text-sm text-neutral-500">
          <div>
            <p className="text-neutral-900 font-semibold">藏医药整合药理学大数据研究平台</p>
            <p className="mt-2">当前为前端演示，页面样本为模拟关联，后续经 API 接入 PostgreSQL。</p>
          </div>
          <nav className="flex gap-5" aria-label="页脚导航">
            {PAGES.map(([id, label]) => (
              <Link key={id} href="#" onPress={(e) => { e.preventDefault(); go(id) }}>{label}</Link>
            ))}
          </nav>
        </div>
      </footer>
    </div>
  )
}

function Home({ query, setQuery, go, enter, search }) {
  return (
    <>
      <section className="banner">
        <div className="wrap py-14 md:py-20 max-w-3xl text-center mx-auto">
          <h1 className="font-display text-3xl md:text-5xl leading-snug font-semibold">藏医药整合药理学<br />大数据研究平台</h1>
          <p className="mt-5 text-white/85 leading-relaxed">
            汇集疾病、症状、药材与方剂四类数据，保留藏文原文与原始字段，
            支持跨库关联查询，供教学、临床与科研使用。
          </p>
          <form className="mt-8 flex flex-col sm:flex-row gap-3 justify-center" onSubmit={(e) => { e.preventDefault(); search() }}>
            <SearchField aria-label="站内检索" value={query} onChange={setQuery} className="sm:w-[420px] text-left">
              <SearchField.Group>
                <SearchField.SearchIcon />
                <SearchField.Input name="q" autoComplete="off" placeholder="输入疾病、症状、药材或方剂名称…" />
                <SearchField.ClearButton />
              </SearchField.Group>
            </SearchField>
            <Button type="submit" variant="secondary" size="lg">检索</Button>
          </form>
          <p className="mt-4 text-sm text-white/70">
            常用检索：
            {['隆病', '舍利子'].map((s) => (
              <button key={s} onClick={() => { setQuery(s); search() }} className="underline underline-offset-4 mx-1 cursor-pointer hover:text-white">{s}</button>
            ))}
          </p>
        </div>
      </section>

      <section className="wrap py-14 grid lg:grid-cols-[1fr_300px] gap-14">
        <div>
          <h2 className="font-display text-2xl font-semibold">数据库</h2>
          <p className="text-neutral-600 leading-relaxed mt-3">
            四个库各自独立成页、独立成表。打开任意一条记录，与它关联的其他三类会跟在同一行后面，
            点击即可展开详细参数。检索时以所搜类别排在首位，其余三类按关联顺序跟随。
          </p>
          <div className="mt-8">
            {LIBS.map(([k, name, desc], i) => (
              <div key={k}>
                {i > 0 && <Separator />}
                <button onClick={() => enter(k)} className="w-full text-left py-5 cursor-pointer group">
                  <span className="flex items-baseline gap-3">
                    <span className="font-display text-xl font-semibold group-hover:text-[#14532d]">{name}</span>
                    <span className="text-sm text-neutral-400">{k} 库</span>
                  </span>
                  <span className="block text-neutral-600 leading-relaxed mt-1.5">{desc}</span>
                </button>
              </div>
            ))}
            <Separator />
          </div>

          <h2 className="font-display text-2xl font-semibold mt-14">数据原则</h2>
          <div className="mt-4 space-y-4 text-neutral-600 leading-relaxed">
            <p><strong className="text-neutral-900">原文保留。</strong>藏文字段名、治疗歌诀与名称短语整段保留，不删改、不以推测补齐。</p>
            <p><strong className="text-neutral-900">关系可核。</strong>平台只呈现数据中写明的关联，每个关联都能回到原始字段，两个方向的证据分开看。</p>
            <p><strong className="text-neutral-900">不做推导。</strong>查询平台不依据理论推算关系；理论依据留待后续知识图谱与智能问答阶段使用。</p>
          </div>
        </div>

        <aside className="space-y-6">
          <Card>
            <Card.Header><Card.Title>平台概况</Card.Title></Card.Header>
            <Card.Content className="text-sm leading-loose text-neutral-600">
              <p>实体类别：疾病、症状、药材、方剂</p>
              <p>关联方向：八个直接方向</p>
              <p>原文语言：藏文，附中文与英文名称</p>
              <p>服务对象：学生、医生、科研人员</p>
            </Card.Content>
          </Card>
          <Card>
            <Card.Header><Card.Title>建设进度</Card.Title></Card.Header>
            <Card.Content className="text-sm leading-relaxed text-neutral-600 space-y-3">
              <p className="flex items-center gap-2"><Chip size="sm" variant="soft" color="success">进行中</Chip>前端页面与关联查询</p>
              <p className="flex items-center gap-2"><Chip size="sm" variant="soft">下一步</Chip>接入 PostgreSQL 数据</p>
              <p className="flex items-center gap-2"><Chip size="sm" variant="soft">规划中</Chip>知识图谱与关系图展示</p>
            </Card.Content>
          </Card>
          <Button variant="primary" className="w-full" onPress={() => go('database')}>进入数据库</Button>
        </aside>
      </section>
    </>
  )
}

function Database({ enter }) {
  return (
    <section className="wrap py-14">
      <h1 className="font-display text-3xl md:text-4xl font-semibold">数据库</h1>
      <p className="text-neutral-600 leading-relaxed mt-4 max-w-2xl">
        选择一个库进入关联查询表。当前为一条模拟关联样本，接入真实数据后此处替换为各库的完整条目。
      </p>
      <div className="mt-10 grid sm:grid-cols-2 gap-5">
        {LIBS.map(([k, name, desc]) => (
          <Card key={k}>
            <Card.Header>
              <Card.Title>{name}</Card.Title>
              <Card.Description>{k} 库</Card.Description>
            </Card.Header>
            <Card.Content className="text-neutral-600 leading-relaxed">{desc}</Card.Content>
            <Card.Footer>
              <Button variant="primary" onPress={() => enter(k)}>进入{name}</Button>
            </Card.Footer>
          </Card>
        ))}
      </div>
    </section>
  )
}

function AbcdPage({ first, setFirst, expanded, setExpanded }) {
  const order = orderFor(first)
  const rowData = useMemo(() => [Object.fromEntries(order.map((k) => [k, `${entities[k].name}${entities[k].code !== '—' ? '（' + entities[k].code + '）' : ''}`]))], [order.join()])
  const columnDefs = order.map((k) => ({
    field: k, headerName: `${k} ${entities[k].label}`, flex: 1, minWidth: 190,
    cellStyle: { cursor: 'pointer', whiteSpace: 'normal', lineHeight: 1.5 },
  }))
  const detailRows = entities[expanded].params.map(([field, original, value]) => ({ field, original, value }))
  return (
    <section className="wrap py-14">
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="font-display text-3xl md:text-4xl font-semibold">关联查询</h1>
        <Chip size="sm" variant="soft">模拟关联样本</Chip>
      </div>
      <p className="text-neutral-600 leading-relaxed mt-4">
        以隆病为例：一行之内依次是疾病、症状、药材、方剂。切换首列后顺序随之变化，
        点击任一格，下方展开该类的详细参数。
      </p>
      <Tabs selectedKey={first} onSelectionChange={(k) => { setFirst(String(k)); setExpanded(String(k)) }} className="mt-8">
        <Tabs.ListContainer>
          <Tabs.List aria-label="首列类别">
            {['A', 'B', 'C', 'D'].map((k) => (
              <Tabs.Tab key={k} id={k}>{entities[k].label}在前<Tabs.Indicator /></Tabs.Tab>
            ))}
          </Tabs.List>
        </Tabs.ListContainer>
      </Tabs>
      <div className="ag-theme-quartz mt-4" style={{ height: 118, width: '100%' }}>
        <AgGridReact theme="legacy" rowData={rowData} columnDefs={columnDefs} headerHeight={44} rowHeight={64}
          onCellClicked={(e) => setExpanded(e.colDef.field)} />
      </div>
      <h2 className="text-xl font-semibold mt-12">{entities[expanded].label} · {entities[expanded].name}
        <span className="text-neutral-500 font-normal text-sm ml-3">详细参数</span></h2>
      <div className="ag-theme-quartz mt-4" style={{ height: 360, width: '100%' }}>
        <AgGridReact theme="legacy" rowData={detailRows} headerHeight={44} columnDefs={[
          { field: 'field', headerName: '参数字段', flex: 1, minWidth: 150 },
          { field: 'original', headerName: '原字段名', flex: 1, minWidth: 180 },
          { field: 'value', headerName: '详细参数值', flex: 2, minWidth: 240, wrapText: true, autoHeight: true },
        ]} />
      </div>
    </section>
  )
}

function Simple({ title, text, go }) {
  return (
    <section className="wrap py-14 max-w-3xl">
      <h1 className="font-display text-3xl md:text-4xl font-semibold">{title}</h1>
      <p className="text-neutral-600 leading-loose mt-6">{text}</p>
      <Button className="mt-8" variant="primary" onPress={() => go('home')}>返回首页</Button>
    </section>
  )
}
