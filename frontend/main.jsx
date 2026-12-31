import React, {useEffect,useRef,useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Mail, Phone, Clock3, Search, ArrowRight, Menu, X, Headset, UserRound, MapPin, ArrowUpRight, ChevronRight, Accessibility, CalendarDays, Landmark, ChevronDown, ChevronLeft, Download, Pause, Play, Images, Link2, Plus, FileText} from 'lucide-react'
import '@fontsource-variable/plus-jakarta-sans/index.css'
import {Brand, Dialog, site, base, profile, theme} from './ui'
import {sections,services,news,icons,cover,photos,categories,dateText,match,collection,searchable,mediaUrl} from './content'
import Admin from './Admin'
import './style.css'
import './portal.css'

const email = 'mailto:'+profile.email
const phone = 'tel:'+profile.phone.replace(/[^+0-9]/g,'')
function Header({open,page}) {
  const [mobile,show]=useState(false)
  const [large,enlarge]=useState(false)
  const [extra,setExtra]=useState(false)
  const menu=useRef()
  useEffect(()=>{
    const outside=e=>{if(!menu.current?.contains(e.target))setExtra(false)}
    const escape=e=>{if(e.key==='Escape'){setExtra(false);show(false)}}
    document.addEventListener('pointerdown',outside)
    document.addEventListener('keydown',escape)
    return ()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)}
  },[])
  const link=k=><a key={k} className={page===k?'home':''} href={'#'+k}>{sections[k][0]}</a>
  return <>
    <div className="toolbar"><div className="wrap row">
      <div className="inline">
        <a href={email}><Mail/>{profile.email}</a><span><Clock3/>{profile.hours}</span>
      </div>
      <div className="inline">
        <button aria-pressed={large} onClick={()=>{document.documentElement.classList.toggle('large',!large);enlarge(!large)}}><Accessibility/>{large?'Teks normal':'Perbesar teks'}</button>
        {site.mode!=='preview' && <a href={base+'admin'}><UserRound/>Admin</a>}
      </div>
    </div></div>
    <header><div className="wrap row">
      <Brand/>
      <nav aria-label="Menu utama" className={mobile?'open':''} onClick={()=>{show(false);setExtra(false)}}>
        <a className={!page?'home':''} href="#beranda">Beranda</a>
        <button onClick={()=>open('profile')}>Profil</button>
        {['layanan','berita','kegiatan','galeri'].map(link)}
        <div className="extra" ref={menu}>
          <button aria-expanded={extra} onClick={e=>{e.stopPropagation();setExtra(!extra)}}>Informasi <ChevronDown/></button>
          {extra&&<div className="appear">{['pengumuman','dokumen','faq'].map(link)}</div>}
        </div>
        <button className="primary" onClick={()=>open('contact')}><Headset/>Kontak</button>
      </nav>
      <button className="toggle icon" aria-expanded={mobile} aria-label="Menu" onClick={()=>show(!mobile)}>{mobile?<X/>:<Menu/>}</button>
    </div></header>
  </>
}

function SearchForm({search}) {
  return <form className="search" role="search" onSubmit={e=>{e.preventDefault();search(e.currentTarget.keyword.value.trim())}}>
    <Search/><input name="keyword" type="search" aria-label="Cari layanan, berita, kegiatan..." placeholder="Cari layanan, berita, kegiatan......" maxLength="100"/>
    <button className="primary">Cari <ArrowRight/></button>
  </form>
}

function Hero({open,search}) {
  if(theme==='cakrawala') return <section className="blueHero"><div className="wrap">
    <div><div className="kicker">Profil instansi</div><h1>{profile.agency}<br/>{profile.region}</h1>
    <p>{profile.about}</p><button className="primary" onClick={()=>open('profile')}>Tentang kami <ArrowRight/></button></div>
    <img className="pan" src={base+'kantor.png'} alt="Ilustrasi kantor dinas"/></div></section>
  if(theme==='warta'&&news.length) return <section className="wrap editorial">
    <div className="row"><h1>Warta Daerah</h1><SearchForm search={search}/></div>
    <div className="leading"><button onClick={()=>open(news[0])}>
      <img src={cover(news[0])} alt=""/><strong>{news[0].title}</strong>
    </button><div><div className="kicker">Kabar lainnya</div>{[...news.slice(1),...collection('pengumuman')].slice(0,3).map(n=>
      <button key={n.id} onClick={()=>open(n)}><small>{n.categoryName||'Pengumuman'} · {dateText(n.day)}</small><strong>{n.title}</strong></button>)}
      <a className="more" href="#berita">Semua berita <ArrowRight/></a>
    </div></div></section>
  return <section className="hero" style={{'--scene':'url("'+base+'kantor.png")'}}>
    <svg aria-hidden="true" className="birds" viewBox="0 0 160 70">
      {[0,1,2].map((k)=><g key={k} transform={'translate('+(k*49+8)+' '+[30,10,43][k]+')'}><path d="M0 0 Q10 1 16 9 Q22 0 32 0 Q22 4 16 13 Q9 4 0 0Z"/></g>)}
    </svg>
    <div className="wrap"><div className="kicker">Portal Resmi {profile.region}</div>
      <h1>Layanan publik,<br/><span>lebih dekat.<svg viewBox="0 0 280 16" aria-hidden="true"><path fill="#f8bc31" d="M2 12Q105 -9 278 10Q282 15 274 15Q120 5 5 16Z"/></svg></span></h1>
      <p>Temukan layanan dan informasi terkini dari<br className="desktop"/> {profile.agency} {profile.region}.</p>
      <SearchForm search={search}/>
    </div>
  </section>
}


function ServiceTiles({items,open}){
  return <div className="tiles stagger">{items.map(({icon,title,tag,id},i)=>{
    const Icon=icons[icon]||FileText
    return <button key={id} onClick={()=>open(items[i])}>
      <span className={'tileIcon tone'+i%6}><Icon/></span>
      <span>{title}{theme==='cakrawala'&&<small>{tag}</small>}</span>
      {theme==='cakrawala'&&<ChevronRight/>}
    </button>
  })}</div>
}
function Services({open,search}) {
  return <section className="wrap services reveal">
    <Heading kind="layanan" title="Layanan Publik"/>
    {theme==='cakrawala'&&<SearchForm search={search}/>}
    <ServiceTiles items={services.slice(0,6)} open={open}/>
  </section>
}
function Heading({kind,title}){
  return <div className="row sectionTitle"><h2>{title||sections[kind][0]}</h2>
    <a className="more" href={'#'+kind}>Lihat semua <ArrowRight/></a></div>
}
function StoryCards({items,open}){
  return <div className="cards stagger">{items.map(n=><button key={n.id} onClick={()=>open(n)}>
    <span className="frame"><img src={cover(n)} loading="lazy" alt=""/></span>
    <div><small>{n.categoryName} · {dateText(n.day)}</small><h3>{n.title}</h3></div>
  </button>)}</div>
}

function Gallery({items,open}){
  return <div className="albums stagger">{items.map(n=><button key={n.id} onClick={()=>open(n)}>
    <img loading="lazy" src={cover(n)} alt=""/>
    <span><small><Images/> {photos(n).length} foto</small><strong>{n.title}</strong></span>
  </button>)}</div>
}
function ItemList({items,open}){
  return <div className="stagger">{items.map(n=>{
    const Icon=sections[n.kind][1]
    if(n.kind==='faq')return <details key={n.id}><summary>{n.title}<Plus/></summary><p className="prose">{n.body}</p></details>
    return <button className="result row" key={n.id} onClick={()=>open(n)}>
      {n.kind==='kegiatan'?<span className="when">{n.day.slice(-2)}<small>{dateText(n.day).split(' ')[1].slice(0,3)}</small></span>:<span className="mini"><Icon/></span>}
      <span><small>{[n.categoryName||sections[n.kind][0],dateText(n.day),n.hour].filter(Boolean).join(' · ')}</small>{n.title}
      {n.place&&<small><MapPin/> {n.place}</small>}</span><ChevronRight/></button>
  })}</div>
}

function Home({open,search}){
  const albums=collection('galeri'),events=collection('kegiatan'),notes=collection('pengumuman')
  return <>
    <Hero open={open} search={search}/>
    {services.length>0&&<Services open={open} search={search}/>}
    {theme!=='warta'&&news.length>0&&<section className="stories reveal"><div className="wrap">
      <Heading kind="berita" title="Berita Terkini"/><StoryCards items={news.slice(0,3)} open={open}/>
    </div></section>}
    <section className="wrap duo">
      {['kegiatan','pengumuman'].map((kind,i)=><div className="reveal" key={kind}>
        <Heading kind={kind} title={i?'Pengumuman':'Agenda Kegiatan'}/>
        {(i?notes:events).length?<ItemList items={(i?notes:events).slice(0,3)} open={open}/>:<p className="empty">Belum ada {kind}.</p>}
      </div>)}
    </section>
    {albums.length>0&&<section className="wrap showcase reveal"><Heading kind="galeri" title="Galeri Foto"/>
      <Gallery items={albums.slice(0,3)} open={open}/></section>}
  </>
}

function Archive({page,open,initial}){
  const [q,find]=useState(initial),[cat,select]=useState(0)
  const all=page==='cari'?searchable:collection(page)
  const filtered=all.filter(n=>match(n,q)&&(!cat||n.category===cat))
  const Grid=({layanan:ServiceTiles,berita:StoryCards,galeri:Gallery})[page]||ItemList
  const title=page==='cari'?'Hasil pencarian':sections[page][0]
  return <section className="wrap archive">
    <a href="#beranda" className="more"><ChevronLeft/>Beranda</a>
    <div className="row"><h1>{title}</h1><label className="filterInput"><Search/><input aria-label="Cari" type="search" value={q} placeholder="Ketik kata kunci..." onChange={e=>find(e.target.value)}/></label></div>
    {page==='berita'&&<div className="categories">{[{id:0,title:'Semua'},...categories].map(c=>
      <button key={c.id} aria-pressed={c.id===cat} onClick={()=>select(c.id)}>{c.title}</button>)}</div>}
    {filtered.length?<Grid key={cat} items={filtered} open={open}/>:<p className="empty">{all.length?'Tidak ada hasil yang sesuai.':'Belum ada konten yang diterbitkan.'}</p>}
  </section>
}
function Contact() {
  return <div className="contact">
    <span><MapPin/>{profile.address}</span><span><Clock3/>{profile.hours}</span>
    <a href={phone}><Phone/>{profile.phone}</a><a href={email}><Mail/>{profile.email}</a>
  </div>
}


function Album({item}){
  const list=photos(item)
  const [index,go]=useState(0)
  const [playing,play]=useState(false)
  const count=list.length
  useEffect(()=>{
    if(!playing)return
    const timer=setInterval(()=>go(i=>(i+1)%count),4000)
    return ()=>clearInterval(timer)
  },[playing,count])
  useEffect(()=>{
    const move=e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){
        play(false);go(i=>(i+(e.key==='ArrowLeft'?-1:1)+count)%count)
      }
    }
    document.addEventListener('keydown',move)
    return ()=>document.removeEventListener('keydown',move)
  },[count])
  return <div className="albumView">
    <img key={index} className="appear" src={list[index]} alt={item.title+' · '+(index+1)}/>
    {count>1&&<div className="inline">
      <button className="icon" aria-label="Sebelumnya" onClick={()=>{play(false);go((index+count-1)%count)}}><ChevronLeft/></button>
      <small>{index+1} / {count}</small>
      <button className="icon" aria-label={playing?'Jeda':'Putar otomatis'} onClick={()=>play(!playing)}>{playing?<Pause/>:<Play/>}</button>
      <button className="icon" aria-label="Berikutnya" onClick={()=>{play(false);go((index+1)%count)}}><ChevronRight/></button>
    </div>}
  </div>
}
function Share({item}){
  const [state,set]=useState('')
  const url=base+'#'+item.kind+'/'+item.id
  async function copy(){
    try{await navigator.clipboard.writeText(url);set('ok')}
    catch{set('manual')}
  }
  return <div className="share"><button className="more" onClick={copy}><Link2/>{state==='ok'?'Tautan disalin':'Salin tautan'}</button>
    {state==='manual'&&<input readOnly aria-label="Tautan untuk dibagikan" value={url} onFocus={e=>e.target.select()} autoFocus/>}
  </div>
}
function Details({item,close}){
  const title=item.title||(item==='profile'?'Profil Dinas':'Hubungi Kami')
  const gallery=item.kind==='galeri',pdf=item.kind==='dokumen'
  return <Dialog title={title} close={close} wide={gallery}>
    {item==='profile'&&<><img className="feature" src={base+'kantor.png'} alt=""/><h3>{profile.agency} {profile.region}</h3><p>{profile.about}</p></>}
    {typeof item==='string'?<Contact/>:<>
      {gallery?<Album item={item}/>:!pdf&&photos(item).length>0&&<img className="detailImage" src={cover(item)} alt=""/>}
      {item.day&&<small className="inline"><CalendarDays/>{[item.categoryName,dateText(item.day),item.hour,item.place].filter(Boolean).join(' · ')}</small>}
      {item.body&&<p className="prose">{item.body}</p>}
      {item.steps&&<><h3>Cara mengajukan</h3><p className="prose">{item.steps}</p>
        <a className="primary" href={email+'?subject='+encodeURIComponent(item.title)}>Ajukan lewat email <ArrowUpRight/></a></>}
      {pdf&&<a className="primary" href={mediaUrl(item.media[0])}><Download/> Unduh PDF</a>}
      {site.mode==='public'&&<Share item={item}/>}
    </>}
  </Dialog>
}

function Portal() {
  const [item,open]=useState(null)
  const [hash,route]=useState(location.hash)
  const [path,query]=hash.slice(1).split('?')
  const [section,entry]=path.split('/')
  const page=['layanan','berita','kegiatan','pengumuman','galeri','faq','dokumen','cari'].includes(section)?section:''
  const linked=entry&&searchable.find(n=>n.kind===page&&String(n.id)===entry)
  const search=q=>{location.hash='cari?q='+encodeURIComponent(q)}
  useEffect(()=>{
    function change(){route(location.hash);open(null);window.scrollTo({top:0,behavior:'instant'})}
    window.addEventListener('hashchange',change)
    return ()=>window.removeEventListener('hashchange',change)
  },[])
  useEffect(()=>{
    if(!('IntersectionObserver' in window)||site.mode==='preview')return
    const observer=new IntersectionObserver(entries=>entries.forEach(e=>{
      if(e.isIntersecting){e.target.classList.remove('waiting');observer.unobserve(e.target)}
    }),{rootMargin:'0px 0px 60px'})
    document.querySelectorAll('.reveal').forEach(el=>{
      if(el.getBoundingClientRect().top>innerHeight){el.classList.add('waiting');observer.observe(el)}
    })
    return ()=>observer.disconnect()
  },[hash])
  return <div className={theme+' site'} id="beranda">
    <Header open={open} page={page}/>
    <main key={path.split('/')[0]+(query||'')} className="appear">
      {entry&&!linked&&<p role="status" className="wrap error">Konten ini tidak tersedia.</p>}
      {page?<Archive page={page} open={open} initial={new URLSearchParams(query).get('q')||''}/>:<Home open={open} search={search}/>}
    </main>
    <footer><div className="wrap">
      <div><Brand/><p>{profile.about}</p></div><Contact/>
      <div><h3>Tautan cepat</h3>{['berita','kegiatan','pengumuman','galeri','dokumen','faq'].map(k=>
        <a key={k} href={'#'+k}>{sections[k][0]}</a>)}</div>
    </div><div className="wrap copyright"><Landmark/> © {new Date().getFullYear()} {profile.agency} {profile.region}</div></footer>
    {(item||linked)&&<Details key={item?.id||linked?.id||item} item={item||linked} close={()=>{
      if(linked){history.replaceState(null,'','#'+page);route('#'+page)}
      open(null)
    }}/>}
  </div>
}

createRoot(document.getElementById('root')).render(['admin','login'].includes(site.mode)?<Admin/>:<Portal/>)
