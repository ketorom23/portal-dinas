import React,{useEffect,useState} from 'react'
import {Plus, Search, Check, Pencil, Trash2, Download, Archive, Send, ImagePlus, ChevronRight, FileText, CalendarDays, ArrowUpRight} from 'lucide-react'
import {Dialog,base,site,profile,refreshAdminToken} from './ui'
import {sections,icons,iconNames,byKind,photos,cover,categories,mediaUrl,today,dateText,match,news} from './content'

function Overview(){
  return <>
    <section className="welcome">
      <div><small>{profile.region}</small><h2>Ruang redaksi</h2>
      <p>Kelola informasi dan layanan untuk warga.</p>
      <a href="#berita/baru" className="primary"><Plus/> Tulis berita</a></div>
      <img src={base+'kantor.png'} alt=""/>
    </section>
    <div className="stats">{['berita','kegiatan','galeri','pengumuman'].map(k=>{
      const [name,Icon]=sections[k],items=byKind(k)
      return <a key={k} className="panel" href={'#'+k}><div className="row"><Icon/><ArrowUpRight/></div>
        <strong>{items.filter(x=>x.published).length}</strong>{name}<small>{items.filter(x=>!x.published).length} draf</small></a>
    })}</div>
    <section className="panel recent">
      <div className="row"><h2>Berita terakhir</h2><a className="more" href="#berita">Kelola <ChevronRight/></a></div>
      {news.slice(0,4).map(n=><a className="lineItem" key={n.id} href={'#berita/'+n.id}>
        <img src={cover(n)} alt=""/><div><strong>{n.title}</strong><small>{n.categoryName} · {dateText(n.day)}</small></div><Badge item={n}/><ChevronRight/></a>)}
      {!news.length&&<p>Belum ada berita.</p>}
    </section>
  </>
}
function Badge({item}){
  return <small className={'badge '+(item.published?'visible':'')}>{item.published?'Terbit':'Draf'}</small>
}

async function sendContent(data) {
  const headers = { 'X-Requested-With': 'XMLHttpRequest', Accept: 'application/json' }
  const [tokenName] = site.csrf
  const post = () => fetch(base + 'admin/konten', { method: 'POST', body: data, headers })
  data.set(tokenName, site.csrf[1])
  const response = await post()
  if (response.status !== 403) return response

  // Another tab may have regenerated the token. Only retry a rejected request.
  const refresh = await refreshAdminToken()
  if (!refresh.ok) return refresh

  data.set(tokenName, site.csrf[1])
  return post()
}

function Upload({item}){
  const gallery=item.kind==='galeri',pdf=item.kind==='dokumen'
  const [files,set]=useState([])
  useEffect(()=>()=>files.forEach(f=>URL.revokeObjectURL(f.url)),[files])
  return <div className="spanAll upload">
    {pdf&&item.media.length>0&&<a href={mediaUrl(item.media[0])} className="more"><Download/> PDF tersimpan</a>}
    {!pdf&&<div className="photoStrip">{photos(item).map((url,i)=>
      <label key={url}><img src={url} alt={'Foto '+(i+1)}/><span><input type="checkbox" name="remove[]" value={item.cover&&i===0?'cover':item.media[item.cover?i-1:i]}/> Hapus</span></label>)}
      {files.map(f=><img key={f.url} src={f.url} alt={f.name}/>)}</div>}
    <label className="drop"><span><ImagePlus/> {pdf?'Unggah PDF':gallery?'Tambah foto album':'Pilih gambar sampul'}</span>
      <input type="file" name="files[]" accept={pdf?'application/pdf':'image/jpeg,image/png,image/webp'} multiple={gallery}
        onChange={e=>{if(!pdf)set(Array.from(e.target.files,f=>({url:URL.createObjectURL(f),name:f.name})))}}/>
      <small>{pdf?'PDF':'JPG, PNG, WebP'} · Maks. 2 MB per berkas{gallery?' · 12 foto per album':''}</small></label>
  </div>
}

function Editor({item,close,save,busy,error}){
  const {kind}=item,cat=kind==='kategori',service=kind==='layanan',faq=kind==='faq'
  const timed=!cat&&!service&&!faq
  const [icon,choose]=useState(item.icon||'FileSearch')
  const Icon=icons[icon]||FileText
  const label=sections[kind][0].toLowerCase()
  return <Dialog title={(item.id?'Edit ':'Tambah ')+label} close={()=>!busy&&close()}>
    <form className="editor" onSubmit={e=>{
      e.preventDefault()
      const data=new FormData(e.currentTarget)
      data.set('published',e.nativeEvent.submitter?.value||'0')
      save('save',item,data)
    }}>
      <label className="spanAll">{cat?'Nama kategori':faq?'Pertanyaan':'Judul'}
        <input maxLength={cat?60:180} name="title" defaultValue={item.title} required autoFocus/></label>
      {kind==='berita'&&<label>Kategori berita<select name="category" required defaultValue={item.category||''}>
        <option value="" disabled>Pilih kategori</option>
        {categories.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}
      </select></label>}
      {timed&&<label>{kind==='kegiatan'?'Tanggal kegiatan':'Tanggal tampilan'}<input type="date" name="day" required defaultValue={item.day||today()}/></label>}
      {kind==='kegiatan'&&<>
        <label>Waktu setempat<input type="time" name="hour" required defaultValue={item.hour||'09:00'}/></label>
        <label className="spanAll">Lokasi<input name="place" maxLength="180" required defaultValue={item.place}/></label>
      </>}
      {service&&<>
        <label>Subjudul<input name="tag" maxLength="60" required defaultValue={item.tag}/></label>
        <label>Ikon<span className="inline"><Icon/><select name="icon" value={icon} onChange={e=>choose(e.target.value)}>
          {Object.keys(icons).map((k,i)=><option key={k} value={k}>{iconNames[i]}</option>)}</select></span></label>
      </>}
      {!cat&&<label className="spanAll">{faq?'Jawaban':kind==='berita'?'Isi berita':'Deskripsi'}
        <textarea name="body" rows={kind==='berita'?8:4} maxLength="30000" defaultValue={item.body} required={!['galeri','dokumen'].includes(kind)}/></label>}
      {service&&<label className="spanAll">Cara mengajukan<textarea name="steps" rows="3" maxLength="3000" defaultValue={item.steps} required/></label>}
      {timed&&<Upload item={item}/>}
      {error&&<p role="alert" className="error spanAll">{error}</p>}
      <div className="formBar spanAll">
        {!cat&&<button disabled={busy} value="0" className="outline"><Archive/>{item.published?'Jadikan draf':'Simpan draf'}</button>}
        <button disabled={busy} value="1" className="primary"><Check/>{busy?'Menyimpan…':cat?'Simpan':item.published?'Perbarui':'Terbitkan'}</button>
      </div>
    </form>
  </Dialog>
}

export default function Cms({kind,selected}){
  const [query,find]=useState(''),[filter,choose]=useState(''),[state,status]=useState('')
  const [busy,setBusy]=useState(false),[error,show]=useState('')
  const [notice]=useState(()=>sessionStorage.getItem('portalNotice'))
  useEffect(()=>{sessionStorage.removeItem('portalNotice')},[])
  useEffect(()=>show(''),[selected])
  if(kind==='ringkasan')return <Overview/>
  const all=byKind(kind),cat=kind==='kategori',name=sections[kind][0]
  const item=selected==='baru'?{kind,media:[]}:all.find(n=>String(n.id)===selected)
  const rows=all.filter(n=>match(n,query)&&(!filter||String(n.category)===filter)&&(!state||String(n.published)===state))
  const categoryNeeded=kind==='berita'&&!categories.length
  const close=()=>{location.hash=kind}
  async function save(action,row,data=new FormData()){
    if(busy)return
    if(action==='delete'&&!confirm('Hapus “'+row.title+'” beserta lampirannya?'))return
    const files=data.getAll('files[]').filter(f=>f.name)
    const limits=site.uploadLimits
    if(files.some(f=>f.size>limits.file)){
      show('Ukuran maksimal '+(limits.file/1048576).toFixed(1)+' MB per berkas.');return
    }
    if(files.length>limits.count || (limits.post>0 && files.reduce((s,f)=>s+f.size,0)+65536>limits.post)){
      show('Unggahan melebihi batas server. Simpan sebagian foto dahulu, lalu tambahkan sisanya lewat Edit.');return
    }
    data.set('fileCount',String(files.length))
    setBusy(true);show('')
    Object.entries({kind,id:row.id||0,revision:row.revision||0,action}).forEach(([name,value])=>data.set(name,value))
    try{
      const response=await sendContent(data)
      if(response.status===403||response.status===401)throw Error('Sesi tidak valid. Muat ulang halaman dan masuk kembali.')
      if(response.status===413)throw Error('Ukuran unggahan melebihi batas server.')
      const result=await response.json()
      if(result.csrf)site.csrf[1]=result.csrf
      if(!response.ok||!result.ok)throw Error(result.error||'Konten tidak dapat disimpan.')
      sessionStorage.setItem('portalNotice',name+' berhasil '+(action==='delete'?'dihapus.':cat?'disimpan.':(action==='toggle'?!row.published:data.get('published')==='1')?'diterbitkan.':'disimpan sebagai draf.'))
      history.replaceState(null,'','#'+kind)
      location.reload()
    }catch(err){
      show(err instanceof SyntaxError?'Periksa ukuran unggahan atau muat ulang halaman.':err.message)
      setBusy(false)
    }
  }
  return <div className="manager">
    <div className="row managementHead"><h1>{name}</h1>
      <a className="primary" href={categoryNeeded?'#kategori/baru':'#'+kind+'/baru'}><Plus/> {categoryNeeded?'Buat kategori':cat?'Tambah kategori':'Tambah '+name.toLowerCase()}</a>
    </div>
    {notice&&<p role="status" className="success">{notice}</p>}
    {error&&!item&&<p className="error" role="alert">{error}</p>}
    {categoryNeeded&&<p>Buat kategori terlebih dahulu sebelum menulis berita.</p>}
    <div className="panel records">
      <div className="filters">
        <label className="filterInput"><Search/><input aria-label="Cari konten" type="search" placeholder={'Cari '+name.toLowerCase()} value={query} onChange={e=>find(e.target.value)}/></label>
        {kind==='berita'&&<select aria-label="Kategori" value={filter} onChange={e=>choose(e.target.value)}>
          <option value="">Semua kategori</option>{categories.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select>}
        {!cat&&<select aria-label="Status" value={state} onChange={e=>status(e.target.value)}><option value="">Semua status</option><option value="1">Terbit</option><option value="0">Draf</option></select>}
      </div>
      {rows.map(row=>{
        const Icon=sections[kind][1]
        return <div key={row.id} className="lineItem">
          {['berita','galeri'].includes(kind)?<img src={cover(row)} alt=""/>:<span className="tileIcon tone0"><Icon/></span>}
          <div><a href={'#'+kind+'/'+row.id}><strong>{row.title}</strong></a>
            <small>{cat?news.filter(n=>n.category===row.id).length+' berita':[row.categoryName,row.tag,dateText(row.day),row.hour,row.place].filter(Boolean).join(' · ')}</small></div>
          {!cat&&<Badge item={row}/>}
          <span className="actions">
            {!cat&&<button className="icon" disabled={busy} title={row.published?'Jadikan draf':'Terbitkan'} onClick={()=>save('toggle',row)}>{row.published?<Archive/>:<Send/>}</button>}
            <a className="icon" title="Edit" href={'#'+kind+'/'+row.id}><Pencil/></a>
            <button disabled={busy} className="icon danger" title="Hapus" onClick={()=>save('delete',row)}><Trash2/></button>
          </span>
        </div>
      })}
      {!rows.length&&<p className="empty">{all.length?'Tidak ada hasil yang cocok.':'Belum ada konten.'}</p>}
    </div>
    {item&&!categoryNeeded&&<Editor key={selected} {...{item,save,close,error,busy}}/>}
  </div>
}
