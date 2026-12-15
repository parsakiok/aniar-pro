import { useMemo, useState } from 'react'
import { Search, Plus, Minus, ShoppingCart, CheckCircle2 } from 'lucide-react'
import { createOrder, money, readStore, type OrderItem } from './restaurantData'
import './Restaurant.css'
export default function POS() {
 const [products]=useState(readStore().products),[query,setQuery]=useState(''),[category,setCategory]=useState('همه'),[cart,setCart]=useState<Record<string,number>>({}),[table,setTable]=useState(''),[done,setDone]=useState('')
 const categories=['همه',...Array.from(new Set(products.map(p=>p.category)))]
 const shown=useMemo(()=>products.filter(p=>p.available&&(category==='همه'||p.category===category)&&p.name.includes(query)),[products,category,query])
 const items:OrderItem[]=products.filter(p=>cart[p.id]>0).map(p=>({productId:p.id,name:p.name,price:p.price,quantity:cart[p.id]}))
 const total=items.reduce((s,x)=>s+x.price*x.quantity,0)
 const submit=()=>{if(!items.length)return;const order=createOrder(items,'staff',table.trim()||'حضوری','ثبت توسط کارکنان');setDone(order.code);setCart({});setTable('')}
 return <div className="restaurant-page"><div className="restaurant-heading"><div><span className="eyebrow">فروش سریع</span><h1>صندوق و ثبت سفارش</h1><p>انتخاب سریع آیتم‌ها؛ بدون تصویر و مراحل اضافه</p></div><span className="local-note">حالت آزمایشی محلی</span></div>
 {done&&<div className="inline-success"><CheckCircle2/> سفارش {done} ثبت شد و به صف سفارش‌ها رفت. <button onClick={()=>setDone('')}>×</button></div>}
 <div className="pos-layout"><section className="pos-products"><div className="pos-toolbar"><div className="pos-search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="جستجوی محصول..."/></div><div className="menu-categories">{categories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div></div><div className="pos-grid">{shown.map(p=><button className="pos-item" key={p.id} onClick={()=>setCart(v=>({...v,[p.id]:(v[p.id]||0)+1}))}><span>{p.name}</span><b>{money(p.price)}</b><small><Plus size={14}/> افزودن</small></button>)}</div></section>
 <aside className="pos-ticket"><h2><ShoppingCart/> سفارش جاری</h2><label>شماره میز / نوع سفارش</label><input value={table} onChange={e=>setTable(e.target.value)} placeholder="مثلاً ۴ یا بیرون‌بر"/><div className="ticket-lines">{items.map(i=><div className="ticket-line" key={i.productId}><div><b>{i.name}</b><small>{money(i.price)}</small></div><div className="qty-control"><button onClick={()=>setCart(v=>({...v,[i.productId]:Math.max(0,v[i.productId]-1)}))}><Minus size={14}/></button><strong>{i.quantity}</strong><button onClick={()=>setCart(v=>({...v,[i.productId]:v[i.productId]+1}))}><Plus size={14}/></button></div></div>)}</div><div className="ticket-total"><span>جمع کل</span><b>{money(total)}</b></div><button className="solid-action" disabled={!items.length} onClick={submit}>ثبت سفارش</button></aside></div>
 </div>
}
