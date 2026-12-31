import React, {useState} from 'react'
import {createRoot} from 'react-dom/client'
import {Mail, Phone, Clock3, Search, ArrowRight, Menu, X, Headset, UserRound, MapPin, ArrowUpRight, ChevronRight, Accessibility, CalendarDays, Landmark} from 'lucide-react'
import '@fontsource-variable/plus-jakarta-sans/index.css'
import {Brand, Dialog, site, base, profile, theme} from './ui'
import {services,news} from './content'
import Admin from './Admin'
import './style.css'

const email = 'mailto:'+profile.email
const phone = 'tel:'+profile.phone.replace(/[^+0-9]/g,'')
function Header({open}) {
  const [mobile,show]=useState(false)
  const [large,enlarge]=useState(false)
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
      <nav aria-label="Menu utama" className={mobile?'open':''} onClick={()=>show(false)}>
        <a className="home" href="#beranda">Beranda</a>
        <button onClick={()=>open('profile')}>Profil Dinas</button>
        <a href="#layanan">Layanan</a>
        <a href="#berita">Berita</a>
        <button onClick={()=>open('announcement')}>Pengumuman</button>
        <button className="primary" onClick={()=>open('contact')}><Headset/>Hubungi Kami</button>
      </nav>
      <button className="toggle icon" aria-expanded={mobile} aria-label="Menu" onClick={()=>show(!mobile)}>{mobile?<X/>:<Menu/>}</button>
    </div></header>
  </>
}

function SearchForm({search}) {
  return <form className="search" role="search" onSubmit={e=>{e.preventDefault();search(e.currentTarget.keyword.value.trim())}}>
    <Search/><input name="keyword" type="search" aria-label="Cari layanan atau berita" placeholder="Cari layanan atau berita..." maxLength="100"/>
    <button className="primary">Cari <ArrowRight/></button>
  </form>
}

function Hero({open,search}) {
  if(theme==='cakrawala') return <section className="blueHero"><div className="wrap">
    <div><div className="kicker">Profil instansi</div><h1>{profile.agency}<br/>{profile.region}</h1>
    <p>{profile.about}</p><button className="primary" onClick={()=>open('profile')}>Tentang kami <ArrowRight/></button></div>
    <img src={base+'kantor.png'} alt="Ilustrasi kantor dinas"/></div></section>
  if(theme==='warta') return <section id="berita" className="wrap editorial">
    <div className="row"><h1>Warta Daerah</h1><SearchForm search={search}/></div>
    <div className="leading"><button onClick={()=>open(news[0])}>
      <img src={base+news[0].image} alt=""/><strong>{news[0].title}</strong>
    </button><div><div className="kicker">Kabar lainnya</div>{news.slice(1).map(n=>
      <button key={n.title} onClick={()=>open(n)}><small>{n.tag} · {n.date}</small><strong>{n.title}</strong></button>)}
    </div></div></section>
  return <section className="hero" style={{'--scene':'url("'+base+'kantor.png")'}}>
    <div className="wrap"><div className="kicker">Portal Resmi {profile.region}</div>
      <h1>Layanan publik,<br/><span>lebih dekat.<svg viewBox="0 0 280 16" aria-hidden="true"><path fill="#f8bc31" d="M2 12Q105 -9 278 10Q282 15 274 15Q120 5 5 16Z"/></svg></span></h1>
      <p>Temukan layanan dan informasi terkini dari<br className="desktop"/> {profile.agency} {profile.region}.</p>
      <SearchForm search={search}/>
    </div>
  </section>
}

function Services({open,search}) {
  return <section className="wrap services" id="layanan">
    <div className="row"><h2>Layanan Publik</h2>
      <button className="more" onClick={()=>search('',true)}>Semua layanan <ArrowRight/></button></div>
    {theme==='cakrawala' && <SearchForm search={search}/>}
    <div className="tiles">{services.slice(0,6).map(({icon:Icon,title,color,tag},i)=>
      <button key={title} onClick={()=>open(services[i])}>
        <span className={'tileIcon tone'+color}><Icon/></span>
        <span>{title}{theme==='cakrawala'&&<small>{tag}</small>}</span>
        {theme==='cakrawala' && <ChevronRight/>}
      </button>)}</div>
  </section>
}

function News({open}) {
  return <section className="stories" id="berita"><div className="wrap">
    <div className="row"><h2>Berita Terkini</h2><button className="more" onClick={()=>open('news')}>Semua berita <ArrowRight/></button></div>
    <div className="cards">{news.map(n=><button key={n.title} onClick={()=>open(n)}>
      <img src={base+n.image} loading="lazy" alt=""/><div><small>{n.tag} · {n.date}</small><h3>{n.title}</h3></div>
    </button>)}</div></div>
  </section>
}

function Contact() {
  return <div className="contact">
    <span><MapPin/>{profile.address}</span><span><Clock3/>{profile.hours}</span>
    <a href={phone}><Phone/>{profile.phone}</a><a href={email}><Mail/>{profile.email}</a>
  </div>
}

function Details({item,open,close}) {
  const [q,setQ]=useState(item.q||'')
  const titles = {profile:'Profil Dinas',contact:'Hubungi Kami',news:'Semua berita',announcement:'Pengumuman',search:'Pencarian',services:'Semua layanan'}
  const list = item.type==='services'?services:item==='announcement'?news.filter(n=>n.tag==='Pengumuman'):item==='news'?news:[...services,...news]
  const results = list.filter(n=>(n.title+' '+n.tag+' '+n.body).toLowerCase().includes(q.trim().toLowerCase()))
  const title = item.title||titles[item.type||item]
  return <Dialog title={title} close={close}>
    {item==='profile' && <><img className="feature" src={base+'kantor.png'} alt=""/><h3>{profile.agency} {profile.region}</h3><p>{profile.about}</p></>}
    {(item==='contact'||item==='profile')?<Contact/>:item.steps?
      <><p>{item.body}</p><h3>Cara mengajukan</h3><p>{item.steps}</p>
        <a className="primary" href={email+'?subject='+encodeURIComponent(item.title)}>Ajukan lewat email <ArrowUpRight/></a></>:
      item.image?<><img className="feature" src={base+item.image} alt=""/><small className="inline"><CalendarDays/>{item.date} · {item.tag}</small><p>{item.body}</p><p>{item.more}</p></>:
      <>{item.type&&<input type="search" aria-label="Kata kunci" placeholder="Ketik kata kunci..." autoFocus value={q} onChange={e=>setQ(e.target.value)}/>}
        {results.map(n=><button className="result row" key={n.title} onClick={()=>open(n)}>
          <span><small>{n.tag}</small>{n.title}</span><ChevronRight/></button>)}
        {!results.length&&<p>Tidak ada hasil. Coba kata kunci lain.</p>}
      </>}
  </Dialog>
}

function Portal() {
  const [item,open]=useState(null)
  const search=(q,only=false)=>open({q,type:only?'services':'search'})
  return <div className={theme} id="beranda">
    <Header open={open}/>
    <main><Hero open={open} search={search}/><Services open={open} search={search}/>
      {theme!=='warta'&&<News open={open}/>}
    </main>
    <footer><div className="wrap">
      <div><Brand/><p>{profile.about}</p></div><Contact/>
      <div><h3>Tautan cepat</h3><button onClick={()=>open('profile')}>Profil Dinas</button>
        <button onClick={()=>open('announcement')}>Pengumuman</button><a href="#layanan">Layanan publik</a></div>
    </div><div className="wrap copyright"><Landmark/> © {new Date().getFullYear()} {profile.agency} {profile.region}</div></footer>
    {item&&<Details key={item.title||item.type||item} item={item} open={open} close={()=>open(null)}/>}
  </div>
}

createRoot(document.getElementById('root')).render(['admin','login'].includes(site.mode)?<Admin/>:<Portal/>)
