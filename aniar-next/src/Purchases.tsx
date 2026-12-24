import { useState } from 'react'
import { Plus, ReceiptText, ShoppingBasket } from 'lucide-react'
import { money, readStore, writeStore, purchaseStockDelta, type PurchaseRecord, type PurchaseUnitType } from './restaurantData'
import './Restaurant.css'

export default function Purchases(){
 const [records,setRecords]=useState<PurchaseRecord[]>(readStore().purchases)
 const [form,setForm]=useState({productName:'',category:'مواد اولیه',unitType:'weight' as PurchaseUnitType,unit:'کیلوگرم',quantity:'',unitPrice:'',discountType:'percent' as 'percent'|'amount',discountValue:'',supplier:'',date:new Date().toISOString().slice(0,10)})
 const [saved,setSaved]=useState(false)
 const [period,setPeriod]=useState('all')
 const today=new Date()
 const matchesPeriod=(date:string)=>{const d=new Date(date+'T12:00:00'),start=new Date(today.getFullYear(),today.getMonth(),today.getDate());if(period==='today')return d.toDateString()===start.toDateString();if(period==='yesterday'){start.setDate(start.getDate()-1);return d.toDateString()===start.toDateString()}if(period==='week'){const day=(start.getDay()+6)%7;start.setDate(start.getDate()-day);return d>=start}if(period==='month')return d.getMonth()===today.getMonth()&&d.getFullYear()===today.getFullYear();if(period==='year')return d.getFullYear()===today.getFullYear();if(period.startsWith('jy-'))return new Intl.DateTimeFormat('en-u-ca-persian-nu-latn',{year:'numeric'}).format(d)===period.slice(3);return true}
 const currentPersianYear=Number(new Intl.DateTimeFormat('fa-IR-u-ca-persian',{year:'numeric'}).format(today).replace(/[^0-9۰-۹]/g,'' ).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))))\n const visibleRecords=records.filter(r=>matchesPeriod(r.date))
 const visibleTotal=visibleRecords.reduce((sum,r)=>sum+r.paidTotal,0)
 const [editingId,setEditingId]=useState<string|null>(null)
 const subtotal=Number(form.quantity||0)*Number(form.unitPrice||0)
 const discountRaw=Number(form.discountValue||0)
 const discountAmount=form.discountType==='percent'?subtotal*Math.min(100,Math.max(0,discountRaw))/100:Math.min(subtotal,Math.max(0,discountRaw))
 const paidTotal=Math.max(0,subtotal-discountAmount)
 const save=(e:React.FormEvent)=>{e.preventDefault();if(!form.productName.trim()||Number(form.quantity)<=0||Number(form.unitPrice)<0)return
  const previous=editingId?readStore().purchases.find(p=>p.id===editingId):undefined
  if(previous)purchaseStockDelta(previous,-1)
  const store=readStore(),id=editingId??'pur-'+Date.now(),record:PurchaseRecord={id,invoiceCode:previous?.invoiceCode??'BUY-'+String(Date.now()).slice(-6),productName:form.productName.trim(),category:form.category.trim()||'سایر',unitType:form.unitType,unit:form.unit,quantity:Number(form.quantity),unitPrice:Number(form.unitPrice),subtotal,discountType:form.discountType,discountValue:discountRaw,discountAmount,paidTotal,supplier:form.supplier.trim()||'بدون نام',date:form.date,createdAt:new Date().toISOString()}
  const next=previous?store.purchases.map(p=>p.id===id?record:p):[record,...store.purchases];writeStore({...store,purchases:next});purchaseStockDelta(record,1);setRecords(readStore().purchases);setSaved(true);setEditingId(null);setForm({...form,productName:'',quantity:'',unitPrice:'',discountValue:''})
 }
 return <div className="restaurant-page"><div className="restaurant-heading"><div><span className="eyebrow">مدیریت تأمین و هزینه</span><h1>خریدها</h1><p>ثبت خرید مواد اولیه و ملزومات با تخفیف و مبلغ نهایی</p></div><span className="local-note">ذخیره محلی</span></div>
 {saved&&<div className="inline-success"><ReceiptText size={17}/> فاکتور خرید ثبت شد.<button onClick={()=>setSaved(false)}>×</button></div>}
 <form className="purchase-form" onSubmit={save}><div className="purchase-form-title"><ShoppingBasket/><b>{editingId?'ویرایش فاکتور خرید':'ثبت خرید جدید'}</b></div>
 <div className="purchase-fields">
 <label>نام محصول<input required value={form.productName} onChange={e=>setForm({...form,productName:e.target.value})} placeholder="مثلاً قهوه اسپرسو"/></label>
 <label>دسته‌بندی<input value={form.category} onChange={e=>setForm({...form,category:e.target.value})} placeholder="مواد اولیه، نوشیدنی..."/></label>
 <label>تأمین‌کننده<input value={form.supplier} onChange={e=>setForm({...form,supplier:e.target.value})} placeholder="نام فروشنده یا شرکت"/></label>
 <label>تاریخ خرید<input type="date" required value={form.date} onChange={e=>setForm({...form,date:e.target.value})}/></label>
 </div>
 <div className="purchase-unit-choice"><span>نوع کالا</span><div><button type="button" className={form.unitType==='weight'?'selected':''} onClick={()=>setForm({...form,unitType:'weight',unit:'کیلوگرم'})}>وزنی (کیلو / گرم)</button><button type="button" className={form.unitType==='count'?'selected':''} onClick={()=>setForm({...form,unitType:'count',unit:'عدد'})}>تعدادی</button></div></div>
 <div className="purchase-fields purchase-numbers"><label>مقدار خرید<input type="number" min="0.001" step="any" required value={form.quantity} onChange={e=>setForm({...form,quantity:e.target.value})}/></label><label>واحد<select value={form.unit} onChange={e=>setForm({...form,unit:e.target.value})}>{(form.unitType==='weight'?['کیلوگرم','گرم']:['عدد','بسته','کارتن']).map(u=><option key={u}>{u}</option>)}</select></label><label>قیمت اصلی هر واحد (تومان)<input type="number" min="0" required value={form.unitPrice} onChange={e=>setForm({...form,unitPrice:e.target.value})}/></label></div>
 <div className="purchase-discount"><label>نوع تخفیف<select value={form.discountType} onChange={e=>setForm({...form,discountType:e.target.value as 'percent'|'amount'})}><option value="percent">درصدی</option><option value="amount">مبلغ ثابت (تومان)</option></select></label><label>{form.discountType==='percent'?'درصد تخفیف':'مبلغ تخفیف (تومان)'}<input type="number" min="0" max={form.discountType==='percent'?100:undefined} step="any" value={form.discountValue} onChange={e=>setForm({...form,discountValue:e.target.value})}/></label></div>
 <div className="purchase-calculation"><div><span>قیمت قبل از تخفیف</span><b>{money(subtotal)}</b></div><div><span>میزان تخفیف</span><b className="discount-value">{money(discountAmount)}</b></div><div className="purchase-final"><span>مبلغ پرداختی</span><strong>{money(paidTotal)}</strong></div></div>
 <button className="order-dark-button purchase-save" type="submit"><Plus size={16}/> {editingId?'ذخیره ویرایش':'ثبت فاکتور خرید'}</button>
 </form>
 <div className="purchase-list-heading"><h2>آرشیو فاکتورهای خرید</h2><span>{visibleRecords.length.toLocaleString('fa-IR')} مورد · جمع {money(visibleTotal)}</span></div>
 <div className="purchase-unit-choice report-period"><span>فیلتر تاریخ</span><div>{[['today','امروز'],['yesterday','دیروز'],['week','این هفته'],['month','این ماه'],['year','امسال'],['all','همه']].map(([value,label])=><button type="button" key={value} className={period===value?'selected':''} onClick={()=>setPeriod(value)}>{label}</button>)}<select value={period.startsWith('jy-')?period.slice(3):''} onChange={e=>setPeriod(e.target.value?'jy-'+e.target.value:'all')}><option value="">سال‌های قبل</option>{Array.from({length:Math.max(1,currentPersianYear-1400)},(_,i)=>String(currentPersianYear-i)).map(y=><option key={y} value={y}>{y}</option>)}</select></div></div>
 <div className="purchase-records">{visibleRecords.length===0?<div className="empty-orders">هنوز خریدی ثبت نشده است.</div>:visibleRecords.map(r=><article className="purchase-record" key={r.id}><div><b>{r.productName}</b><small>{r.invoiceCode} · {r.category} · {r.supplier} · {new Date(r.date+'T12:00:00').toLocaleDateString('fa-IR')}</small><small>{r.quantity.toLocaleString('fa-IR')} {r.unit} × {money(r.unitPrice)}</small></div><div><strong>{money(r.paidTotal)}</strong><small>تخفیف {money(r.discountAmount)}</small><div className="purchase-record-actions"><button type="button" onClick={()=>{setEditingId(r.id);setForm({productName:r.productName,category:r.category,unitType:r.unitType,unit:r.unit,quantity:String(r.quantity),unitPrice:String(r.unitPrice),discountType:r.discountType,discountValue:String(r.discountValue),supplier:r.supplier,date:r.date});setSaved(false);window.scrollTo({top:0,behavior:'smooth'})}}>ویرایش</button></div></div></article>)}</div>
 </div>
}