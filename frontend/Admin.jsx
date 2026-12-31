import React, {useState,useEffect,useRef} from 'react'
import {LogOut, Eye, EyeOff, Check, PanelsTopLeft, ArrowUpRight, Building2, Monitor, Smartphone, LockKeyhole, Save} from 'lucide-react'
import {Brand, Dialog, site, base, theme, profile, refreshAdminToken} from './ui'
import Cms from './Cms'
import {sections,themes} from './content'

function Post({action='simpan',children,...attrs}) {
  const phase = useRef('idle')
  const field = useRef()
  const [error, setError] = useState('')

  async function submit(event) {
    if (site.mode !== 'admin' || phase.current === 'ready') return
    event.preventDefault()
    if (phase.current === 'refreshing') return

    const form = event.currentTarget
    const submitter = event.nativeEvent.submitter
    phase.current = 'refreshing'
    setError('')
    try {
      const response = await refreshAdminToken()
      if (response.status === 401) {
        location.assign(base + 'admin')
        return
      }
      if (!response.ok) throw new Error()
      if (!form.isConnected) return

      field.current.value = site.csrf[1]
      phase.current = 'ready'
      form.requestSubmit(submitter ?? undefined)
    } catch {
      setError('Formulir belum terkirim. Silakan coba lagi.')
    } finally {
      phase.current = 'idle'
    }
  }

  return <form action={base+'admin/'+action} method="post" onSubmit={submit} {...attrs}>
    <input ref={field} type="hidden" name={site.csrf[0]} defaultValue={site.csrf[1]}/>{children}
    {error&&<p className="error" role="alert">{error}</p>}
  </form>
}
function Notice() {
  return site.notice||site.error ? <p role="status" className={site.error?'error':'success'}>{site.error||site.notice}</p> : null
}
function Login() {
  const [show,toggle]=useState(false)
  return <main className="login" style={{backgroundImage:'url("'+base+'kantor.png")'}}>
    <Post action="login" className="panel">
      <Brand/><h1>Masuk admin</h1><Notice/>
      <label>Nama pengguna<input name="username" required autoComplete="username" defaultValue="admin"/></label>
      <label>Kata sandi<span className="password">
        <input type={show?'text':'password'} name="password" autoComplete="current-password" required/>
        <button type="button" className="icon" aria-label={show?'Sembunyikan kata sandi':'Tampilkan kata sandi'} onClick={()=>toggle(!show)}>{show?<EyeOff/>:<Eye/>}</button>
      </span></label><button className="primary"><LockKeyhole/> Masuk</button>
      <a href={base}>Kembali ke beranda</a>
    </Post>
  </main>
}

function Profile() {
  const names = {agency:'Nama dinas',region:'Kabupaten / Kota',email:'Email',phone:'Telepon',address:'Alamat kantor',hours:'Jam layanan',about:'Tentang dinas'}
  return <Post className="panel fields">
    {Object.entries(names).map(([key,label])=><label key={key}>{label}
      {key==='about'?<textarea name={key} rows="5" maxLength="1200" defaultValue={profile[key]} required/>:
      <input type={key==='email'?'email':key==='phone'?'tel':'text'} pattern={key==='phone'?'[0-9\\(\\)+ .\\-]{5,32}':undefined} name={key} required maxLength={key==='phone'?32:120} defaultValue={profile[key]}/>}
    </label>)}
    <button className="primary"><Save/> Simpan profil</button>
  </Post>
}

function Apply({id}) {
  return <Post><button className="primary" name="theme" value={id} disabled={id===theme}><Check/>{id===theme?'Aktif':'Terapkan'}</button></Post>
}

function Thumbnail({t}) {
  const frame=useRef()
  useEffect(()=>{
    const obs=new ResizeObserver(([entry])=>frame.current.style.setProperty('--scale',entry.contentRect.width/1280))
    obs.observe(frame.current)
    return ()=>obs.disconnect()
  },[])
  return <div className="thumbnail" ref={frame} inert>
    <iframe title={t.name} tabIndex={-1} src={base+'admin/preview/'+t.id} scrolling="no"/>
  </div>
}

function Templates() {
  const [preview,setPreview]=useState(null)
  const [phone,setPhone]=useState(false)
  return <>
    <section className="themeGrid">
      {themes.map(t=><article key={t.id} className={'panel '+(theme===t.id?'selected':'')}>
        <button className="cover" onClick={()=>setPreview(t)} aria-label={'Pratinjau '+t.name}><Thumbnail t={t}/></button>
        <div className="themeBody">
          <div className="row"><h2>{t.name}</h2><span className="palette">{t.palette.map(c=><i key={c} style={{background:c}}/>)}</span></div>
          <p>{t.description}</p>
          <div className="row"><button className="outline" onClick={()=>setPreview(t)}><Eye/>Pratinjau</button><Apply id={t.id}/></div>
        </div>
      </article>)}
    </section>
    {preview&&<Dialog title={'Pratinjau · '+preview.name} wide close={()=>setPreview(null)}>
      <div className="row controls"><div className="inline">
        <button className="icon" aria-label="Desktop" aria-pressed={!phone} onClick={()=>setPhone(false)}><Monitor/></button>
        <button className="icon" aria-label="Ponsel" aria-pressed={phone} onClick={()=>setPhone(true)}><Smartphone/></button>
      </div><Apply id={preview.id}/></div>
      <div className={'live'+(phone?' phone':'')}><iframe title="Pratinjau interaktif" src={base+'admin/preview/'+preview.id}/></div>
    </Dialog>}
  </>
}

export default function Admin() {
  const [hash,setHash]=useState(location.hash)
  useEffect(()=>{
    const sync=()=>setHash(location.hash)
    window.addEventListener('hashchange',sync)
    return ()=>window.removeEventListener('hashchange',sync)
  },[])
  if(site.mode==='login')return <Login/>
  const [tab,selected]=hash.slice(1).split('/')
  const kind=Object.hasOwn(sections,tab)?tab:'ringkasan'
  return <div className="dashboard">
    <aside><Brand/><select className="compactTabs" aria-label="Menu dashboard" value={kind} onChange={e=>location.hash=e.target.value}>
      {Object.entries(sections).map(([id,[name]])=><option key={id} value={id}>{name}</option>)}
    </select><div className="tabs">
      {Object.entries(sections).map(([id,[name,Icon]])=>
        <a key={id} className={kind===id?'current':''} href={'#'+id}><Icon/>{name}</a>)}
    </div><Post action="logout"><button><LogOut/> Keluar</button></Post></aside>
    <main>
      <div className="row"><strong>Dashboard admin</strong><a href={base} target="_blank" rel="noreferrer">Lihat situs <ArrowUpRight/></a></div>
      <Notice/>
      <div key={kind} className="appear">
        {kind==='profil'?<><h1>Profil dinas</h1><p>Identitas dan kontak untuk seluruh template.</p><Profile/></>:
          kind==='template'?<><h1>Template website</h1><p>Pratinjau desain sebelum menerapkannya untuk semua pengunjung.</p><Templates/></>:
          <Cms kind={kind} selected={selected}/>}
      </div>
    </main>
  </div>
}
