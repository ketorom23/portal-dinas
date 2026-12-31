import { FileSearch, MessagesSquare, ChartNoAxesCombined, AtSign, RadioTower, ShieldCheck, Building2, MonitorSmartphone } from 'lucide-react'

export const themes = [
  { id: 'nusantara', name: 'Nusantara', description: 'Pencarian dan akses cepat ke layanan warga.', palette: ['#006452','#1b936a','#ffc94b'] },
  { id: 'cakrawala', name: 'Cakrawala', description: 'Profil instansi dengan panel layanan terperinci.', palette: ['#142e59','#1765ba','#72c7e4'] },
  { id: 'warta', name: 'Warta', description: 'Berita utama dan informasi terkini di depan.', palette: ['#762524','#c25936','#e3ba76'] }
]


import {Newspaper, Tags, CalendarDays, Images, Megaphone, PanelsTopLeft, Building, Files, CircleHelp, LayoutDashboard, Grid2X2} from 'lucide-react'
import {site,base} from './ui'

export const icons={FileSearch,MessagesSquare,ChartNoAxesCombined,AtSign,RadioTower,ShieldCheck,Building2,MonitorSmartphone}
export const iconNames=['Informasi','Percakapan','Statistik','Email','Jaringan','Keamanan','Kantor','Digital']
export const sections={
  ringkasan:['Ringkasan',LayoutDashboard],berita:['Berita',Newspaper],kategori:['Kategori berita',Tags],
  kegiatan:['Kegiatan',CalendarDays],galeri:['Galeri',Images],pengumuman:['Pengumuman',Megaphone],
  layanan:['Layanan',Grid2X2],dokumen:['Dokumen',Files],faq:['Tanya jawab',CircleHelp],
  profil:['Profil dinas',Building],template:['Template',PanelsTopLeft]
}
export const dateText=day=>day?new Date(day+'T12:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):''
export const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Jakarta'}).format(new Date())
export const mediaUrl=id=>base+'media/'+id
export function photos(item){
  return [...(item.cover?[base+item.cover]:[]),...item.media.map(mediaUrl)]
}
export const cover=item=>photos(item)[0]||base+'kantor.png'
export const byKind=kind=>site.items.filter(i=>i.kind===kind)
export const categories=byKind('kategori').sort((a,b)=>a.title.localeCompare(b.title))
export const news=byKind('berita')
export const services=byKind('layanan').reverse()
export const agenda=byKind('kegiatan').sort((a,b)=>{
  const past=a.day<today(), other=b.day<today()
  return past!==other?Number(past)-Number(other):(past?-1:1)*(a.day+a.hour).localeCompare(b.day+b.hour)
})
export const collection=kind=>kind==='layanan'?services:kind==='kegiatan'?agenda:byKind(kind)
export const searchable=site.items.filter(i=>i.kind!=='kategori')
export const match=(item,q)=>[item.title,item.body,item.categoryName,item.tag,item.place,sections[item.kind][0]].join(' ').toLowerCase().includes(q.trim().toLowerCase())
