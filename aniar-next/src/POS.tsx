import { useEffect, useMemo, useState } from 'react'
import { Search, Plus, Minus, ShoppingCart, CheckCircle2, Printer, Percent } from 'lucide-react'
import { createOrder, money, readStore, writeStore, type OrderItem } from './restaurantData'
import { readCustomers, upsertCustomer } from './customerData'
import './Restaurant.css'

const latinize=(value:string)=>value.toLocaleLowerCase('en').replace(/[آا]/g,'a').replace(/ب/g,'b').replace(/پ/g,'p').replace(/ت/g,'t').replace(/چ/g,'ch').replace(/ج/g,'j').replace(/خ/g,'kh').replace(/د/g,'d').replace(/ر/g,'r').replace(/ز/g,'z').replace(/ژ/g,'zh').replace(/س/g,'s').replace(/ش/g,'sh').replace(/ف/g,'f').replace(/ق/g,'gh').replace(/ک/g,'k').replace(/گ/g,'g').replace(/ل/g,'l').replace(/م/g,'m').replace(/ن/g,'n').replace(/و/g,'o').replace(/[هۀ]/g,'h').replace(/ی/g,'i').replace(/\s+/g,'')
const normalizeSearch=(v:string)=>v.toLocaleLowerCase('fa').replace(/[\u200c\s()-]/g,'')
type Invoice={code:string;customer:string;phone:string;table:string;items:OrderItem[];subtotal:number;discountType:'percent'|'amount';discountValue:number;discountAmount:number;taxRate:number;taxAmount:number;total:number;paid:boolean;createdAt:string}
export default function POS() {
 const [products] = useState(readStore().products),[query,setQuery]=useState(''),[category,setCategory]=useState('همه'),[cart,setCart]=useState<Record<string,number>>({})
 const [table,setTable]=useState(''),[customer,setCustomer]=useState(''),[customerPhone,setCustomerPhone]=useState(''),[customerRecords,setCustomerRecords]=useState(readCustomers()),[customerNotice,setCustomerNotice]=useState('')
 const [discountType,setDiscountType]=useState<'percent'|'amount'>('percent'),[discountValue,setDiscountValue]=useState('0'),[taxRate,setTaxRate]=useState('0'),[invoice,setInvoice]=useState<Invoice|null>(null)
 useEffect(()=>{const refresh=()=>setCustomerRecords(readCustomers());window.addEventListener('aniyar-customers-updated',refresh);window.addEventListener('storage',refresh);return()=>{window.removeEventListener('aniyar-customers-updated',refresh);window.removeEventListener('storage',refresh)}},[])
 const categories=['همه',...Array.from(new Set(products.map(p=>p.category)))]
 const shown=useMemo(()=>products.filter(p=>p.available&&(category==='همه'||p.category===category)&&p.name.includes(query)),[products,category,query])
 const suggestions=customer.trim().length?customerRecords.filter(c=>{const q=normalizeSearch(customer),name=normalizeSearch(c.name);return name.includes(q)||latinize(c.name).startsWith(customer.trim().toLocaleLowerCase('en'))||normalizeSearch(c.phone).includes(q)}).slice(0,8):[]
 const items:OrderItem[]=products.filter(p=>cart[p.id]>0).map(p=>({productId:p.id,name:p.name,price:p.price,quantity:cart[p.id]}))
 const subtotal=items.reduce((s,i)=>s+i.price*i.quantity,0),rawDiscount=Math.max(0,Number(discountValue)||0)
 const discountAmount=Math.min(subtotal,discountType==='percent'?subtotal*Math.min(100,rawDiscount)/100:rawDiscount)
 const safeTaxRate=Math.min(100,Math.max(0,Number(taxRate)||0)),taxable=Math.max(0,subtotal-discountAmount),taxAmount=taxable*safeTaxRate/100,total=Math.round(taxable+taxAmount)
 const chooseCustomer=(record:{name:string;phone:string})=>{setCustomer(record.name);setCustomerPhone(record.phone);setCustomerNotice('اطلاعات مشتری از پرونده قبلی تکمیل شد.')}
 const submit=(paid:boolean)=>{
  if(!items.length)return
  try{
   if(customer.trim()&&customerPhone.trim()){const result=upsertCustomer(customer,customerPhone);setCustomerNotice(result.created?'پرونده مشتری ایجاد شد.':'مشتری قبلاً ثبت شده بود؛ همان پرونده به‌روزرسانی شد.');setCustomerRecords(readCustomers())}
   const order=createOrder(items,'staff',table.trim()||'حضوری',customer.trim()||'مشتری حضوری',paid,customerPhone.trim())
   const finalOrder={...order,total,subtotal,discountType,discountValue:rawDiscount,discountAmount,taxRate:safeTaxRate,taxAmount}
   const store=readStore();writeStore({...store,orders:store.orders.map(o=>o.id===order.id?finalOrder:o)})
   setInvoice({code:order.code,customer:customer.trim()||'مشتری حضوری',phone:customerPhone.trim(),table:table.trim()||'حضوری',items:[...items],subtotal,discountType,discountValue:rawDiscount,discountAmount,taxRate:safeTaxRate,taxAmount,total,paid,createdAt:order.createdAt})
   setCart({});setTable('');setCustomer('');setCustomerPhone('');setDiscountValue('0');setTaxRate('0')
  }catch(error){setCustomerNotice(error instanceof Error?error.message:'ثبت سفارش انجام نشد.')}
 }
 return <div className="restaurant-page">
  <div className="restaurant-heading"><div><span className="eyebrow">فروش سریع</span><h1>صندوق و ثبت سفارش</h1><p>ثبت سفارش حضوری، اعمال تخفیف و محاسبه مالیات</p></div><span className="local-note">حالت آزمایشی محلی</span></div>
  {invoice&&<div className="inline-success"><CheckCircle2/> فاکتور {invoice.code} ثبت شد؛ {invoice.paid?'پرداخت‌شده':'در انتظار پرداخت'}<button className="receipt-action" onClick={()=>window.print()}><Printer size={16}/> چاپ فاکتور</button><button onClick={()=>setInvoice(null)}>×</button></div>}
  <div className="pos-layout">
   <section className="pos-products"><div className="pos-toolbar"><div className="pos-search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="جستجوی محصول..."/></div><div className="menu-categories">{categories.map(c=><button key={c} className={category===c?'selected':''} onClick={()=>setCategory(c)}>{c}</button>)}</div></div>
    <div className="pos-grid">{shown.map(p=><button className="pos-item" key={p.id} onClick={()=>setCart(v=>({...v,[p.id]:(v[p.id]||0)+1}))}><span>{p.name}</span><b>{money(p.price)}</b><small><Plus size={14}/> افزودن</small></button>)}</div>{shown.length===0&&<div className="empty-orders">محصولی با این مشخصات پیدا نشد.</div>}
   </section>
   <aside className="pos-ticket"><h2><ShoppingCart/> سفارش جاری</h2>
    <label>شماره میز / نوع سفارش</label><input value={table} onChange={e=>setTable(e.target.value)} placeholder="مثلاً ۴ یا بیرون‌بر"/>
    <label>نام و نام خانوادگی مشتری</label><input value={customer} onChange={e=>{setCustomer(e.target.value);setCustomerRecords(readCustomers());setCustomerNotice('')}} onFocus={()=>setCustomerRecords(readCustomers())} placeholder="برای جستجو نام مشتری را تایپ کن"/>
    {suggestions.length>0&&<div className="customer-suggestions">{suggestions.map(c=><button type="button" key={c.id} onClick={()=>chooseCustomer(c)}><b>{c.name}</b><small>{c.phone}</small></button>)}</div>}
    <label>شماره موبایل <span className="optional-label">برای پرونده و باشگاه مشتریان</span></label><input type="tel" inputMode="tel" value={customerPhone} onChange={e=>{setCustomerPhone(e.target.value);setCustomerNotice('')}} placeholder="09xxxxxxxxx"/>{customerNotice&&<small className="customer-inline-notice">{customerNotice}</small>}
    <div className="ticket-lines">{items.map(i=><div className="ticket-line" key={i.productId}><div><b>{i.name}</b><small>{money(i.price)} × {i.quantity.toLocaleString('fa-IR')}</small></div><div className="qty-control"><button aria-label="کم کردن تعداد" onClick={()=>setCart(v=>({...v,[i.productId]:Math.max(0,v[i.productId]-1)}))}><Minus size={14}/></button><strong>{i.quantity}</strong><button aria-label="افزایش تعداد" onClick={()=>setCart(v=>({...v,[i.productId]:v[i.productId]+1}))}><Plus size={14}/></button></div></div>)}</div>
    <div className="pos-adjustment"><div className="adjustment-heading"><b><Percent size={15}/> تخفیف سفارش</b><div className="discount-switch"><button className={discountType==='percent'?'active':''} onClick={()=>setDiscountType('percent')}>درصدی</button><button className={discountType==='amount'?'active':''} onClick={()=>setDiscountType('amount')}>مبلغی</button></div></div><div className="adjustment-input"><input aria-label="مقدار تخفیف" type="number" min="0" max={discountType==='percent'?100:subtotal} value={discountValue} onChange={e=>setDiscountValue(e.target.value)}/><span>{discountType==='percent'?'٪':'تومان'}</span></div></div>
    <div className="pos-adjustment tax-adjustment"><label htmlFor="tax-rate">مالیات</label><div className="adjustment-input"><input id="tax-rate" type="number" min="0" max="100" value={taxRate} onChange={e=>setTaxRate(e.target.value)}/><span>درصد</span></div></div>
    <div className="ticket-calculations"><div><span>جمع اقلام</span><b>{money(subtotal)}</b></div><div><span>تخفیف</span><b className="discount-value">− {money(discountAmount)}</b></div><div><span>مالیات</span><b>{money(taxAmount)}</b></div></div>
    <div className="ticket-total"><span>مبلغ قابل پرداخت</span><b>{money(total)}</b></div><div className="pos-submit-actions"><button className="pos-register-button" disabled={!items.length} onClick={()=>submit(false)}>ثبت سفارش</button><button className="pos-pay-button" disabled={!items.length} onClick={()=>submit(true)}>پرداخت</button></div>
   </aside>
  </div>
  {invoice&&<div className="invoice-print-area"><div className="invoice-paper" dir="rtl"><div className="invoice-brand"><h2>کافه انیار</h2><span>فاکتور فروش</span></div><div className="invoice-meta"><span>شماره فاکتور: {invoice.code}</span><span>تاریخ: {new Date(invoice.createdAt).toLocaleString('fa-IR')}</span><span>مشتری: {invoice.customer}</span><span>میز / سفارش: {invoice.table}</span>{invoice.phone&&<span>موبایل: {invoice.phone}</span>}</div><table><thead><tr><th>شرح کالا</th><th>تعداد</th><th>قیمت واحد</th><th>جمع</th></tr></thead><tbody>{invoice.items.map(item=><tr key={item.productId}><td>{item.name}</td><td>{item.quantity.toLocaleString('fa-IR')}</td><td>{money(item.price)}</td><td>{money(item.price*item.quantity)}</td></tr>)}</tbody></table><div className="invoice-totals"><p><span>جمع اقلام</span><b>{money(invoice.subtotal)}</b></p><p><span>تخفیف</span><b>− {money(invoice.discountAmount)}</b></p><p><span>مالیات ({invoice.taxRate}٪)</span><b>{money(invoice.taxAmount)}</b></p><p className="invoice-grand-total"><span>مبلغ نهایی</span><b>{money(invoice.total)}</b></p></div><footer>{invoice.paid?'وضعیت: پرداخت‌شده':'وضعیت: پرداخت‌نشده'} · از خرید شما سپاسگزاریم</footer></div></div>}
 </div>
}
