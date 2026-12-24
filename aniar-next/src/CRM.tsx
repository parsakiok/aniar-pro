import { useEffect, useMemo, useState } from 'react'
import { Search, Users, Wallet, Star, Phone, CalendarDays, Save, Settings2 } from 'lucide-react'
import { money, readStore, type CafeOrder } from './restaurantData'
import { readCustomers, saveCustomers, updateCustomer, readLoyaltySettings, saveLoyaltySettings, type CustomerRecord, type LoyaltySettings } from './customerData'
import './Restaurant.css'

type Profile={id:string;name:string;phone:string;orders:CafeOrder[];paidTotal:number;count:number;lastVisit:string;points:number;discountPercent:number;note:string}
const normalize=(v:string)=>v.replace(/[\u200c\s()-]/g,'').trim()
export default function CRM(){
 const [orders,setOrders]=useState<CafeOrder[]>(readStore().orders)
 const [records,setRecords]=useState<CustomerRecord[]>(readCustomers())
 const [settings,setSettings]=useState<LoyaltySettings>(readLoyaltySettings())
 const [query,setQuery]=useState('')
 const [filter,setFilter]=useState<'all'|'loyal'|'vip'|'inactive'>('all')
 const [selectedId,setSelectedId]=useState<string|null>(null)
 const [editName,setEditName]=useState('')
 const [editPhone,setEditPhone]=useState('')
 const [editDiscount,setEditDiscount]=useState('0')
 const [editNote,setEditNote]=useState('')
 const [message,setMessage]=useState('')
 const [showSettings,setShowSettings]=useState(false)
 useEffect(()=>{const refresh=()=>{setOrders(readStore().orders);setRecords(readCustomers());setSettings(readLoyaltySettings())};window.addEventListener('aniyar-store-updated',refresh);window.addEventListener('aniyar-customers-updated',refresh);window.addEventListener('storage',refresh);return()=>{window.removeEventListener('aniyar-store-updated',refresh);window.removeEventListener('aniyar-customers-updated',refresh);window.removeEventListener('storage',refresh)}},[])
 const customers=useMemo<Profile[]>(()=>{
  const ids=new Set<string>()
  const fromOrders=orders.map(o=>({phone:normalize(o.customerPhone||''),name:o.customer||'مشتری'}))
  const all=[...records,...fromOrders.map((o,i)=>({id:'order-'+i,name:o.name,phone:o.phone,createdAt:'',updatedAt:''}))]
  return all.filter(c=>{const key=c.phone?'p:'+c.phone:'n:'+normalize(c.name);if(ids.has(key))return false;ids.add(key);return true}).map(c=>{
   const list=orders.filter(o=>(c.phone&&normalize(o.customerPhone||'')===c.phone)||(!c.phone&&!o.customerPhone&&normalize(o.customer)===normalize(c.name))).sort((a,b)=>+new Date(b.createdAt)-+new Date(a.createdAt))
   const paid=list.filter(o=>o.paid&&o.status!=='cancelled'),total=paid.reduce((s,o)=>s+o.total,0),record=records.find(r=>r.id===c.id)||records.find(r=>c.phone&&normalize(r.phone)===c.phone)
   return {id:record?.id||c.id,name:record?.name||c.name,phone:record?.phone||c.phone,orders:list,paidTotal:total,count:list.length,lastVisit:list[0]?.createdAt||record?.updatedAt||record?.createdAt||'',points:Math.floor(total/settings.pointsPerAmount)+(record?.pointsAdjustment||0),discountPercent:record?.discountPercent||0,note:record?.note||''}
  })
 },[orders,records,settings])
 const tier=(c:Profile)=>c.paidTotal>=settings.vipMin?'VIP':c.paidTotal>=settings.goldMin?'طلایی':c.paidTotal>=settings.silverMin?'نقره‌ای':'برنزی'
 const visible=customers.filter(c=>{const q=normalize(query),match=!q||normalize(c.name).includes(q)||normalize(c.phone).includes(q),age=c.lastVisit?Date.now()-new Date(c.lastVisit).getTime():Infinity;return match&&(filter==='all'||(filter==='loyal'&&c.count>=3)||(filter==='vip'&&tier(c)==='VIP')||(filter==='inactive'&&age>settings.inactiveDays*86400000))}).sort((a,b)=>b.paidTotal-a.paidTotal)
 const selected=customers.find(c=>c.id===selectedId)
 useEffect(()=>{if(selected){setEditName(selected.name);setEditPhone(selected.phone);setEditDiscount(String(selected.discountPercent));setEditNote(selected.note)}},[selectedId,records.length])
 const revenue=orders.filter(o=>o.paid&&o.status!=='cancelled').reduce((s,o)=>s+o.total,0)
 const saveProfile=()=>{if(!selected)return;try{updateCustomer(selected.id,{name:editName.trim(),phone:editPhone.trim(),discountPercent:Math.max(0,Math.min(100,Number(editDiscount)||0)),note:editNote});setRecords(readCustomers());setMessage('پروفایل مشتری ذخیره شد.')}catch(e){setMessage(e instanceof Error?e.message:'ذخیره انجام نشد.')}}
 const persistSettings=()=>{saveLoyaltySettings(settings);setShowSettings(false);setMessage('قوانین باشگاه ذخیره شد.')}
 return <div className="restaurant-page crm-page">
  <div className="restaurant-heading"><div><span className="eyebrow"><Users size={15}/> باشگاه مشتریان</span><h1>باشگاه مشتریان</h1><p>پرونده مشتری‌ها، وفاداری و سوابق خرید</p></div><button className="subtle-action" onClick={()=>setShowSettings(v=>!v)}><Settings2 size={16}/> تنظیمات وفاداری</button></div>
  <div className="crm-stats"><div className="crm-stat"><span><Users size={17}/> کل مشتریان</span><b>{customers.length.toLocaleString('fa-IR')}</b><small>پرونده‌های ثبت‌شده و سفارش‌ها</small></div><div className="crm-stat"><span><Wallet size={17}/> فروش تسویه‌شده</span><b>{money(revenue)}</b><small>از سفارش‌های پرداخت‌شده</small></div><div className="crm-stat"><span><Star size={17}/> امتیازها</span><b>{customers.reduce((s,c)=>s+c.points,0).toLocaleString('fa-IR')}</b><small>هر {settings.pointsPerAmount.toLocaleString('fa-IR')} تومان = ۱ امتیاز</small></div><div className="crm-stat"><span><Users size={17}/> مشتریان VIP</span><b>{customers.filter(c=>tier(c)==='VIP').length.toLocaleString('fa-IR')}</b><small>بر اساس حد خرید تعریف‌شده</small></div></div>
  {showSettings&&<section className="crm-directory" style={{marginBottom:14}}><div className="crm-section-head"><div><h2>قوانین باشگاه</h2><p>مقادیر به تومان هستند؛ تغییرات فعلاً روی همین مرورگر ذخیره می‌شوند.</p></div></div><div className="crm-settings-grid">{([{key:'pointsPerAmount',label:'مبلغ لازم برای هر امتیاز'},{key:'silverMin',label:'حد خرید نقره‌ای'},{key:'goldMin',label:'حد خرید طلایی'},{key:'vipMin',label:'حد خرید VIP'},{key:'inactiveDays',label:'روزهای غیرفعال بودن'},{key:'rewardPoints',label:'امتیاز لازم برای پاداش'},{key:'rewardDiscount',label:'درصد تخفیف پاداش'}] as const).map(item=><label key={item.key}>{item.label}<input type="number" min="0" value={settings[item.key]} onChange={e=>setSettings(s=>({...s,[item.key]:Math.max(0,Number(e.target.value)||0)}))}/></label>)}</div><button className="pos-register-button" onClick={persistSettings}>ذخیره قوانین</button></section>}
  <section className="crm-main"><div className="crm-directory"><div className="crm-section-head"><div><h2>مشتریان</h2><p>{visible.length.toLocaleString('fa-IR')} پرونده</p></div><div className="crm-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="نام یا شماره موبایل..."/></div></div><div className="crm-filters">{([{id:'all',label:'همه'},{id:'loyal',label:'وفادار'},{id:'vip',label:'VIP'},{id:'inactive',label:'غیرفعال'}] as const).map(f=><button key={f.id} className={filter===f.id?'active':''} onClick={()=>setFilter(f.id)}>{f.label}</button>)}</div><div className="crm-customer-list">{visible.map(c=><button className={selectedId===c.id?'crm-customer selected':'crm-customer'} key={c.id} onClick={()=>{setSelectedId(c.id);setMessage('')}}><span className="crm-avatar">{c.name.slice(0,1)}</span><span className="crm-customer-info"><b>{c.name}</b><small>{c.phone||'بدون شماره'}</small></span><span className="crm-customer-metrics"><b>{money(c.paidTotal)}</b><small>{c.count} سفارش</small></span><span className="crm-tier">{tier(c)}</span></button>)}</div></div>
  <aside className="crm-profile">{selected?<><div className="crm-profile-top"><div className="crm-avatar large">{selected.name.slice(0,1)}</div><div><h2>{selected.name}</h2><span className="crm-tier">{tier(selected)}</span></div></div><div className="crm-profile-stats"><div><small>تعداد سفارش</small><b>{selected.count}</b></div><div><small>خرید پرداخت‌شده</small><b>{money(selected.paidTotal)}</b></div><div><small>امتیاز</small><b>{selected.points.toLocaleString('fa-IR')}</b></div><div><small>تخفیف اختصاصی</small><b>{selected.discountPercent}٪</b></div></div><h3 style={{margin:'18px 0 10px'}}>ویرایش پرونده</h3><div className="crm-edit-fields"><label>نام و نام خانوادگی<input value={editName} onChange={e=>setEditName(e.target.value)}/></label><label>شماره موبایل<input value={editPhone} onChange={e=>setEditPhone(e.target.value)}/></label><label>تخفیف اختصاصی (درصد)<input type="number" min="0" max="100" value={editDiscount} onChange={e=>setEditDiscount(e.target.value)}/></label><label>یادداشت مشتری<textarea value={editNote} onChange={e=>setEditNote(e.target.value)}/></label><button className="pos-register-button" onClick={saveProfile}><Save size={15}/> ذخیره تغییرات</button>{message&&<small>{message}</small>}</div><div className="crm-history-title"><h3>تاریخچه سفارش‌ها</h3><span>{selected.orders.length} مورد</span></div><div className="crm-history">{selected.orders.map(o=><div className="crm-history-row" key={o.id}><div><b>سفارش #{o.code}</b><small><CalendarDays size={12}/>{new Date(o.createdAt).toLocaleDateString('fa-IR')}</small><small>{o.items.map(i=>i.name+' × '+i.quantity).join('، ')}</small></div><strong>{money(o.total)}</strong></div>)}</div></>:<div className="crm-profile-placeholder"><div><Users size={30}/></div><b>پرونده مشتری</b><p>برای مشاهده و ویرایش، مشتری را انتخاب کن.</p></div>}</aside></section>
  <div className="crm-footnote"><Phone size={16}/> شناسه یکتای مشتری شماره موبایل است؛ نام یکسان با شماره‌های متفاوت پرونده جداگانه می‌سازد. اتصال دیتابیس و پیامک واقعی برای مرحله پایانی باقی می‌ماند.</div>
 </div>
}
