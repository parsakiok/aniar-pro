import { useEffect, useMemo, useState } from 'react'
import { Search, Users, Crown, Gift, Wallet, TrendingUp, Phone, CalendarDays, Star } from 'lucide-react'
import { money, readStore, type CafeOrder } from './restaurantData'
import './Restaurant.css'

type CustomerProfile = { id:string; name:string; phone:string; orders:CafeOrder[]; paidTotal:number; count:number; favorite:string; favoriteCount:number; lastVisit:string; points:number; cashback:number }
const normalize=(value:string)=>value.replace(/[\u200c\s()-]/g,'').trim()
const buildCustomers=(orders:CafeOrder[]):CustomerProfile[]=>{
 const map=new Map<string,CafeOrder[]>()
 orders.forEach(order=>{
  const phone=normalize(order.customerPhone||'')
  const name=normalize(order.customer||'مشتری')
  const key=phone?'phone:'+phone:'name:'+name
  map.set(key,[...(map.get(key)||[]),order])
 })
 return Array.from(map.entries()).map(([id,list])=>{
  const sorted=[...list].sort((a,b)=>new Date(b.createdAt).getTime()-new Date(a.createdAt).getTime())
  const paid=sorted.filter(o=>o.paid&&o.status!=='cancelled')
  const total=paid.reduce((sum,o)=>sum+o.total,0)
  const counts=new Map<string,number>()
  paid.forEach(o=>o.items.forEach(i=>counts.set(i.name,(counts.get(i.name)||0)+i.quantity)))
  const favorite=[...counts.entries()].sort((a,b)=>b[1]-a[1])[0]
  return {id,name:sorted[0].customer||'مشتری',phone:sorted.find(o=>o.customerPhone)?.customerPhone||'',orders:sorted,paidTotal:total,count:sorted.length,favorite:favorite?.[0]||'—',favoriteCount:favorite?.[1]||0,lastVisit:sorted[0].createdAt,points:Math.floor(total/10000),cashback:Math.floor(total*.02)}
 })
}
export default function CRM(){
 const [orders,setOrders]=useState<CafeOrder[]>(readStore().orders)
 const [query,setQuery]=useState('')
 const [filter,setFilter]=useState<'all'|'loyal'|'vip'|'inactive'>('all')
 const [selectedId,setSelectedId]=useState<string|null>(null)
 useEffect(()=>{const refresh=()=>setOrders(readStore().orders);window.addEventListener('aniyar-store-updated',refresh);window.addEventListener('storage',refresh);return()=>{window.removeEventListener('aniyar-store-updated',refresh);window.removeEventListener('storage',refresh)}},[])
 const customers=useMemo(()=>buildCustomers(orders),[orders])
 const visible=customers.filter(c=>{
  const q=normalize(query)
  const match=!q||normalize(c.name).includes(q)||normalize(c.phone).includes(q)
  const age=Date.now()-new Date(c.lastVisit).getTime()
  const status=filter==='all'||(filter==='loyal'&&c.count>=3)||(filter==='vip'&&c.paidTotal>=2000000)||(filter==='inactive'&&age>30*86400000)
  return match&&status
 }).sort((a,b)=>b.paidTotal-a.paidTotal)
 const selected=customers.find(c=>c.id===selectedId)
 const paidOrders=orders.filter(o=>o.paid&&o.status!=='cancelled')
 const revenue=paidOrders.reduce((s,o)=>s+o.total,0)
 const points=customers.reduce((s,c)=>s+c.points,0)
 const cashback=customers.reduce((s,c)=>s+c.cashback,0)
 const tier=(c:CustomerProfile)=>c.paidTotal>=5000000?'VIP':c.paidTotal>=2000000?'طلایی':c.paidTotal>=700000?'نقره‌ای':'برنزی'
 return <div className="restaurant-page crm-page">
  <div className="restaurant-heading"><div><span className="eyebrow"><Users size={15}/> ارتباط هوشمند با مشتری</span><h1>CRM و باشگاه مشتریان</h1><p>شناخت عادت خرید، مشتریان وفادار و ارزش هر رابطه</p></div><span className="crm-live"><span/> اطلاعات سفارش‌ها</span></div>
  <div className="crm-stats">
   <div className="crm-stat"><span><Users size={17}/> کل مشتریان</span><b>{customers.length.toLocaleString('fa-IR')}</b><small>بر اساس نام و شماره موبایل</small></div>
   <div className="crm-stat"><span><Wallet size={17}/> فروش ثبت‌شده</span><b>{money(revenue)}</b><small>فقط سفارش‌های تسویه‌شده</small></div>
   <div className="crm-stat"><span><Star size={17}/> امتیازهای کسب‌شده</span><b>{points.toLocaleString('fa-IR')}</b><small>هر ۱۰ هزار تومان = ۱ امتیاز</small></div>
   <div className="crm-stat"><span><Gift size={17}/> اعتبار بازگشت وجه</span><b>{money(cashback)}</b><small>۲٪ از خریدهای پرداخت‌شده</small></div>
  </div>
  <section className="crm-main">
   <div className="crm-directory">
    <div className="crm-section-head"><div><h2>مشتریان</h2><p>{visible.length.toLocaleString('fa-IR')} پرونده قابل نمایش</p></div><div className="crm-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="نام یا شماره موبایل..."/></div></div>
    <div className="crm-filters">{([{id:'all',label:'همه'},{id:'loyal',label:'وفادار'},{id:'vip',label:'VIP'},{id:'inactive',label:'غیرفعال +۳۰ روز'}] as const).map(f=><button key={f.id} className={filter===f.id?'active':''} onClick={()=>setFilter(f.id)}>{f.label}</button>)}</div>
    <div className="crm-customer-list">{visible.map(c=><button className={selectedId===c.id?'crm-customer selected':'crm-customer'} key={c.id} onClick={()=>setSelectedId(c.id)}>
      <span className="crm-avatar">{c.name.slice(0,1)}</span><span className="crm-customer-info"><b>{c.name}</b><small>{c.phone||'شماره موبایل ثبت نشده'}</small></span><span className="crm-customer-metrics"><b>{money(c.paidTotal)}</b><small>{c.count.toLocaleString('fa-IR')} سفارش</small></span><span className="crm-tier">{tier(c)}</span>
    </button>)}{visible.length===0&&<div className="crm-empty"><Users size={30}/><b>مشتری‌ای پیدا نشد</b><span>با ثبت سفارش و وارد کردن نام و شماره موبایل، پرونده مشتری ساخته می‌شود.</span></div>}</div>
   </div>
   <aside className="crm-profile">
    {selected?<><div className="crm-profile-top"><div className="crm-avatar large">{selected.name.slice(0,1)}</div><div><h2>{selected.name}</h2><span className="crm-tier">{tier(selected)}</span></div></div>
      <div className="crm-contact"><Phone size={15}/>{selected.phone||'شماره موبایل ثبت نشده'}</div>
      <div className="crm-profile-stats"><div><small>تعداد سفارش</small><b>{selected.count.toLocaleString('fa-IR')}</b></div><div><small>خرید پرداخت‌شده</small><b>{money(selected.paidTotal)}</b></div><div><small>امتیاز</small><b>{selected.points.toLocaleString('fa-IR')}</b></div><div><small>اعتبار ۲٪</small><b>{money(selected.cashback)}</b></div></div>
      <div className="crm-favorite"><span><Crown size={16}/> محبوب‌ترین محصول</span><b>{selected.favorite}</b><small>{selected.favoriteCount.toLocaleString('fa-IR')} بار در سفارش‌های تسویه‌شده</small></div>
      <div className="crm-history-title"><h3>تاریخچه سفارش‌ها</h3><span>{selected.orders.length.toLocaleString('fa-IR')} مورد</span></div>
      <div className="crm-history">{selected.orders.map(o=><div className="crm-history-row" key={o.id}><div><b>سفارش #{o.code}</b><small><CalendarDays size={12}/>{new Date(o.createdAt).toLocaleDateString('fa-IR')}</small><small>{o.items.map(i=>i.name+' × '+i.quantity).join('، ')}</small></div><strong>{money(o.total)}</strong><em className={o.paid?'paid':'unpaid'}>{o.paid?'پرداخت‌شده':'پرداخت‌نشده'}</em></div>)}</div>
    </>:<div className="crm-profile-placeholder"><div><Users size={30}/></div><b>پرونده مشتری</b><p>برای مشاهده جزئیات، یک مشتری را از فهرست انتخاب کن.</p></div>}
   </aside>
  </section>
  <div className="crm-footnote"><TrendingUp size={16}/> امتیاز و اعتبار این نسخه به‌صورت تحلیلی از سفارش‌های پرداخت‌شده محاسبه می‌شوند؛ امکان خرج‌کردن/تبدیل آن‌ها و پیامک خودکار در مرحله بعد به زیرساخت باشگاه متصل می‌شود.</div>
 </div>
}
