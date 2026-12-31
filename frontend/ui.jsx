import React, {useEffect, useRef} from 'react'
import {X} from 'lucide-react'

export const site = JSON.parse(document.getElementById('portal-data').textContent)
export const {profile, base, theme} = site

export function Brand() {
  return <a href={site.mode==='preview'?'#beranda':base} className="brand">
    <img width="43" height="50" alt="" src={base+'lambang.svg'}/>
    <span>{profile.agency}<small>{profile.region}</small></span>
  </a>
}

export function Dialog({title,close,children,wide=false}) {
  const ref=useRef()
  useEffect(()=>{
    const dialog=ref.current
    dialog.showModal()
    return ()=>dialog.close()
  },[])
  return <dialog aria-label={title} className={wide?'wide':''} ref={ref} onCancel={close}
    onClick={e=>{if(e.target===ref.current)close()}}>
    <div className="dialogContent">
      <div className="row"><h2>{title}</h2><button className="icon" onClick={close} aria-label="Tutup"><X/></button></div>
      {children}
    </div>
  </dialog>
}
