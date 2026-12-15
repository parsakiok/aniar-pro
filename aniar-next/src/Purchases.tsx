import { useState } from 'react'
import { Plus, ReceiptText, ShoppingBasket } from 'lucide-react'
import { money, readStore, writeStore, type PurchaseRecord, type PurchaseUnitType } from './restaurantData'
import './Restaurant.css'

export default function Purchases(){
 const [records,setRecords]=useState<PurchaseRecord[]>(readStore().purchases)
 const [form,setForm]=useState({productName:'',category:'مواد اولیه',unitType:'weight' as PurchaseUnitType,unit:'کیلوگرم',quantity:'',unitPrice:'',discountType:'percent' as 'percent'|'amount',discountValue:'',supplier:'',date:new Date().toISOString().slice(0,10)})
 const [saved,setSaved]=useState(false)
 const subtotal=Number(form.quantity||0)*Number(form.unitPrice||0)
 const discountRaw=Number(form.discountValue||0)
 const discountAmount=form.discountType==='percent'?subtotal*Math.min(100,Math.max(0,discountRaw))/100:Math.min(subtotal,Math.max(0,discountRaw))
 const paidTotal=Math.max(0,subtotal-discountAmount)
 const save=(e:React.FormEvent)=>{e.preventDefault();if(!form.productName.trim()||Number(form.quantity)<=0||Number(form.unitPrice)<0)return
  const store=readStore(),id='pur-'+Date.now(),record:PurchaseRecord={id,invoiceCode:'BUY-'+String(Date.now()).slice(-6),productName:form.productName.trim(),category:form.category.trim()||'سایر',unitType:form.unitType,unit:form.unit,quantity:Number(form.quantity),unitPrice:Number(form.unitPrice),subtotal,discountType:form.discountType,discountValue:discountRaw,discountAmount,paidTotal,supplier:form.supplier.trim()||'بدون نام',date:form.date,createdAt:new Date().toISOString()}
  const next=[record,...store.purchases];writeStore({...store,purchases:next});setRecords(next);setSaved(true);setForm({...form,productName:'',quantity:'',unitPrice:'',discountValue:''})
 }
 return <div className="restaurant-page"><div className="restaurant-heading"><div><span className="eyebrow">مدیریت تأمین و هزینه</span><h1>خریدها</h1><p>ثبت خرید مواد اولیه و ملزومات با تخفیف و مبلغ نهایی</p></div><span className="local-note">ذخیره محلی</span></div>
 {saved&&<div className="inline-success"><ReceiptText size={17}/> فاکتور خرید ثبت شد.<button onClick={()=>setSaved(false)}>×</button></div>}
 <form className="purchase-form" onSubmit={save}><div className="purchase-form-title"><ShoppingBasket/><b>ثبت خرید جدید</b></div>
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
 <button className="order-dark-button purchase-save" type="submit"><Plus size={16}/> ثبت فاکتور خرید</button>
 </form>
 <div className="purchase-list-heading"><h2>خریدهای ثبت‌شده</h2><span>{records.length.toLocaleString('fa-IR')} مورد</span></div>
 <div className="purchase-records">{records.length===0?<div className="empty-orders">هنوز خریدی ثبت نشده است.</div>:records.map(r=><article className="purchase-record" key={r.id}><div><b>{r.productName}</b><small>{r.category} · {r.supplier} · {new Date(r.date+'T12:00:00').toLocaleDateString('fa-IR')}</small><small>{r.quantity.toLocaleString('fa-IR')} {r.unit} × {money(r.unitPrice)}</small></div><div><strong>{money(r.paidTotal)}</strong><small>تخفیف {money(r.discountAmount)}</small></div></article>)}</div>
 </div>
}