import { useMemo, useState } from 'react'
import { Search, Plus, Minus, ShoppingCart, CheckCircle2, CreditCard, Clock3 } from 'lucide-react'
import { createOrder, money, readStore, type OrderItem } from './restaurantData'
import './Restaurant.css'

export default function POS() {
 const [products] = useState(readStore().products)
 const [query, setQuery] = useState('')
 const [category, setCategory] = useState('همه')
 const [cart, setCart] = useState<Record<string, number>>({})
 const [table, setTable] = useState('')
 const [customer, setCustomer] = useState('')
 const [paymentMode, setPaymentMode] = useState<'now' | 'later'>('now')
 const [done, setDone] = useState<{code:string;paid:boolean}|null>(null)
 const categories = ['همه', ...Array.from(new Set(products.map(p => p.category)))]
 const shown = useMemo(() => products.filter(p => p.available && (category === 'همه' || p.category === category) && p.name.includes(query)), [products, category, query])
 const items: OrderItem[] = products.filter(p => cart[p.id] > 0).map(p => ({productId:p.id, name:p.name, price:p.price, quantity:cart[p.id]}))
 const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
 const submit = () => {
  if (!items.length) return
  const order = createOrder(items, 'staff', table.trim() || 'حضوری', customer.trim() || 'مشتری حضوری', paymentMode === 'now')
  setDone({code:order.code, paid:order.paid})
  setCart({})
  setTable('')
  setCustomer('')
  setPaymentMode('now')
 }
 return <div className="restaurant-page">
  <div className="restaurant-heading"><div><span className="eyebrow">فروش سریع</span><h1>صندوق و ثبت سفارش</h1><p>ثبت سفارش با پرداخت فوری یا تسویه در پایان</p></div><span className="local-note">حالت آزمایشی محلی</span></div>
  {done && <div className="inline-success"><CheckCircle2/> سفارش {done.code} ثبت شد؛ {done.paid ? 'پرداخت با موفقیت ثبت شد.' : 'به‌عنوان بدهیِ پرداخت‌نشده ذخیره شد.'}<button onClick={() => setDone(null)}>×</button></div>}
  <div className="pos-layout">
   <section className="pos-products"><div className="pos-toolbar"><div className="pos-search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="جستجوی محصول..."/></div><div className="menu-categories">{categories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div></div>
    <div className="pos-grid">{shown.map(p=><button className="pos-item" key={p.id} onClick={()=>setCart(v=>({...v,[p.id]:(v[p.id]||0)+1}))}><span>{p.name}</span><b>{money(p.price)}</b><small><Plus size={14}/> افزودن</small></button>)}</div>
    {shown.length===0 && <div className="empty-orders">محصولی با این مشخصات پیدا نشد.</div>}
   </section>
   <aside className="pos-ticket"><h2><ShoppingCart/> سفارش جاری</h2>
    <label>شماره میز / نوع سفارش</label><input value={table} onChange={e=>setTable(e.target.value)} placeholder="مثلاً ۴ یا بیرون‌بر"/>
    <label>نام مشتری <span className="optional-label">اختیاری</span></label><input value={customer} onChange={e=>setCustomer(e.target.value)} placeholder="برای سفارش‌های تسویه در پایان"/>
    <div className="ticket-lines">{items.map(i=><div className="ticket-line" key={i.productId}><div><b>{i.name}</b><small>{money(i.price)}</small></div><div className="qty-control"><button aria-label="کم کردن تعداد" onClick={()=>setCart(v=>({...v,[i.productId]:Math.max(0,v[i.productId]-1)}))}><Minus size={14}/></button><strong>{i.quantity}</strong><button aria-label="افزایش تعداد" onClick={()=>setCart(v=>({...v,[i.productId]:v[i.productId]+1}))}><Plus size={14}/></button></div></div>)}</div>
    <div className="ticket-total"><span>جمع کل</span><b>{money(total)}</b></div>
    <div className="payment-choice"><span>روش تسویه</span><div className="payment-options"><button type="button" className={paymentMode==='now'?'active':''} onClick={()=>setPaymentMode('now')}><CreditCard size={16}/> پرداخت فوری</button><button type="button" className={paymentMode==='later'?'active':''} onClick={()=>setPaymentMode('later')}><Clock3 size={16}/> تسویه در پایان</button></div></div>
    <button className="solid-action pos-submit" disabled={!items.length} onClick={submit}>{paymentMode==='now'?'ثبت سفارش و پرداخت':'ثبت سفارش با بدهی باز'}</button>
   </aside>
  </div>
 </div>
}