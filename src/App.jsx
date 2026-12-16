import { useMemo, useState } from 'react'
import { Button, Chip, SearchField, Separator, Tabs } from '@heroui/react'
import { AgGridReact } from 'ag-grid-react'
import { AllCommunityModule, ModuleRegistry } from 'ag-grid-community'
import 'ag-grid-community/styles/ag-grid.css'
import 'ag-grid-community/styles/ag-theme-quartz.css'
import { entities, orderFor } from './data/mock.js'

ModuleRegistry.registerModules([AllCommunityModule])

const PAGES = [['home','首页'],['database','数据库入口'],['abcd','ABCD 表格'],['relations','关联关系'],['about','关于我们']]
const DB = {
  A:{desc:'病名、病因、入侵方式与治疗歌诀，保留藏文原字段。',sample:'隆病 · A01.00'},
  B:{desc:'症状短语与对应疾病名单，脉、尿、舌、问诊分类。',sample:'ཀན་རྩ་ཞར།'},
  C:{desc:'矿物与植物药材，功效提及的病症原文保留。',sample:'舍利子 · śarīra'},
  D:{desc:'方剂组成、证候名称与治疗指向，按章编排。',sample:'རུས་བཅུད་གསུམ་ཐང་། · S01.01'},
}

export default function App(){
  const [page,setPage]=useState('home')
  const [first,setFirst]=useState('A')
  const [query,setQuery]=useState('隆病')
  const [expanded,setExpanded]=useState('A')
  const go=(p)=>{setPage(p);window.scrollTo({top:0})}
  const enter=(k)=>{setFirst(k);setExpanded(k);go('abcd')}

  return <div>
    <div className="bg-black text-white text-xs"><div className="wrap h-8 flex items-center justify-between">
      <span className="tracking-wide">TTM DATABASE</span><span className="opacity-60 hidden sm:block">藏医药数据 · 模拟样本演示</span>
    </div></div>

    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-[#eaeaea]">
      <div className="wrap h-16 flex items-center gap-6">
        <button onClick={()=>go('home')} className="flex items-center gap-2.5 shrink-0 cursor-pointer" aria-label="返回首页">
          <span className="w-7 h-7 bg-black text-white grid place-items-center text-sm font-bold rounded-[6px]">T</span>
          <span className="font-semibold tracking-tight hidden md:block">藏医药研究平台</span>
        </button>
        <nav className="flex items-center gap-1 overflow-x-auto ml-auto" aria-label="主导航">
          {PAGES.map(([id,label])=>(
            <Button key={id} size="sm" variant={page===id?'primary':'ghost'} onPress={()=>go(id)}>{label}</Button>
          ))}
        </nav>
      </div>
    </header>

    {page==='home' && <Home {...{query,setQuery,go,enter}}/>}
    {page==='database' && <Database {...{enter,query,setQuery}}/>}
    {page==='abcd' && <AbcdPage {...{first,setFirst,expanded,setExpanded}}/>}
    {page==='relations' && <Simple title="关联关系" text="八个直接方向 AB / BA / AC / CA / AD / DA / CD / DC；症状与方剂、症状与药材经疾病中转。关系图谱组件后续接入，当前先以表格核对原文关系。" go={go}/>}
    {page==='about' && <Simple title="关于我们" text="面向学生、医生与科研人员的藏医药整合药理学大数据研究平台。数据里写了什么就连什么，原文全部保留，不做理论推导。" go={go}/>}

    <footer className="bg-black text-white mt-0"><div className="wrap py-12 grid md:grid-cols-3 gap-8">
      <div><div className="font-semibold">TTM DATABASE</div><p className="text-sm text-white/60 mt-2 leading-relaxed">藏医药整合药理学大数据研究平台</p></div>
      <div className="text-sm text-white/60 leading-loose">疾病 A<br/>症状 B<br/>药材 C<br/>方剂 D</div>
      <div className="text-sm text-white/60 leading-relaxed">当前为前端演示，样本为模拟关联。<br/>后续经 API 接 PostgreSQL。</div>
    </div></footer>
  </div>
}

function Home({query,setQuery,go,enter}){
  return <>
    <section className="banner"><div className="wrap py-16 md:py-24 grid lg:grid-cols-[1.25fr_.75fr] gap-12 items-center">
      <div>
        <Chip variant="soft" color="success" size="sm">科研数据库 · 四库关联查询</Chip>
        <h1 className="h-display text-4xl md:text-6xl mt-6">藏医药整合药理学<br/>大数据研究平台</h1>
        <p className="mt-5 text-white/70 leading-relaxed max-w-xl">从疾病、症状、药材、方剂任一入口进入，查看原文参数与跨库关联。为学生、医生与科研人员而建。</p>
        <div className="mt-8 flex flex-wrap gap-3 items-center">
          <div className="bg-white rounded-xl p-1">
            <SearchField aria-label="搜索" value={query} onChange={setQuery}>
              <SearchField.Group><SearchField.SearchIcon/>
                <SearchField.Input className="w-[260px] md:w-[320px]" placeholder="搜索疾病 / 症状 / 药材 / 方剂"/>
                <SearchField.ClearButton/></SearchField.Group>
            </SearchField>
          </div>
          <Button variant="secondary" onPress={()=>go('abcd')}>查询隆病样本</Button>
        </div>
        <div className="mt-4 flex gap-2 text-sm text-white/60"><span>试试：</span>
          {['隆病','舍利子','S01.01'].map(s=><button key={s} className="underline underline-offset-4 hover:text-white cursor-pointer" onClick={()=>setQuery(s)}>{s}</button>)}
        </div>
      </div>
      <div className="border border-white/20 rounded-2xl p-6 bg-black/20">
        <div className="text-xs tracking-[.14em] text-white/50 font-semibold">一条样本的关联</div>
        <div className="mt-6 space-y-0">
          {['A','B','C','D'].map((k,i)=>(
            <div key={k}>
              <button onClick={()=>enter(k)} className="w-full flex items-center gap-4 text-left py-3 cursor-pointer group">
                <span className="w-9 h-9 shrink-0 grid place-items-center rounded-full border border-white/30 font-semibold group-hover:bg-white group-hover:text-black transition-colors">{k}</span>
                <span className="min-w-0"><span className="block text-sm text-white/50">{entities[k].label}</span>
                <span className="block font-medium truncate">{entities[k].name}</span></span>
                <span className="ml-auto text-white/40">→</span>
              </button>
              {i<3 && <div className="ml-[17px] h-4 border-l border-dashed border-white/25"/>}
            </div>
          ))}
        </div>
        <p className="text-xs text-white/50 mt-4">模拟关联样本，点击任一类进入表格页。</p>
      </div>
    </div></section>

    <section className="border-b border-[#eaeaea]"><div className="wrap grid grid-cols-2 md:grid-cols-4">
      {[['4','类实体库'],['8','个关联方向'],['原文','藏文字段保留'],['搜谁谁第一','跨库查询顺序']].map(([n,l],i)=>(
        <div key={l} className={`py-8 pr-6 ${i>0?'md:border-l md:border-[#eaeaea] md:pl-6':''}`}>
          <div className="text-2xl md:text-3xl font-semibold tracking-tight">{n}</div>
          <div className="text-sm text-[#666] mt-1">{l}</div>
        </div>))}
    </div></section>

    <section className="wrap py-16 md:py-20">
      <div className="flex items-end justify-between gap-6 mb-2">
        <div><div className="eyebrow">Databases</div>
        <h2 className="h-display text-3xl md:text-4xl mt-3">四个数据库入口</h2></div>
        <Button variant="ghost" onPress={()=>go('database')}>全部入口 →</Button>
      </div>
      <p className="text-[#666] max-w-2xl leading-relaxed">每一库单独成页、单独成表。点开一条记录，关联的其他三类跟在后面，详细参数在表格下方展开。</p>
      <div className="mt-10 border-t border-[#eaeaea]">
        {['A','B','C','D'].map(k=>(
          <button key={k} onClick={()=>enter(k)} className="row-link w-full grid md:grid-cols-[72px_180px_1fr_220px_24px] gap-3 md:gap-6 items-center text-left py-6 border-b border-[#eaeaea] cursor-pointer px-2">
            <span className="text-3xl font-semibold tracking-tight">{k}</span>
            <span className="font-semibold text-lg">{entities[k].label}库</span>
            <span className="text-[#666] leading-relaxed">{DB[k].desc}</span>
            <span className="text-sm text-[#888] truncate">样本：{DB[k].sample}</span>
            <span className="row-arrow text-xl">→</span>
          </button>
        ))}
      </div>
    </section>

    <section className="bg-[#fafafa] border-y border-[#eaeaea]"><div className="wrap py-16 md:py-20 grid lg:grid-cols-2 gap-12">
      <div>
        <div className="eyebrow">How it works</div>
        <h2 className="h-display text-3xl md:text-4xl mt-3">搜谁，谁排第一</h2>
        <p className="text-[#666] leading-relaxed mt-4 max-w-lg">查询顺序随入口变化，其余三类按关联跟随。表格只展示数据里写死的关系，不做理论推导；对不上的名称保留原文，后期人工核对。</p>
        <Button className="mt-6" variant="primary" onPress={()=>go('abcd')}>打开 ABCD 表格</Button>
      </div>
      <div className="space-y-3">
        {[['搜疾病','A B C D'],['搜症状','B A C D'],['搜药材','C A B D'],['搜方剂','D A B C']].map(([l,o])=>(
          <div key={l} className="bg-white border border-[#eaeaea] rounded-xl px-5 py-4 flex items-center justify-between">
            <span className="text-sm text-[#666]">{l}</span>
            <span className="font-mono font-semibold tracking-[.2em]">{o}</span>
          </div>
        ))}
      </div>
    </div></section>

    <section className="wrap py-16 md:py-20 grid md:grid-cols-3 gap-10">
      {[['原文保留','藏文字段名、歌诀整段、名称短语全部保留，不硬凑、不删改。'],
        ['关系可核','每个关联都能回到原始字段，方向分开看，AB 与 BA 证据不同。'],
        ['面向科研','学生查概念、医生查方药、科研人员查跨库关系，同一入口。']].map(([t,d])=>(
        <div key={t}><Separator className="mb-5"/><h3 className="font-semibold text-lg">{t}</h3>
        <p className="text-[#666] leading-relaxed mt-2">{d}</p></div>
      ))}
    </section>
  </>
}

function Database({enter,query,setQuery}){
  return <main className="wrap py-14 md:py-20">
    <div className="eyebrow">Databases</div>
    <h1 className="h-display text-4xl md:text-5xl mt-3">数据库入口</h1>
    <p className="text-[#666] mt-4 max-w-2xl leading-relaxed">选择一类进入表格。当前样本为隆病一条模拟关联，后续接 PostgreSQL 后替换为真实数据。</p>
    <div className="mt-8 max-w-md"><SearchField aria-label="搜索" value={query} onChange={setQuery}>
      <SearchField.Group><SearchField.SearchIcon/><SearchField.Input placeholder="搜索疾病 / 症状 / 药材 / 方剂"/><SearchField.ClearButton/></SearchField.Group>
    </SearchField></div>
    <div className="mt-12 border-t border-[#eaeaea]">
      {['A','B','C','D'].map(k=>(
        <button key={k} onClick={()=>enter(k)} className="row-link w-full grid md:grid-cols-[72px_180px_1fr_24px] gap-3 md:gap-6 items-center text-left py-7 border-b border-[#eaeaea] cursor-pointer px-2">
          <span className="text-3xl font-semibold">{k}</span><span className="font-semibold text-lg">{entities[k].label}库</span>
          <span className="text-[#666]">{DB[k].desc}<span className="block text-sm text-[#999] mt-1">样本：{DB[k].sample}</span></span>
          <span className="row-arrow text-xl">→</span>
        </button>))}
    </div>
  </main>
}

function AbcdPage({first,setFirst,expanded,setExpanded}){
  const order=orderFor(first)
  const rowData=useMemo(()=>[Object.fromEntries(order.map(k=>[k,`${entities[k].name}${entities[k].code!=='—'?'  ·  '+entities[k].code:''}`]))],[order.join()])
  const columnDefs=order.map(k=>({field:k,headerName:`${k} ${entities[k].label}`,flex:1,minWidth:190,
    cellStyle:{cursor:'pointer',whiteSpace:'normal',lineHeight:1.5,fontWeight:k===expanded?600:400}}))
  const detailRows=entities[expanded].params.map(([field,original,value])=>({field,original,value}))
  return <main className="wrap py-14 md:py-20">
    <div className="eyebrow">ABCD Table</div>
    <div className="flex flex-wrap items-end justify-between gap-4 mt-3">
      <h1 className="h-display text-4xl md:text-5xl">隆病 · 一列关联</h1>
      <Chip variant="soft" size="sm">模拟关联样本</Chip>
    </div>
    <p className="text-[#666] mt-4">当前顺序 <span className="font-mono font-semibold text-black tracking-[.2em]">{order.join(' ')}</span>，点击任一格，下方展开该类详细参数。</p>
    <Tabs selectedKey={first} onSelectionChange={(k)=>{setFirst(String(k));setExpanded(String(k))}} className="mt-8">
      <Tabs.ListContainer><Tabs.List aria-label="首列">
        {['A','B','C','D'].map(k=><Tabs.Tab key={k} id={k}>{k} {entities[k].label}第一<Tabs.Indicator/></Tabs.Tab>)}
      </Tabs.List></Tabs.ListContainer>
    </Tabs>
    <div className="ag-theme-quartz mt-4" style={{height:118,width:'100%'}}>
      <AgGridReact theme="legacy" rowData={rowData} columnDefs={columnDefs} headerHeight={44} rowHeight={64}
        onCellClicked={(e)=>setExpanded(e.colDef.field)}/>
    </div>
    <h2 className="text-xl font-semibold tracking-tight mt-12">{expanded} {entities[expanded].label} · {entities[expanded].name}
      <span className="text-[#888] font-normal text-sm ml-3">详细参数</span></h2>
    <div className="ag-theme-quartz mt-4" style={{height:360,width:'100%'}}>
      <AgGridReact theme="legacy" rowData={detailRows} headerHeight={44} columnDefs={[
        {field:'field',headerName:'参数字段',flex:1,minWidth:150},
        {field:'original',headerName:'原字段名',flex:1,minWidth:180},
        {field:'value',headerName:'详细参数值',flex:2,minWidth:240,wrapText:true,autoHeight:true},
      ]}/>
    </div>
  </main>
}

function Simple({title,text,go}){
  return <main className="wrap py-14 md:py-20 max-w-3xl">
    <h1 className="h-display text-4xl md:text-5xl">{title}</h1>
    <p className="text-[#666] leading-loose mt-6 text-lg">{text}</p>
    <Button className="mt-8" variant="primary" onPress={()=>go('home')}>返回首页</Button>
  </main>
}
