import { useMemo, useState } from 'react'
import { CalendarDays, ReceiptText } from 'lucide-react'
import { money, readStore } from './restaurantData'
import './Restaurant.css'
export default function Invoices(){
 const purchases=readStore().purchases
 const [mode,setMode]=useState<'month'|'day'>('month')
 const [selected,setSelected]=useState(new Date().toISOString().slice(0,7))
 const filtered=useMemo(()=>purchases.filter(p=>mode==='month'?p.date.startsWith(selected):p.date===selected),[purchases,mode,selected])
 const total=filtered.reduce((s,p)=>s+p.paidTotal,0)
 const grouped=Object.groupBy?Object.groupBy(filtered,p=>p.date):filtered.reduce<Record<string,typeof filtered>>((a,p)=>{(a[p.date]??=[]).push(p);return a},{})
 return <div className="restaurant-page"><div className="restaurant-heading"><div><span className="eyebrow">بایگانی مالی</span><h1>فاکتورها</h1><p>مشاهده فاکتورهای خرید و جمع هزینه‌ها در بازه دلخواه</p></div><ReceiptText size={28}/></div>
 <div className="invoice-filter"><div className="purchase-unit-choice"><span>نمایش بر اساس</span><div><button className={mode==='month'?'selected':''} onClick={()=>{setMode('month');setSelected(new Date().toISOString().slice(0,7))}}>ماهانه</button><button className={mode==='day'?'selected':''} onClick={()=>{setMode('day');setSelected(new Date().toISOString().slice(0,10))}}>روزانه</button></div></div><label>{mode==='month'?'انتخاب ماه':'انتخاب روز'}<input type={mode==='month'?'month':'date'} value={selected} onChange={e=>setSelected(e.target.value)}/></label></div>
 <div className="invoice-total"><span>جمع هزینه خرید در این بازه</span><strong>{money(total)}</strong><small>{filtered.length.toLocaleString('fa-IR')} ردیف خرید</small></div>
 <div className="invoice-days">{Object.entries(grouped).sort(([a],[b])=>b.localeCompare(a)).map(([date,items])=><section className="invoice-day" key={date}><header><b><CalendarDays size={16}/> {new Date(date+'T12:00:00').toLocaleDateString('fa-IR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</b><strong>{money(items.reduce((s,p)=>s+p.paidTotal,0))}</strong></header>{items.map(p=><div className="invoice-line" key={p.id}><div><b>{p.productName}</b><small>{p.invoiceCode} · {p.supplier} · {p.quantity} {p.unit}</small><small>اصل: {money(p.subtotal)} | تخفیف: {money(p.discountAmount)}</small></div><strong>{money(p.paidTotal)}</strong></div>)}</section>)}
 {filtered.length===0&&<div className="empty-orders">در این بازه فاکتوری ثبت نشده است.</div>}</div></div>
}