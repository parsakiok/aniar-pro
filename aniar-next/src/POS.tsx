import { useEffect, useMemo, useState } from 'react'
import { Search, Plus, Minus, ShoppingCart, CheckCircle2 } from 'lucide-react'
import { createOrder, money, readStore, type OrderItem } from './restaurantData'
import { readCustomers, upsertCustomer } from './customerData'
import './Restaurant.css'

const latinize=(value:string)=>value.toLocaleLowerCase('en').replace(/[آا]/g,'a').replace(/ب/g,'b').replace(/پ/g,'p').replace(/ت/g,'t').replace(/چ/g,'ch').replace(/ج/g,'j').replace(/خ/g,'kh').replace(/د/g,'d').replace(/ر/g,'r').replace(/ز/g,'z').replace(/ژ/g,'zh').replace(/س/g,'s').replace(/ش/g,'sh').replace(/ف/g,'f').replace(/ق/g,'gh').replace(/ک/g,'k').replace(/گ/g,'g').replace(/ل/g,'l').replace(/م/g,'m').replace(/ن/g,'n').replace(/و/g,'o').replace(/[هۀ]/g,'h').replace(/ی/g,'i').replace(/\s+/g,'')
const normalizeSearch=(v:string)=>v.toLocaleLowerCase('fa').replace(/[\u200c\s()-]/g,'')
export default function POS() {
 const [products] = useState(readStore().products)
 const [query, setQuery] = useState('')
 const [category, setCategory] = useState('همه')
 const [cart, setCart] = useState<Record<string, number>>({})
 const [table, setTable] = useState('')
 const [customer, setCustomer] = useState('')
 const [customerPhone, setCustomerPhone] = useState('')
 const [customerRecords,setCustomerRecords] = useState(readCustomers())
 useEffect(()=>{const refresh=()=>setCustomerRecords(readCustomers());window.addEventListener('aniyar-customers-updated',refresh);window.addEventListener('storage',refresh);return()=>{window.removeEventListener('aniyar-customers-updated',refresh);window.removeEventListener('storage',refresh)}},[])
 const [customerNotice,setCustomerNotice] = useState('')
 const [done, setDone] = useState<{code:string;paid:boolean}|null>(null)
 const categories = ['همه', ...Array.from(new Set(products.map(p => p.category)))]
 const shown = useMemo(() => products.filter(p => p.available && (category === 'همه' || p.category === category) && p.name.includes(query)), [products, category, query])
 const suggestions = customer.trim().length ? customerRecords.filter(c=>{const q=normalizeSearch(customer),name=normalizeSearch(c.name),latin=latinize(c.name);return name.includes(q)||latin.startsWith(customer.trim().toLocaleLowerCase('en'))||normalizeSearch(c.phone).includes(q)}).slice(0,8) : []
 const items: OrderItem[] = products.filter(p => cart[p.id] > 0).map(p => ({productId:p.id, name:p.name, price:p.price, quantity:cart[p.id]}))
 const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
 const chooseCustomer=(record:{name:string;phone:string})=>{setCustomer(record.name);setCustomerPhone(record.phone);setCustomerNotice('اطلاعات مشتری از پرونده قبلی تکمیل شد.')}
 const submit = (paid:boolean) => {
  if (!items.length) return
  try {
   if(customer.trim()&&customerPhone.trim()){
    const result=upsertCustomer(customer,customerPhone)
    setCustomerNotice(result.created?'پرونده مشتری ایجاد شد.':'مشتری قبلاً ثبت شده بود؛ همان پرونده به‌روزرسانی شد.')
    setCustomerRecords(readCustomers())
   }
   const order = createOrder(items, 'staff', table.trim() || 'حضوری', customer.trim() || 'مشتری حضوری', paid, customerPhone.trim())
   setDone({code:order.code, paid:order.paid})
   setCart({});setTable('');setCustomer('');setCustomerPhone('')
  } catch(error){setCustomerNotice(error instanceof Error?error.message:'ثبت مشتری انجام نشد.')}
 }
 return <div className="restaurant-page">
  <div className="restaurant-heading"><div><span className="eyebrow">فروش سریع</span><h1>صندوق و ثبت سفارش</h1><p>پرداخت سفارش یا ثبت آن برای تسویه از مرکز سفارش‌ها</p></div><span className="local-note">حالت آزمایشی محلی</span></div>
  {done && <div className="inline-success"><CheckCircle2/> سفارش {done.code} ثبت شد؛ {done.paid ? 'پرداخت با موفقیت ثبت شد.' : 'در مرکز سفارش‌ها برای پرداخت بعدی ذخیره شد.'}<button onClick={() => setDone(null)}>×</button></div>}
  <div className="pos-layout">
   <section className="pos-products"><div className="pos-toolbar"><div className="pos-search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="جستجوی محصول..."/></div><div className="menu-categories">{categories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div></div>
    <div className="pos-grid">{shown.map(p=><button className="pos-item" key={p.id} onClick={()=>setCart(v=>({...v,[p.id]:(v[p.id]||0)+1}))}><span>{p.name}</span><b>{money(p.price)}</b><small><Plus size={14}/> افزودن</small></button>)}</div>
    {shown.length===0 && <div className="empty-orders">محصولی با این مشخصات پیدا نشد.</div>}
   </section>
   <aside className="pos-ticket"><h2><ShoppingCart/> سفارش جاری</h2>
    <label>شماره میز / نوع سفارش</label><input value={table} onChange={e=>setTable(e.target.value)} placeholder="مثلاً ۴ یا بیرون‌بر"/>
    <label>نام و نام خانوادگی مشتری</label><input value={customer} onChange={e=>{setCustomer(e.target.value);setCustomerRecords(readCustomers());setCustomerNotice('')}} onFocus={()=>setCustomerRecords(readCustomers())} placeholder="برای جستجو نام مشتری را تایپ کن"/>
    {suggestions.length>0&&<div className="customer-suggestions">{suggestions.map(c=><button type="button" key={c.id} onClick={()=>chooseCustomer(c)}><b>{c.name}</b><small>{c.phone}</small></button>)}</div>}
    <label>شماره موبایل <span className="optional-label">برای پرونده و باشگاه مشتریان</span></label><input type="tel" inputMode="tel" value={customerPhone} onChange={e=>{setCustomerPhone(e.target.value);setCustomerNotice('')}} placeholder="09xxxxxxxxx"/>
    {customerNotice&&<small className="customer-inline-notice">{customerNotice}</small>}
    <div className="ticket-lines">{items.map(i=><div className="ticket-line" key={i.productId}><div><b>{i.name}</b><small>{money(i.price)}</small></div><div className="qty-control"><button aria-label="کم کردن تعداد" onClick={()=>setCart(v=>({...v,[i.productId]:Math.max(0,v[i.productId]-1)}))}><Minus size={14}/></button><strong>{i.quantity}</strong><button aria-label="افزایش تعداد" onClick={()=>setCart(v=>({...v,[i.productId]:v[i.productId]+1}))}><Plus size={14}/></button></div></div>)}</div>
    <div className="ticket-total"><span>جمع کل</span><b>{money(total)}</b></div>
    <div className="pos-submit-actions"><button className="pos-register-button" disabled={!items.length} onClick={()=>submit(false)}>ثبت سفارش</button><button className="pos-pay-button" disabled={!items.length} onClick={()=>submit(true)}>پرداخت</button></div>
   </aside>
  </div>
 </div>
}